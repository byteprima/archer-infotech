import "server-only";

/**
 * The rules for recording a lead follow-up or status change, shared by the
 * admin server actions (lead-follow-ups.ts) and the mobile API. Callers check
 * who is allowed in, then pass the actor's user id (null when the sign-in has
 * no user row, e.g. the shared admin password). Audit logging and cache
 * revalidation stay with the callers, because they differ between the two.
 *
 * Append-only: every follow-up or status change is a new followUps row, and
 * the lead itself moves with it (status, next follow-up date, lost reason).
 */

import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { followUps, leads, user } from "@/db/schema";
import {
  CLOSED_LEAD_STATUSES,
  LEAD_STATUSES,
  LOST_REASONS,
  isLostStatus,
  leadStatusLabel,
  lostReasonLabel,
} from "@/lib/leads/lifecycle";

export type CoreResult =
  | { success: false; message: string }
  | { success: true; message: string; leadName: string; from: string; to: string; lostReason: string | null };

const lostFields = {
  lostReason: z.enum(LOST_REASONS).or(z.literal("")).optional(),
  lostNote: z.string().trim().max(500).optional(),
};

/**
 * A lost status needs a reason. Returns the lead columns to write and the line
 * added to the follow-up history, or an error message.
 */
function lostDetails(
  status: string,
  lostReason: string | undefined,
  lostNote: string | undefined,
): { error: string } | { set: { closureReason: string | null; closureNote: string | null }; line: string } {
  if (!isLostStatus(status)) return { set: { closureReason: null, closureNote: null }, line: "" };
  if (!lostReason) return { error: "Pick why this lead was lost." };
  const note = lostNote?.trim() || null;
  return {
    set: { closureReason: lostReason, closureNote: note },
    line: `Lost reason: ${lostReasonLabel(lostReason)}${note ? ` (${note})` : ""}`,
  };
}

export async function listLeadFollowUps(leadId: number) {
  return db
    .select({
      id: followUps.id,
      followUpAt: followUps.followUpAt,
      notes: followUps.notes,
      nextFollowUpAt: followUps.nextFollowUpAt,
      status: followUps.status,
      byName: user.name,
      byEmail: user.email,
    })
    .from(followUps)
    .leftJoin(user, eq(user.id, followUps.createdByUserId))
    .where(eq(followUps.leadId, leadId))
    .orderBy(asc(followUps.followUpAt), asc(followUps.id));
}

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.");

export const followUpSchema = z.object({
  leadId: z.number().int().positive(),
  date: dateString,
  discussion: z.string().trim().min(1, "Write what was discussed.").max(4000),
  nextFollowUp: dateString.or(z.literal("")),
  status: z.enum(LEAD_STATUSES),
  ...lostFields,
});
export type FollowUpInput = z.infer<typeof followUpSchema>;

/** "2026-10-25" as local midnight, matching what the date picker showed. */
function localDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

async function findLead(leadId: number) {
  const [lead] = await db
    .select({ id: leads.id, name: leads.name, status: leads.status })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  return lead;
}

export async function recordFollowUp(input: unknown, actorId: string | null): Promise<CoreResult> {
  const parsed = followUpSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid follow-up." };
  }
  const { leadId, date, discussion, nextFollowUp, status } = parsed.data;
  const lost = lostDetails(status, parsed.data.lostReason, parsed.data.lostNote);
  if ("error" in lost) return { success: false, message: lost.error };

  const lead = await findLead(leadId);
  if (!lead) return { success: false, message: "Lead not found." };

  const followUpAt = localDate(date);
  const nextFollowUpAt = nextFollowUp ? localDate(nextFollowUp) : null;
  const now = new Date();
  const closed = CLOSED_LEAD_STATUSES.includes(status);

  db.transaction((tx) => {
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actorId,
        // Required columns from the earlier follow-up design; type and outcome
        // are no longer asked for.
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: lost.line ? `${discussion}\n${lost.line}` : discussion,
        followUpAt,
        nextFollowUpAt,
        status,
      })
      .run();
    tx.update(leads)
      .set({
        status,
        followUpDate: nextFollowUpAt,
        closedAt: closed ? now : null,
        ...lost.set,
        updatedAt: now,
      })
      .where(eq(leads.id, leadId))
      .run();
  });

  return {
    success: true,
    message: "Follow-up saved.",
    leadName: lead.name,
    from: lead.status,
    to: status,
    lostReason: lost.set.closureReason,
  };
}

export const statusChangeSchema = z.object({
  leadId: z.number().int().positive(),
  status: z.enum(LEAD_STATUSES),
  ...lostFields,
});

/**
 * Change a lead's status without a full follow-up. Still written to the
 * follow-up history, so the timeline shows who moved it and when; the next
 * follow-up date is left as it is.
 */
export async function recordStatusChange(input: unknown, actorId: string | null): Promise<CoreResult> {
  const parsed = statusChangeSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid status." };
  const { leadId, status } = parsed.data;
  const lost = lostDetails(status, parsed.data.lostReason, parsed.data.lostNote);
  if ("error" in lost) return { success: false, message: lost.error };

  const lead = await findLead(leadId);
  if (!lead) return { success: false, message: "Lead not found." };
  if (lead.status === status) {
    return { success: true, message: "No change.", leadName: lead.name, from: lead.status, to: status, lostReason: null };
  }

  const now = new Date();
  const fromLabel = leadStatusLabel(lead.status);
  const toLabel = leadStatusLabel(status);

  db.transaction((tx) => {
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: `Status changed from ${fromLabel} to ${toLabel}.${lost.line ? `\n${lost.line}` : ""}`,
        followUpAt: now,
        status,
      })
      .run();
    tx.update(leads)
      .set({
        status,
        closedAt: CLOSED_LEAD_STATUSES.includes(status) ? now : null,
        ...lost.set,
        updatedAt: now,
      })
      .where(eq(leads.id, leadId))
      .run();
  });

  return {
    success: true,
    message: `${lead.name}: ${toLabel}.`,
    leadName: lead.name,
    from: lead.status,
    to: status,
    lostReason: lost.set.closureReason,
  };
}
