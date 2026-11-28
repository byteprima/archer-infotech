/**
 * The shared core of "Quick add from WhatsApp", used by the admin server
 * action and the mobile API. Neither auth nor the audit log lives here: each
 * caller checks its own credential and records its own audit entry.
 */

import { z } from "zod";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { leadProfileInvites, leads } from "@/db/schema";
import { siteConfig } from "@/data/site-config";
import { insertLeadWithEnquiryNumber } from "@/lib/leads/allocate-enquiry-number";
import { phoneKey } from "@/lib/leads/phone";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import {
  hashInviteToken,
  inviteExpiry,
  inviteMessage,
  inviteUrl,
  newInviteToken,
  whatsappLink,
} from "@/lib/leads/profile-invite";

export interface CreatedInvite {
  success: true;
  url: string;
  message: string;
  /** Null when the lead's number cannot be used with WhatsApp. */
  waLink: string | null;
  expiresAt: string;
}

type InviteLead = { id: number; name: string; phone: string; courseInterest: string | null };

function baseUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url;
}

/** Make a new link (cancelling any live one) and the WhatsApp text that carries it. */
export async function issueInvite(lead: InviteLead, actorId: string | null): Promise<CreatedInvite> {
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

export const quickAddSchema = z.object({
  name: z.string().trim().min(2, "Enter their name (at least 2 letters)."),
  phone: z.string().trim().min(8, "Enter their WhatsApp number."),
  courseInterest: z.string().trim().max(500).optional(),
  email: z.union([z.literal(""), z.string().trim().email("That email doesn't look right.")]).optional(),
  city: z.string().trim().max(120).optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVEL_OPTIONS).or(z.literal("")).optional(),
  modePreference: z.enum(["Online", "Offline", "Hybrid", "No preference"]).or(z.literal("")).optional(),
  qualification: z.string().trim().max(120).optional(),
  callbackTime: z.string().trim().max(120).optional(),
  remark: z.string().trim().max(2000).optional(),
});

export type QuickAddInput = z.input<typeof quickAddSchema>;

export type QuickAddOutcome =
  | (CreatedInvite & { leadId: number; existed: boolean; leadName: string; remarkSaved: boolean })
  | { success: false; message: string; errors?: Record<string, string[] | undefined> };

/**
 * Find the person by phone, or add them as a WhatsApp lead, then make their
 * profile link. The remark (with the call-back time, if any) becomes the
 * lead's notes, the Remark column. On a lead that already exists, the remark
 * is added under the notes already there and the other details only fill
 * fields that are still empty — nothing a counsellor entered is overwritten.
 */
export async function quickAddLead(input: QuickAddInput, actorId: string | null): Promise<QuickAddOutcome> {
  const parsed = quickAddSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Check the details.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }
  const { name, phone, courseInterest, remark, callbackTime } = parsed.data;
  const note = [callbackTime && `Call back: ${callbackTime}`, remark].filter(Boolean).join("\n");
  const details = {
    email: parsed.data.email || null,
    city: parsed.data.city || null,
    experienceLevel: parsed.data.experienceLevel || null,
    modePreference: parsed.data.modePreference || null,
    qualification: parsed.data.qualification || null,
  };
  const key = phoneKey(phone);
  if (!key) return { success: false, message: "That doesn't look like a phone number." };

  // Same person already on file: use that lead, never a duplicate.
  const [existing] = await db
    .select({
      id: leads.id,
      name: leads.name,
      phone: leads.phone,
      courseInterest: leads.courseInterest,
      notes: leads.notes,
      email: leads.email,
      city: leads.city,
      experienceLevel: leads.experienceLevel,
      modePreference: leads.modePreference,
      qualification: leads.qualification,
    })
    .from(leads)
    .where(eq(leads.phoneNormalised, key))
    .orderBy(desc(leads.createdAt))
    .limit(1);

  let lead: InviteLead;
  if (existing) {
    lead = existing;
    const fill: Partial<typeof leads.$inferInsert> = {};
    if (!existing.email && details.email) fill.email = details.email;
    if (!existing.city && details.city) fill.city = details.city;
    if (!existing.experienceLevel && details.experienceLevel) fill.experienceLevel = details.experienceLevel;
    if (!existing.modePreference && details.modePreference) fill.modePreference = details.modePreference;
    if (!existing.qualification && details.qualification) fill.qualification = details.qualification;
    if (!existing.courseInterest && courseInterest) fill.courseInterest = courseInterest;
    if (note) fill.notes = existing.notes?.trim() ? `${existing.notes.trim()}\n${note}` : note;
    if (Object.keys(fill).length) {
      await db
        .update(leads)
        .set({ ...fill, updatedAt: new Date() })
        .where(eq(leads.id, existing.id));
    }
  } else {
    const { id } = insertLeadWithEnquiryNumber({
      name,
      ...details,
      email: details.email ?? "",
      phone,
      courseInterest: courseInterest || null,
      source: "whatsapp",
      status: "NEW",
      message: "Messaged on WhatsApp; added with Quick add.",
      notes: note || null,
    });
    lead = { id, name, phone, courseInterest: courseInterest || null };
  }

  const created = await issueInvite(lead, actorId);
  return {
    ...created,
    leadId: lead.id,
    existed: Boolean(existing),
    leadName: lead.name,
    remarkSaved: Boolean(note),
  };
}
