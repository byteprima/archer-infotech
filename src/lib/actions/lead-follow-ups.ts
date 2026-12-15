"use server";

import { revalidatePath } from "next/cache";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { leadStatusLabel } from "@/lib/leads/lifecycle";
import {
  listLeadFollowUps,
  recordFollowUp,
  recordStatusChange,
  type FollowUpInput,
} from "@/lib/leads/follow-up-core";

/**
 * The "Follow-up Lead Detail" table on a lead's page. The rules live in
 * follow-up-core.ts, shared with the mobile API; this file adds the admin
 * sign-in check, audit log and cache revalidation.
 */

export type ActionResult = { success: boolean; message: string };

export async function getLeadFollowUps(leadId: number) {
  await requireAdminAction();
  return listLeadFollowUps(leadId);
}

export type LeadFollowUpRow = Awaited<ReturnType<typeof getLeadFollowUps>>[number];

export async function addLeadFollowUp(input: FollowUpInput): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const result = await recordFollowUp(input, actor.actorId);
  if (!result.success) return result;

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${input.leadId}`);

  await logAdminAction({
    action: "lead.follow_up",
    entityType: "lead",
    entityId: input.leadId,
    summary: `Follow-up on "${result.leadName}"`,
    metadata: {
      from: result.from,
      to: result.to,
      nextFollowUp: input.nextFollowUp || null,
      lostReason: result.lostReason,
    },
  });

  return { success: true, message: result.message };
}

/**
 * Change a lead's status without a full follow-up — the quick "Change status"
 * on the Admitted and interested list. Still written to the follow-up history.
 */
export async function changeLeadStatus(input: {
  leadId: number;
  status: string;
  lostReason?: string;
  lostNote?: string;
}): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const result = await recordStatusChange(input, actor.actorId);
  if (!result.success) return result;
  if (result.from === result.to) return { success: true, message: result.message };

  await logAdminAction({
    action: "lead.status",
    entityType: "lead",
    entityId: input.leadId,
    summary: `"${result.leadName}" moved from ${leadStatusLabel(result.from)} to ${leadStatusLabel(result.to)}`,
    metadata: { from: result.from, to: result.to, lostReason: result.lostReason },
  });

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${input.leadId}`);
  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/admitted-interested");
  return { success: true, message: result.message };
}
