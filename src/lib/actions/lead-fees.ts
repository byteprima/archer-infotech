"use server";

import { z } from "zod";
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  batchStudents,
  batches,
  courseFees,
  feeInstallments,
  feePayments,
  followUps,
  leadFeeDiscussions,
  leads,
} from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { courses, getCourse } from "@/data/courses";
import { guessCourseSlug } from "@/lib/courses/course-match";
import { formatPaise, parseRupeesToPaise } from "@/lib/admissions/money";
import { feeModeOf, mirrorEnrolmentToDiscussion, writeEnrolmentPlan } from "@/lib/fees/sync";
import { checkPaidInstallmentsKept } from "@/lib/fees/plan";

/**
 * "Fees discussion and installments" on the lead page.
 *
 * The standard fee always comes from course_fees (/admin/course-fees) at the
 * moment of saving, so a discussion records what the fee was then even if
 * the course fee changes later. The discussion is a proposal; "Apply to
 * batch" turns it into the fee and plan of the student's batch enrolment,
 * where payments and receipts happen.
 */

export type ActionResult = { success: boolean; message: string };

export interface DiscussionInstallment {
  dueDate: string;
  amount: number;
}

function parseInstallments(json: string): DiscussionInstallment[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value)
      ? value.filter((r) => typeof r?.dueDate === "string" && Number.isInteger(r?.amount))
      : [];
  } catch {
    return [];
  }
}

export async function getLeadFeeContext(leadId: number) {
  await requireAdminAction();
  const [lead] = await db
    .select({ courseInterest: leads.courseInterest, modePreference: leads.modePreference })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (!lead) return null;

  const [discussionRow] = await db
    .select()
    .from(leadFeeDiscussions)
    .where(eq(leadFeeDiscussions.leadId, leadId))
    .limit(1);

  const feeRows = await db.select().from(courseFees);
  const feeBySlug = new Map(feeRows.map((r) => [r.courseSlug, r]));
  const courseOptions = courses
    .map((c) => ({
      slug: c.slug,
      title: c.title,
      onlineFee: feeBySlug.get(c.slug)?.onlineFee ?? null,
      offlineFee: feeBySlug.get(c.slug)?.offlineFee ?? null,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));

  const enrolments = await db
    .select({
      batchStudentId: batchStudents.id,
      batchId: batches.id,
      batchName: batches.batchName,
      courseName: batches.courseName,
      startDate: batches.startDate,
      timing: batches.timing,
      mode: batches.mode,
      status: batches.status,
      courseSlug: batches.courseSlug,
      courseFee: batchStudents.courseFee,
      discount: batchStudents.discount,
      finalFee: batchStudents.finalFee,
      feeNote: batchStudents.feeNote,
    })
    .from(batchStudents)
    .innerJoin(batches, eq(batchStudents.batchId, batches.id))
    .where(eq(batchStudents.leadId, leadId))
    .orderBy(asc(batches.startDate));

  const ids = enrolments.map((e) => e.batchStudentId);
  const paidRows = ids.length
    ? await db
        .select({ id: feePayments.batchStudentId, paid: sql<number>`coalesce(sum(${feePayments.amount}), 0)`, n: sql<number>`count(*)` })
        .from(feePayments)
        .where(and(inArray(feePayments.batchStudentId, ids), isNull(feePayments.cancelledAt)))
        .groupBy(feePayments.batchStudentId)
    : [];
  const plans = ids.length
    ? await db
        .select({ id: feeInstallments.batchStudentId, dueDate: feeInstallments.dueDate, amount: feeInstallments.amount })
        .from(feeInstallments)
        .where(inArray(feeInstallments.batchStudentId, ids))
        .orderBy(asc(feeInstallments.dueDate), asc(feeInstallments.seq))
    : [];
  const anyReceipts = ids.length
    ? await db
        .select({ id: feePayments.batchStudentId })
        .from(feePayments)
        .where(inArray(feePayments.batchStudentId, ids))
    : [];

  const mode = (lead.modePreference ?? "").toLowerCase() === "online" ? "online" : "offline";

  return {
    courseOptions,
    defaultCourseSlug: discussionRow?.courseSlug ?? guessCourseSlug(lead.courseInterest) ?? "",
    defaultMode: discussionRow?.mode ?? mode,
    discussion: discussionRow
      ? {
          courseSlug: discussionRow.courseSlug,
          courseTitle: getCourse(discussionRow.courseSlug)?.title ?? discussionRow.courseSlug,
          mode: discussionRow.mode,
          standardFee: discussionRow.standardFee,
          discount: discussionRow.discount,
          finalFee: discussionRow.finalFee,
          installments: parseInstallments(discussionRow.installments),
          note: discussionRow.note,
          updatedAt: discussionRow.updatedAt.toISOString(),
        }
      : null,
    enrolments: enrolments.map((e) => ({
      ...e,
      startDate: e.startDate.toISOString(),
      paid: paidRows.find((p) => p.id === e.batchStudentId)?.paid ?? 0,
      feeMode: feeModeOf(e.mode),
      installments: plans
        .filter((r) => r.id === e.batchStudentId)
        .map((r) => ({ dueDate: dayKey(r.dueDate), amount: r.amount })),
      hasReceipts: anyReceipts.some((r) => r.id === e.batchStudentId),
    })),
  };
}

const dayKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);

export type LeadFeeContext = NonNullable<Awaited<ReturnType<typeof getLeadFeeContext>>>;

const rupees = z.union([z.string(), z.number()]);

const saveSchema = z.object({
  leadId: z.number().int().positive(),
  /** Save to this batch enrolment (and mirror onto the discussion). */
  batchStudentId: z.number().int().positive().optional(),
  courseSlug: z.string().trim().min(1, "Choose the course."),
  mode: z.enum(["online", "offline"]),
  discount: rupees.optional(),
  installments: z
    .array(z.object({ dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), amount: rupees }))
    .max(24),
  note: z.string().trim().max(1000).optional(),
});

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export async function saveLeadFeeDiscussion(input: z.input<typeof saveSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message ?? "Check the details." };
  const { leadId, batchStudentId, note } = parsed.data;

  const [lead] = await db.select({ name: leads.name, status: leads.status }).from(leads).where(eq(leads.id, leadId)).limit(1);
  if (!lead) return { success: false, message: "Lead not found." };

  // In a batch, the batch fixes the course and mode, and a fee already
  // decided there is the standard fee; otherwise it comes from Course fees.
  let enrolment: {
    id: number;
    batchId: number;
    label: string;
    courseFee: number | null;
    courseSlug: string;
    mode: "online" | "offline";
  } | null = null;
  if (batchStudentId) {
    const [row] = await db
      .select({
        id: batchStudents.id,
        leadId: batchStudents.leadId,
        batchId: batches.id,
        batchName: batches.batchName,
        courseName: batches.courseName,
        courseSlug: batches.courseSlug,
        mode: batches.mode,
        courseFee: batchStudents.courseFee,
      })
      .from(batchStudents)
      .innerJoin(batches, eq(batchStudents.batchId, batches.id))
      .where(eq(batchStudents.id, batchStudentId))
      .limit(1);
    if (!row || row.leadId !== leadId) return { success: false, message: "That batch enrolment wasn't found." };
    enrolment = {
      id: row.id,
      batchId: row.batchId,
      label: row.batchName || row.courseName,
      courseFee: row.courseFee,
      courseSlug: row.courseSlug,
      mode: feeModeOf(row.mode),
    };
  }

  const courseSlug = enrolment?.courseSlug ?? parsed.data.courseSlug;
  const mode = enrolment?.mode ?? parsed.data.mode;
  const course = getCourse(courseSlug);
  if (!course) return { success: false, message: "That course doesn't exist." };

  // The standard fee is read here, never trusted from the browser.
  let standardFee = enrolment?.courseFee ?? null;
  if (standardFee === null) {
    const [fees] = await db.select().from(courseFees).where(eq(courseFees.courseSlug, course.slug)).limit(1);
    standardFee = (mode === "online" ? fees?.onlineFee : fees?.offlineFee) ?? null;
  }
  if (!standardFee) {
    return { success: false, message: `There is no ${mode} fee for ${course.title} yet. Add it in Course fees first.` };
  }

  const discount =
    parsed.data.discount === undefined || parsed.data.discount === "" ? 0 : parseRupeesToPaise(parsed.data.discount);
  if (discount === null || discount > standardFee) {
    return { success: false, message: "The discount must be a rupee amount no larger than the fee." };
  }
  const finalFee = standardFee - discount;

  const installments = parsed.data.installments.map((r) => ({ dueDate: r.dueDate, amount: parseRupeesToPaise(r.amount) }));
  if (installments.some((r) => r.amount === null || r.amount <= 0)) {
    return { success: false, message: "Every instalment needs an amount in rupees." };
  }
  const planTotal = installments.reduce((sum, r) => sum + (r.amount ?? 0), 0);
  if (installments.length > 0 && planTotal !== finalFee) {
    return {
      success: false,
      message: `The instalments add up to ${formatPaise(planTotal)}, but the fee is ${formatPaise(finalFee)}.`,
    };
  }
  const plan = installments
    .map((r) => ({ dueDate: r.dueDate, amount: r.amount! }))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  if (enrolment) {
    const [{ paid }] = await db
      .select({ paid: sql<number>`coalesce(sum(${feePayments.amount}), 0)` })
      .from(feePayments)
      .where(and(eq(feePayments.batchStudentId, enrolment.id), isNull(feePayments.cancelledAt)));
    if (finalFee < paid) {
      return { success: false, message: `${formatPaise(paid)} has already been paid, so the fee can't be lower than that.` };
    }
    // Instalments already paid stay exactly as they were.
    const currentPlan = (
      await db
        .select({ dueDate: feeInstallments.dueDate, amount: feeInstallments.amount })
        .from(feeInstallments)
        .where(eq(feeInstallments.batchStudentId, enrolment.id))
    ).map((r) => ({ dueDate: dayKey(r.dueDate), amount: r.amount }));
    const kept = checkPaidInstallmentsKept(currentPlan, paid, plan);
    if (kept) return { success: false, message: kept };
    // Fully paid: the fee and its instalments are locked.
    const [current] = await db
      .select({ finalFee: batchStudents.finalFee })
      .from(batchStudents)
      .where(eq(batchStudents.id, enrolment.id))
      .limit(1);
    if (current?.finalFee && paid >= current.finalFee) {
      const existing = await db
        .select({ dueDate: feeInstallments.dueDate, amount: feeInstallments.amount })
        .from(feeInstallments)
        .where(eq(feeInstallments.batchStudentId, enrolment.id))
        .orderBy(asc(feeInstallments.dueDate), asc(feeInstallments.seq));
      const same =
        finalFee === current.finalFee &&
        JSON.stringify(existing.map((r) => ({ dueDate: dayKey(r.dueDate), amount: r.amount }))) === JSON.stringify(plan);
      if (!same) return { success: false, message: "The fee is fully paid, so the fee and instalments are locked." };
    }
  }

  const summary = [
    enrolment ? `Fee for batch ${enrolment.label}: ` : "Fees discussed: ",
    `${course.title} (${mode}) ${formatPaise(standardFee)}`,
    discount ? ` less ${formatPaise(discount)} = ${formatPaise(finalFee)}` : "",
    plan.length
      ? `, ${plan.length} instalment${plan.length === 1 ? "" : "s"}: ${plan.map((r) => `${formatPaise(r.amount)} by ${shortDate(r.dueDate)}`).join(", ")}`
      : "",
    ".",
    note ? ` ${note}` : "",
  ].join("");

  db.transaction((tx) => {
    if (enrolment) {
      tx.update(batchStudents)
        .set({ courseFee: standardFee, discount, finalFee, feeNote: note || null, feeDecidedAt: new Date() })
        .where(eq(batchStudents.id, enrolment.id))
        .run();
      writeEnrolmentPlan(tx, enrolment.id, plan);
      mirrorEnrolmentToDiscussion(tx, enrolment.id, actor.actorId);
    } else {
      const values = {
        courseSlug: course.slug,
        mode,
        standardFee: standardFee!,
        discount,
        finalFee,
        installments: JSON.stringify(plan),
        note: note || null,
        updatedByUserId: actor.actorId,
        updatedAt: new Date(),
      };
      tx.insert(leadFeeDiscussions)
        .values({ leadId, ...values })
        .onConflictDoUpdate({ target: leadFeeDiscussions.leadId, set: values })
        .run();
    }
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actor.actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: summary,
        followUpAt: new Date(),
        status: lead.status,
      })
      .run();
  });

  await logAdminAction({
    action: "fee.discuss",
    entityType: "lead",
    entityId: leadId,
    summary: `Fees ${enrolment ? `for batch "${enrolment.label}"` : "discussed"} with "${lead.name}": ${formatPaise(finalFee)}`,
    metadata: { courseSlug: course.slug, mode, standardFee, discount, finalFee, installments: plan.length, batchId: enrolment?.batchId ?? null },
  });
  revalidatePath(`/admin/leads/${leadId}`);
  if (enrolment) {
    revalidatePath(`/admin/crm/batches/${enrolment.batchId}`);
    revalidatePath("/admin/crm/batches");
  }
  return {
    success: true,
    message: `Saved${enrolment ? ` for ${enrolment.label}` : ""}: ${formatPaise(finalFee)}${plan.length ? ` in ${plan.length} instalment${plan.length === 1 ? "" : "s"}` : ""}.`,
  };
}
