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
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  issueInvite,
  quickAddLead,
  type CreatedInvite,
  type QuickAddInput,
  type QuickAddOutcome,
} from "@/lib/leads/quick-add";
import { smartSortEnquiryText, type SmartSortResult } from "@/lib/leads/ai-parse-enquiry";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import { profileSchema } from "@/lib/leads/profile-fields";
import {
  hashInviteToken,
  inviteState,
  looksLikeInviteToken,
  profileUpdates,
} from "@/lib/leads/profile-invite";

export interface InviteStatus {
  createdAt: string;
  expiresAt: string;
  submittedAt: string | null;
  state: "active" | "expired" | "revoked";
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

export type QuickAddResult = QuickAddOutcome;

/**
 * "Quick add from WhatsApp": someone messaged the business number. Find them
 * by phone, or add them as a WhatsApp lead, then make their profile link.
 */
export async function quickAddWhatsAppLead(input: QuickAddInput): Promise<QuickAddResult> {
  const actor = await requireAdminAction();
  const result = await quickAddLead(input, actor.actorId);
  if (!result.success) return result;

  if (!result.existed) {
    await logAdminAction({
      action: "lead.create",
      entityType: "lead",
      entityId: result.leadId,
      summary: `Added lead "${result.leadName}" from WhatsApp (Quick add)`,
      metadata: { source: "whatsapp", status: "NEW" },
    });
  }
  await logAdminAction({
    action: "lead.profile_link.create",
    entityType: "lead",
    entityId: result.leadId,
    summary: `Made a profile link for "${result.leadName}"`,
  });
  revalidatePath("/admin/leads");
  return result;
}

/** "Smart sort (AI)" on the Quick add dialog. Nothing is saved. */
export async function smartSortWhatsAppText(text: string): Promise<SmartSortResult> {
  await requireAdminAction();
  return smartSortEnquiryText(String(text ?? ""));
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
