/**
 * Keeping the lead page's "Fees discussion and installments" and the batch
 * page's "Fees & receipts" in step.
 *
 * Once a student is in a batch, the enrolment (batch_students + its
 * fee_installments) is the record: both pages read and write it. The lead's
 * discussion row is kept as a mirror of it, so the lead page's "last
 * discussed" line and a later batch both see the same figures. Before a
 * batch, the discussion is the only record, and it becomes the enrolment's
 * fee when the student joins a batch for that course.
 *
 * Server only. Every function takes the open transaction, so a fee change
 * and its mirror are written together or not at all.
 */

import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { batchStudents, batches, feeInstallments, leadFeeDiscussions } from "@/db/schema";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** "hybrid" batches are charged the offline fee. */
export function feeModeOf(batchMode: string): "online" | "offline" {
  return batchMode === "online" ? "online" : "offline";
}

const dayKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);

/** Copy an enrolment's fee and plan onto the lead's discussion. No-op until a fee is decided. */
export function mirrorEnrolmentToDiscussion(tx: Tx, batchStudentId: number, actorId: string | null) {
  const row = tx
    .select({
      leadId: batchStudents.leadId,
      courseFee: batchStudents.courseFee,
      discount: batchStudents.discount,
      finalFee: batchStudents.finalFee,
      feeNote: batchStudents.feeNote,
      courseSlug: batches.courseSlug,
      mode: batches.mode,
    })
    .from(batchStudents)
    .innerJoin(batches, eq(batchStudents.batchId, batches.id))
    .where(eq(batchStudents.id, batchStudentId))
    .get();
  if (!row || row.courseFee === null || row.finalFee === null) return;

  const plan = tx
    .select({ dueDate: feeInstallments.dueDate, amount: feeInstallments.amount })
    .from(feeInstallments)
    .where(eq(feeInstallments.batchStudentId, batchStudentId))
    .orderBy(asc(feeInstallments.dueDate), asc(feeInstallments.seq))
    .all()
    .map((r) => ({ dueDate: dayKey(r.dueDate), amount: r.amount }));

  const values = {
    courseSlug: row.courseSlug,
    mode: feeModeOf(row.mode),
    standardFee: row.courseFee,
    discount: row.discount,
    finalFee: row.finalFee,
    installments: JSON.stringify(plan),
    note: row.feeNote,
    updatedByUserId: actorId,
    updatedAt: new Date(),
  };
  tx.insert(leadFeeDiscussions)
    .values({ leadId: row.leadId, ...values })
    .onConflictDoUpdate({ target: leadFeeDiscussions.leadId, set: values })
    .run();
}

/** Replace an enrolment's instalment plan. */
export function writeEnrolmentPlan(tx: Tx, batchStudentId: number, plan: { dueDate: string; amount: number }[]) {
  tx.delete(feeInstallments).where(eq(feeInstallments.batchStudentId, batchStudentId)).run();
  [...plan]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .forEach((r, i) =>
      tx
        .insert(feeInstallments)
        .values({
          batchStudentId,
          seq: i + 1,
          dueDate: new Date(`${r.dueDate}T00:00:00+05:30`),
          amount: r.amount,
        })
        .run(),
    );
}

/**
 * When a student joins a batch: if a fee was discussed for that course, it
 * becomes their fee and plan in the batch. Returns true when it did.
 */
export function applyDiscussionOnJoin(tx: Tx, batchStudentId: number, leadId: number, courseSlug: string): boolean {
  const discussion = tx.select().from(leadFeeDiscussions).where(eq(leadFeeDiscussions.leadId, leadId)).get();
  if (!discussion || discussion.courseSlug !== courseSlug) return false;
  tx.update(batchStudents)
    .set({
      courseFee: discussion.standardFee,
      discount: discussion.discount,
      finalFee: discussion.finalFee,
      feeNote: discussion.note,
      feeDecidedAt: new Date(),
    })
    .where(eq(batchStudents.id, batchStudentId))
    .run();
  let plan: { dueDate: string; amount: number }[] = [];
  try {
    const parsed = JSON.parse(discussion.installments);
    if (Array.isArray(parsed)) plan = parsed;
  } catch {
    plan = [];
  }
  writeEnrolmentPlan(tx, batchStudentId, plan);
  return true;
}
