"use server";

/**
 * Personal profile links: making, cancelling and filling them in.
 *
 * The counsellor side (create, cancel, quick-add from WhatsApp) needs an admin
 * session. The student side (submitLeadProfile) is public by design — the
 * token is the credential — so it is rate-limited, checks the token's state
 * on every call, and can only fill in profile fields on that one lead.
 */

import { z } from "zod";
import { and, desc, eq, isNull } from "drizzle-orm";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { followUps, leadProfileInvites, leads } from "@/db/schema";
import { siteConfig } from "@/data/site-config";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { insertLeadWithEnquiryNumber } from "@/lib/leads/allocate-enquiry-number";
import { phoneKey } from "@/lib/leads/phone";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import { profileSchema } from "@/lib/leads/profile-fields";
import {
  hashInviteToken,
  inviteExpiry,
  inviteMessage,
  inviteState,
  inviteUrl,
  looksLikeInviteToken,
  newInviteToken,
  profileUpdates,
  whatsappLink,
} from "@/lib/leads/profile-invite";

function baseUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url;
}

export interface InviteStatus {
  createdAt: string;
  expiresAt: string;
  submittedAt: string | null;
  state: "active" | "expired" | "revoked";
}

export interface CreatedInvite {
  success: true;
  url: string;
  message: string;
  /** Null when the lead's number cannot be used with WhatsApp. */
  waLink: string | null;
  expiresAt: string;
}

type Failure = { success: false; message: string };

/** The lead's most recent link, for the card on the lead page. */
export async function getProfileInviteStatus(leadId: number): Promise<InviteStatus | null> {
  await requireAdminAction();
  const [invite] = await db
    .select()
    .from(leadProfileInvites)
    .where(eq(leadProfileInvites.leadId, leadId))
    .orderBy(desc(leadProfileInvites.createdAt), desc(leadProfileInvites.id))
    .limit(1);
  if (!invite) return null;
  return {
    createdAt: invite.createdAt.toISOString(),
    expiresAt: invite.expiresAt.toISOString(),
    submittedAt: invite.submittedAt?.toISOString() ?? null,
    state: inviteState(invite, new Date()),
  };
}

/** Make a new link (cancelling any live one) and the WhatsApp text that carries it. */
async function issueInvite(
  lead: { id: number; name: string; phone: string; courseInterest: string | null },
  actorId: string | null,
): Promise<CreatedInvite> {
  const token = newInviteToken();
  const now = new Date();
  const expiresAt = inviteExpiry(now);

  db.transaction((tx) => {
    // One live link per lead: an old one forwarded to the wrong person stops working.
    tx.update(leadProfileInvites)
      .set({ revokedAt: now })
      .where(and(eq(leadProfileInvites.leadId, lead.id), isNull(leadProfileInvites.revokedAt)))
      .run();
    tx.insert(leadProfileInvites)
      .values({
        leadId: lead.id,
        tokenHash: hashInviteToken(token),
        createdByUserId: actorId,
        createdAt: now,
        expiresAt,
      })
      .run();
  });

  const url = inviteUrl(token, baseUrl());
  const message = inviteMessage({ name: lead.name, course: lead.courseInterest, url });
  return {
    success: true,
    url,
    message,
    waLink: whatsappLink(lead.phone, message),
    expiresAt: expiresAt.toISOString(),
  };
}

export async function createProfileInvite(leadId: number): Promise<CreatedInvite | Failure> {
  const actor = await requireAdminAction();
  const [lead] = await db
    .select({ id: leads.id, name: leads.name, phone: leads.phone, courseInterest: leads.courseInterest })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (!lead) return { success: false, message: "Lead not found." };

  const created = await issueInvite(lead, actor.actorId);
  await logAdminAction({
    action: "lead.profile_link.create",
    entityType: "lead",
    entityId: lead.id,
    summary: `Made a profile link for "${lead.name}"`,
  });
  revalidatePath(`/admin/leads/${lead.id}`);
  return created;
}

export async function revokeProfileInvite(leadId: number): Promise<{ success: boolean; message: string }> {
  await requireAdminAction();
  db.update(leadProfileInvites)
    .set({ revokedAt: new Date() })
    .where(and(eq(leadProfileInvites.leadId, leadId), isNull(leadProfileInvites.revokedAt)))
    .run();
  await logAdminAction({
    action: "lead.profile_link.revoke",
    entityType: "lead",
    entityId: leadId,
    summary: "Cancelled the profile link",
  });
  revalidatePath(`/admin/leads/${leadId}`);
  return { success: true, message: "Link cancelled. It no longer opens." };
}

const quickAddSchema = z.object({
  name: z.string().trim().min(2, "Enter their name (at least 2 letters)."),
  phone: z.string().trim().min(8, "Enter their WhatsApp number."),
  courseInterest: z.string().trim().max(500).optional(),
});

export type QuickAddResult =
  | (CreatedInvite & { leadId: number; existed: boolean; leadName: string })
  | (Failure & { errors?: Record<string, string[]> });

/**
 * "Quick add from WhatsApp": someone messaged the business number. Find them
 * by phone, or add them as a WhatsApp lead, then make their profile link.
 */
export async function quickAddWhatsAppLead(input: z.infer<typeof quickAddSchema>): Promise<QuickAddResult> {
  const actor = await requireAdminAction();
  const parsed = quickAddSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Check the details.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }
  const { name, phone, courseInterest } = parsed.data;
  const key = phoneKey(phone);
  if (!key) return { success: false, message: "That doesn't look like a phone number." };

  // Same person already on file: use that lead, never a duplicate.
  const [existing] = await db
    .select({ id: leads.id, name: leads.name, phone: leads.phone, courseInterest: leads.courseInterest })
    .from(leads)
    .where(eq(leads.phoneNormalised, key))
    .orderBy(desc(leads.createdAt))
    .limit(1);

  let lead = existing;
  if (!lead) {
    const { id } = insertLeadWithEnquiryNumber({
      name,
      email: "",
      phone,
      courseInterest: courseInterest || null,
      source: "whatsapp",
      status: "NEW",
      message: "Messaged on WhatsApp; added with Quick add.",
    });
    lead = { id, name, phone, courseInterest: courseInterest || null };
    await logAdminAction({
      action: "lead.create",
      entityType: "lead",
      entityId: id,
      summary: `Added lead "${name}" from WhatsApp (Quick add)`,
      metadata: { source: "whatsapp", status: "NEW" },
    });
  }

  const created = await issueInvite(lead, actor.actorId);
  await logAdminAction({
    action: "lead.profile_link.create",
    entityType: "lead",
    entityId: lead.id,
    summary: `Made a profile link for "${lead.name}"`,
  });
  revalidatePath("/admin/leads");
  return { ...created, leadId: lead.id, existed: Boolean(existing), leadName: lead.name };
}

const submissionSchema = profileSchema.extend({
  experienceLevel: z.enum(EXPERIENCE_LEVEL_OPTIONS).or(z.literal("")).optional(),
  modePreference: z.string().trim().max(40).optional(),
  consent: z.literal(true, { message: "Please tick the consent box to continue." }),
});

export type ProfileSubmission = z.input<typeof submissionSchema>;

/** The student's side: fill in their own profile through the link. Public. */
export async function submitLeadProfile(
  token: string,
  input: ProfileSubmission,
): Promise<{ success: boolean; message: string }> {
  const h = await headers();
  // Generous for one student fixing typos, tight for anything scripted.
  const limit = rateLimit(`profile-link:${clientKey(h)}`, { limit: 10, windowMs: 60 * 60 * 1000 });
  if (!limit.ok) {
    return { success: false, message: "Too many attempts. Please try again in a little while." };
  }

  const expired = "This link has expired or was replaced. Please ask your counsellor for a new one.";
  if (!looksLikeInviteToken(token)) return { success: false, message: expired };

  const [invite] = await db
    .select()
    .from(leadProfileInvites)
    .where(eq(leadProfileInvites.tokenHash, hashInviteToken(token)))
    .limit(1);
  const now = new Date();
  if (!invite || inviteState(invite, now) !== "active") return { success: false, message: expired };

  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const { consent: _consent, experienceLevel, modePreference, ...profile } = parsed.data;
  void _consent;

  const [lead] = await db
    .select({ id: leads.id, status: leads.status, followUpDate: leads.followUpDate })
    .from(leads)
    .where(eq(leads.id, invite.leadId))
    .limit(1);
  if (!lead) return { success: false, message: expired };

  // Typed per column by the schema above; passingYear is the only number.
  const updates = profileUpdates(profile) as Partial<typeof leads.$inferInsert>;
  const firstTime = !invite.submittedAt;

  db.transaction((tx) => {
    tx.update(leads)
      .set({
        ...updates,
        ...(experienceLevel ? { experienceLevel } : {}),
        ...(modePreference ? { modePreference } : {}),
        profileSubmittedAt: now,
        updatedAt: now,
      })
      .where(eq(leads.id, lead.id))
      .run();
    tx.update(leadProfileInvites).set({ submittedAt: now }).where(eq(leadProfileInvites.id, invite.id)).run();
    // In the follow-up history, so the counsellor sees it where they work.
    // Status and next date are carried over unchanged.
    tx.insert(followUps)
      .values({
        leadId: lead.id,
        createdByUserId: null,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: firstTime
          ? "Student filled in their profile through the profile link (consent given)."
          : "Student updated their profile through the profile link.",
        followUpAt: now,
        nextFollowUpAt: lead.followUpDate,
        status: lead.status,
      })
      .run();
  });

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${lead.id}`);
  return {
    success: true,
    message: "Thank you! Your details have been saved. Our counsellor will be in touch soon.",
  };
}
