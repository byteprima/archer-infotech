"use server";

import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { followUps, leads, user } from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import {
  CLOSED_LEAD_STATUSES,
  LEAD_STATUSES,
  LOST_REASONS,
  isLostStatus,
  leadStatusLabel,
  lostReasonLabel,
} from "@/lib/leads/lifecycle";

/**
 * The "Follow-up Lead Detail" table on a lead's page.
 *
 * Append-only: every follow-up is a new row, so the table grows by one each
 * time and earlier conversations are never overwritten. Saving a follow-up
 * also moves the lead itself — its status becomes the one chosen here and its
 * follow-up date becomes the next follow-up — so the leads sheet stays in step
 * without a second form.
 */

export type ActionResult = { success: boolean; message: string };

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

export async function getLeadFollowUps(leadId: number) {
  await requireAdminAction();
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

export type LeadFollowUpRow = Awaited<ReturnType<typeof getLeadFollowUps>>[number];

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.");

const addSchema = z.object({
  leadId: z.number().int().positive(),
  date: dateString,
  discussion: z.string().trim().min(1, "Write what was discussed.").max(4000),
  nextFollowUp: dateString.or(z.literal("")),
  status: z.enum(LEAD_STATUSES),
  ...lostFields,
});

/** "2026-10-25" as local midnight, matching what the date picker showed. */
function localDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export async function addLeadFollowUp(
  input: z.infer<typeof addSchema>,
): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid follow-up.",
    };
  }
  const { leadId, date, discussion, nextFollowUp, status } = parsed.data;
  const lost = lostDetails(status, parsed.data.lostReason, parsed.data.lostNote);
  if ("error" in lost) return { success: false, message: lost.error };

  const [lead] = await db
    .select({ id: leads.id, name: leads.name, status: leads.status })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (!lead) return { success: false, message: "Lead not found." };

  const followUpAt = localDate(date);
  const nextFollowUpAt = nextFollowUp ? localDate(nextFollowUp) : null;
  const now = new Date();
  const closed = CLOSED_LEAD_STATUSES.includes(status);

  db.transaction((tx) => {
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actor.actorId,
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

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${leadId}`);

  await logAdminAction({
    action: "lead.follow_up",
    entityType: "lead",
    entityId: leadId,
    summary: `Follow-up on "${lead.name}"`,
    metadata: {
      from: lead.status,
      to: status,
      nextFollowUp: nextFollowUp || null,
      lostReason: lost.set.closureReason,
    },
  });

  return { success: true, message: "Follow-up saved." };
}

const statusOnlySchema = z.object({
  leadId: z.number().int().positive(),
  status: z.enum(LEAD_STATUSES),
  ...lostFields,
});

/**
 * Change a lead's status without a full follow-up — the quick "Change status"
 * on the Admitted and interested list.
 *
 * Still written to the follow-up history, like every status change, so the
 * timeline shows who moved it and when. The next follow-up date is left as it
 * is: this is not a contact, so it does not reschedule one.
 */
export async function changeLeadStatus(
  input: z.infer<typeof statusOnlySchema>,
): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = statusOnlySchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid status." };
  const { leadId, status } = parsed.data;
  const lost = lostDetails(status, parsed.data.lostReason, parsed.data.lostNote);
  if ("error" in lost) return { success: false, message: lost.error };

  const [lead] = await db
    .select({ id: leads.id, name: leads.name, status: leads.status })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (!lead) return { success: false, message: "Lead not found." };
  if (lead.status === status) return { success: true, message: "No change." };

  const now = new Date();
  const from = leadStatusLabel(lead.status);
  const to = leadStatusLabel(status);

  db.transaction((tx) => {
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actor.actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: `Status changed from ${from} to ${to}.${lost.line ? `\n${lost.line}` : ""}`,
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

  await logAdminAction({
    action: "lead.status",
    entityType: "lead",
    entityId: leadId,
    summary: `"${lead.name}" moved from ${from} to ${to}`,
    metadata: { from: lead.status, to: status, lostReason: lost.set.closureReason },
  });

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/admitted-interested");
  return { success: true, message: `${lead.name}: ${to}.` };
}
