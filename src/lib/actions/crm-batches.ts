"use server";

import { z } from "zod";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { BATCH_MODE, BATCH_STATUS, batchStudents, batches, feeInstallments, feePayments, followUps, leads } from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { getCourse } from "@/data/courses";
import { batchFormSchema } from "@/lib/validations/batches";
import { applyDiscussionOnJoin } from "@/lib/fees/sync";

/**
 * Batches on the Admitted and interested page: add a batch, put a student in
 * it, take them out.
 *
 * A batch made here is an ordinary batch — it shows in /admin/batches and on
 * the public batch schedule like any other. Placing a student takes a seat and
 * removing them gives it back, in the same transaction, so the seat count on
 * the schedule stays true.
 */

export type ActionResult = { success: boolean; message: string; errors?: Record<string, string[]> };

/** Batches still worth placing someone in. */
const OPEN_STATUSES = ["planned", "upcoming", "ongoing"] as const;

const PAGE = "/admin/crm/admitted-interested";

function revalidateBatches() {
  revalidatePath(PAGE);
  revalidatePath("/admin/batches");
  revalidatePath("/batch-schedule");
}

export interface CrmBatch {
  id: number;
  batchName: string | null;
  courseSlug: string;
  courseName: string;
  /** ISO timestamp. */
  startDate: string;
  timing: string;
  duration: string;
  mode: string;
  status: string;
  totalSeats: number;
  seatsAvailable: number;
  instructor: string | null;
  students: { leadId: number; name: string; phone: string }[];
}

export async function getCrmBatches(): Promise<CrmBatch[]> {
  await requireAdminAction();
  const rows = await db
    .select()
    .from(batches)
    .where(inArray(batches.status, [...OPEN_STATUSES]))
    .orderBy(asc(batches.startDate));
  if (rows.length === 0) return [];

  const members = await db
    .select({ batchId: batchStudents.batchId, leadId: leads.id, name: leads.name, phone: leads.phone })
    .from(batchStudents)
    .innerJoin(leads, eq(batchStudents.leadId, leads.id))
    .where(
      inArray(
        batchStudents.batchId,
        rows.map((b) => b.id),
      ),
    )
    .orderBy(asc(batchStudents.createdAt));

  return rows.map((b) => ({
    id: b.id,
    batchName: b.batchName,
    courseSlug: b.courseSlug,
    courseName: b.courseName,
    startDate: b.startDate.toISOString(),
    timing: b.timing,
    duration: b.duration,
    mode: b.mode,
    status: b.status,
    totalSeats: b.totalSeats,
    seatsAvailable: b.seatsAvailable,
    instructor: b.instructor,
    students: members
      .filter((m) => m.batchId === b.id)
      .map(({ leadId, name, phone }) => ({ leadId, name, phone })),
  }));
}

const createSchema = z.object({
  courseSlug: z.string().trim().min(1, "Choose a course."),
  batchName: z.string().trim().max(80).optional(),
  startDate: z.string().min(1, "Start date is required"),
  timing: z.string().trim().min(1, "Timing is required"),
  duration: z.string().trim().optional(),
  mode: z.enum(BATCH_MODE),
  status: z.enum(BATCH_STATUS).default("upcoming"),
  totalSeats: z.coerce.number().int().min(1).max(500),
  instructor: z.string().trim().optional(),
  location: z.string().trim().optional(),
  meetingLink: z.string().trim().optional(),
});

export async function createCrmBatch(input: z.input<typeof createSchema>): Promise<ActionResult> {
  await requireAdminAction();
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Check the batch details." };
  }
  const course = getCourse(parsed.data.courseSlug);
  if (!course) return { success: false, message: "That course doesn't exist." };

  // The same rules as the /admin/batches form (a location for offline, a
  // valid link for online), so a batch made here is never one that page
  // would have refused.
  const checked = batchFormSchema.safeParse({
    ...parsed.data,
    courseName: course.title,
    duration: parsed.data.duration || course.duration,
    seatsAvailable: parsed.data.totalSeats,
  });
  if (!checked.success) {
    return {
      success: false,
      message: checked.error.issues[0]?.message ?? "Check the batch details.",
      errors: checked.error.flatten().fieldErrors,
    };
  }
  const data = checked.data;

  const [created] = await db
    .insert(batches)
    .values({
      batchName: parsed.data.batchName || null,
      courseSlug: course.slug,
      courseName: course.title,
      startDate: new Date(`${data.startDate}T00:00:00+05:30`),
      timing: data.timing,
      duration: data.duration,
      mode: data.mode,
      totalSeats: data.totalSeats,
      seatsAvailable: data.totalSeats,
      status: data.status,
      instructor: data.instructor || null,
      location: data.location || null,
      meetingLink: data.meetingLink || null,
    })
    .returning({ id: batches.id });

  await logAdminAction({
    action: "batch.create",
    entityType: "batch",
    entityId: created?.id ?? null,
    summary: `Created batch "${parsed.data.batchName || course.title}"`,
    metadata: { courseSlug: course.slug, status: data.status, mode: data.mode },
  });
  revalidateBatches();
  return { success: true, message: "Batch added." };
}

const memberSchema = z.object({
  leadId: z.number().int().positive(),
  batchId: z.number().int().positive(),
});

export async function addStudentToBatch(input: z.infer<typeof memberSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid request." };
  const { leadId, batchId } = parsed.data;

  const outcome = db.transaction((tx) => {
    const batch = tx.select().from(batches).where(eq(batches.id, batchId)).get();
    if (!batch) return { success: false, message: "That batch no longer exists." };
    if (!(OPEN_STATUSES as readonly string[]).includes(batch.status)) {
      return { success: false, message: "That batch is closed." };
    }
    const lead = tx
      .select({ id: leads.id, name: leads.name, status: leads.status })
      .from(leads)
      .where(eq(leads.id, leadId))
      .get();
    if (!lead) return { success: false, message: "Lead not found." };

    const already = tx
      .select({ id: batchStudents.id })
      .from(batchStudents)
      .where(and(eq(batchStudents.batchId, batchId), eq(batchStudents.leadId, leadId)))
      .get();
    if (already) return { success: false, message: `${lead.name} is already in this batch.` };
    if (batch.seatsAvailable <= 0) return { success: false, message: "This batch is full." };

    const enrolment = tx
      .insert(batchStudents)
      .values({ batchId, leadId, addedByUserId: actor.actorId })
      .returning({ id: batchStudents.id })
      .get();
    // A fee already discussed for this course becomes their fee here.
    const feeCarried = applyDiscussionOnJoin(tx, enrolment.id, leadId, batch.courseSlug);
    tx.update(batches)
      .set({ seatsAvailable: sql`${batches.seatsAvailable} - 1`, updatedAt: new Date() })
      .where(eq(batches.id, batchId))
      .run();
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actor.actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: `Added to batch ${batch.batchName || batch.courseName} (starts ${batch.startDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}).${feeCarried ? " The discussed fee and instalments were carried over." : ""}`,
        followUpAt: new Date(),
        status: lead.status,
      })
      .run();
    return { success: true, message: `${lead.name} added to ${batch.batchName || batch.courseName}.`, label: batch.batchName || batch.courseName, name: lead.name };
  });

  if (outcome.success && "label" in outcome) {
    await logAdminAction({
      action: "batch.add_student",
      entityType: "batch",
      entityId: batchId,
      summary: `Added "${outcome.name}" to batch "${outcome.label}"`,
      metadata: { leadId },
    });
    revalidateBatches();
    revalidatePath(`/admin/leads/${leadId}`);
  }
  return { success: outcome.success, message: outcome.message };
}

export async function removeStudentFromBatch(input: z.infer<typeof memberSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid request." };
  const { leadId, batchId } = parsed.data;

  // Receipts must never lose the enrolment they belong to.
  const [enrolment] = await db
    .select({ id: batchStudents.id })
    .from(batchStudents)
    .where(and(eq(batchStudents.batchId, batchId), eq(batchStudents.leadId, leadId)))
    .limit(1);
  if (enrolment) {
    const [paid] = await db
      .select({ id: feePayments.id })
      .from(feePayments)
      .where(eq(feePayments.batchStudentId, enrolment.id))
      .limit(1);
    if (paid) {
      return {
        success: false,
        message: "Receipts have been issued to this student in this batch, so they stay in it to keep the fee record complete (cancelled receipts count too).",
      };
    }
  }

  const enrolmentId = enrolment?.id;
  const outcome = db.transaction((tx) => {
    const batch = tx.select().from(batches).where(eq(batches.id, batchId)).get();
    const lead = tx
      .select({ name: leads.name, status: leads.status })
      .from(leads)
      .where(eq(leads.id, leadId))
      .get();
    if (enrolmentId) tx.delete(feeInstallments).where(eq(feeInstallments.batchStudentId, enrolmentId)).run();
    const removed = tx
      .delete(batchStudents)
      .where(and(eq(batchStudents.batchId, batchId), eq(batchStudents.leadId, leadId)))
      .returning({ id: batchStudents.id })
      .all();
    if (removed.length === 0 || !batch || !lead) return { success: false, message: "Not in this batch." };

    tx.update(batches)
      .set({
        seatsAvailable: sql`min(${batches.seatsAvailable} + 1, ${batches.totalSeats})`,
        updatedAt: new Date(),
      })
      .where(eq(batches.id, batchId))
      .run();
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actor.actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: `Removed from batch ${batch.batchName || batch.courseName}.`,
        followUpAt: new Date(),
        status: lead.status,
      })
      .run();
    return { success: true, message: `${lead.name} removed from the batch.`, label: batch.batchName || batch.courseName, name: lead.name };
  });

  if (outcome.success && "label" in outcome) {
    await logAdminAction({
      action: "batch.remove_student",
      entityType: "batch",
      entityId: batchId,
      summary: `Removed "${outcome.name}" from batch "${outcome.label}"`,
      metadata: { leadId },
    });
    revalidateBatches();
    revalidatePath(`/admin/leads/${leadId}`);
  }
  return { success: outcome.success, message: outcome.message };
}
