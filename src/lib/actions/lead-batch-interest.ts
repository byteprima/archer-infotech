"use server";

import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { batchInterests, batches } from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";

/**
 * Linking a lead to a batch.
 *
 * A "this lead, that batch" record rather than a field on the lead, because it
 * is many: someone can be interested in two batches, and the previous choice
 * matters when the next conversation happens. A column would keep only the
 * latest.
 */

export type ActionResult = { success: boolean; message: string };

/** Batches worth offering: not finished, not cancelled, soonest first. */
export async function getOfferableBatches() {
  await requireAdminAction();
  return db
    .select({
      id: batches.id,
      batchName: batches.batchName,
      courseName: batches.courseName,
      courseSlug: batches.courseSlug,
      startDate: batches.startDate,
      timing: batches.timing,
      mode: batches.mode,
      status: batches.status,
      seatsAvailable: batches.seatsAvailable,
    })
    .from(batches)
    .where(eq(batches.status, "upcoming"))
    .orderBy(asc(batches.startDate));
}

const interestSchema = z.object({
  leadId: z.number().int().positive(),
  batchId: z.number().int().positive(),
  notes: z.string().trim().max(500).optional(),
});

export async function addBatchInterest(
  input: z.infer<typeof interestSchema>,
): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = interestSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid request." };

  const [batch] = await db
    .select({ id: batches.id, courseName: batches.courseName })
    .from(batches)
    .where(eq(batches.id, parsed.data.batchId))
    .limit(1);
  if (!batch) return { success: false, message: "That batch no longer exists." };

  try {
    await db.insert(batchInterests).values({
      leadId: parsed.data.leadId,
      batchId: parsed.data.batchId,
      notes: parsed.data.notes || null,
      createdByUserId: actor.actorId,
    });
  } catch {
    // The unique index is what makes this reachable — two screens, same
    // counsellor, same lead. Saying so is friendlier than a 500.
    return { success: false, message: "That interest is already recorded." };
  }

  await logAdminAction({
    action: "create",
    entityType: "batch_interest",
    entityId: String(parsed.data.leadId),
    summary: `Recorded interest in ${batch.courseName} batch #${batch.id} for lead #${parsed.data.leadId}`,
  });
  revalidatePath(`/admin/leads/${parsed.data.leadId}`);
  return { success: true, message: "Batch interest recorded." };
}

export async function removeBatchInterest(
  interestId: number,
  leadId: number,
): Promise<ActionResult> {
  await requireAdminAction();
  await db.delete(batchInterests).where(eq(batchInterests.id, interestId));
  await logAdminAction({
    action: "delete",
    entityType: "batch_interest",
    entityId: String(leadId),
    summary: `Removed a batch interest from lead #${leadId}`,
  });
  revalidatePath(`/admin/leads/${leadId}`);
  return { success: true, message: "Removed." };
}

export async function getLeadBatchInterests(leadId: number) {
  await requireAdminAction();
  return db
    .select({
      id: batchInterests.id,
      notes: batchInterests.notes,
      createdAt: batchInterests.createdAt,
      batchId: batches.id,
      batchName: batches.batchName,
      courseName: batches.courseName,
      startDate: batches.startDate,
      timing: batches.timing,
      mode: batches.mode,
      status: batches.status,
    })
    .from(batchInterests)
    .innerJoin(batches, eq(batchInterests.batchId, batches.id))
    .where(eq(batchInterests.leadId, leadId))
    .orderBy(asc(batches.startDate));
}
