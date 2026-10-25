"use server";

import { z } from "zod";
import { and, asc, eq, inArray, isNull, like, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  FEE_PAYMENT_MODES,
  batchStudents,
  batches,
  feeInstallments,
  feePayments,
  followUps,
  leadFeeDiscussions,
  leads,
  messages,
} from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { allocateReference } from "@/lib/reference-counter";
import { formatPaise, parseRupeesToPaise, MAX_FEE_PAISE } from "@/lib/admissions/money";
import { CLOSED_LEAD_STATUSES } from "@/lib/leads/lifecycle";
import { phoneKey } from "@/lib/leads/phone";
import { mirrorEnrolmentToDiscussion, writeEnrolmentPlan } from "@/lib/fees/sync";
import { checkPaidInstallmentsKept } from "@/lib/fees/plan";

/**
 * Fees for students in a batch: the fee decided, the instalment plan, the
 * payments and their receipts.
 *
 * Money is paise throughout. A receipt is never deleted — a mistake is
 * cancelled, stops counting, and keeps its number.
 */

export type ActionResult = { success: boolean; message: string; receiptId?: number };

const RECEIPT_PREFIX = "RCPT";

const pagePath = (batchId: number) => `/admin/crm/batches/${batchId}`;

function revalidate(batchId: number, leadId?: number) {
  revalidatePath(pagePath(batchId));
  revalidatePath("/admin/crm/batches");
  revalidatePath("/admin/crm");
  if (leadId) revalidatePath(`/admin/leads/${leadId}`);
}

export interface BatchFeeStudent {
  batchStudentId: number;
  leadId: number;
  name: string;
  phone: string;
  email: string;
  waNumber: string | null;
  leadStatus: string;
  courseFee: number | null;
  discount: number;
  finalFee: number | null;
  feeNote: string | null;
  /** The fee discussed on the lead page, if any: the starting point here. */
  discussed: { standardFee: number; discount: number; note: string | null } | null;
  installments: { seq: number; dueDate: string; amount: number }[];
  payments: {
    id: number;
    receiptNumber: string;
    amount: number;
    paidAt: string;
    mode: string;
    reference: string | null;
    note: string | null;
    cancelledAt: string | null;
    cancelReason: string | null;
  }[];
}

export async function getBatchFees(batchId: number) {
  await requireAdminAction();
  const [batch] = await db.select().from(batches).where(eq(batches.id, batchId)).limit(1);
  if (!batch) return null;

  const members = await db
    .select({
      batchStudentId: batchStudents.id,
      leadId: leads.id,
      name: leads.name,
      phone: leads.phone,
      email: leads.email,
      leadStatus: leads.status,
      courseFee: batchStudents.courseFee,
      discount: batchStudents.discount,
      finalFee: batchStudents.finalFee,
      feeNote: batchStudents.feeNote,
      discussedFee: leadFeeDiscussions.standardFee,
      discussedDiscount: leadFeeDiscussions.discount,
      discussedNote: leadFeeDiscussions.note,
    })
    .from(batchStudents)
    .innerJoin(leads, eq(batchStudents.leadId, leads.id))
    .leftJoin(leadFeeDiscussions, eq(leadFeeDiscussions.leadId, leads.id))
    .where(eq(batchStudents.batchId, batchId))
    .orderBy(asc(leads.name));

  const ids = members.map((m) => m.batchStudentId);
  const [plans, pays] = ids.length
    ? await Promise.all([
        db
          .select()
          .from(feeInstallments)
          .where(inArray(feeInstallments.batchStudentId, ids))
          .orderBy(asc(feeInstallments.dueDate), asc(feeInstallments.seq)),
        db
          .select()
          .from(feePayments)
          .where(inArray(feePayments.batchStudentId, ids))
          .orderBy(asc(feePayments.paidAt), asc(feePayments.id)),
      ])
    : [[], []];

  const students: BatchFeeStudent[] = members.map(({ discussedFee, discussedDiscount, discussedNote, ...m }) => ({
    ...m,
    discussed:
      discussedFee === null ? null : { standardFee: discussedFee, discount: discussedDiscount ?? 0, note: discussedNote },
    waNumber: phoneKey(m.phone)?.slice(1) ?? null,
    installments: plans
      .filter((p) => p.batchStudentId === m.batchStudentId)
      .map((p) => ({ seq: p.seq, dueDate: p.dueDate.toISOString(), amount: p.amount })),
    payments: pays
      .filter((p) => p.batchStudentId === m.batchStudentId)
      .map((p) => ({
        id: p.id,
        receiptNumber: p.receiptNumber,
        amount: p.amount,
        paidAt: p.paidAt.toISOString(),
        mode: p.mode,
        reference: p.reference,
        note: p.note,
        cancelledAt: p.cancelledAt?.toISOString() ?? null,
        cancelReason: p.cancelReason,
      })),
  }));

  return {
    batch: {
      id: batch.id,
      batchName: batch.batchName,
      courseName: batch.courseName,
      courseSlug: batch.courseSlug,
      startDate: batch.startDate.toISOString(),
      timing: batch.timing,
      duration: batch.duration,
      mode: batch.mode,
      status: batch.status,
      totalSeats: batch.totalSeats,
      seatsAvailable: batch.seatsAvailable,
      instructor: batch.instructor,
    },
    students,
  };
}

async function findMember(batchStudentId: number) {
  const [row] = await db
    .select({
      id: batchStudents.id,
      batchId: batchStudents.batchId,
      leadId: batchStudents.leadId,
      finalFee: batchStudents.finalFee,
      name: leads.name,
      status: leads.status,
    })
    .from(batchStudents)
    .innerJoin(leads, eq(batchStudents.leadId, leads.id))
    .where(eq(batchStudents.id, batchStudentId))
    .limit(1);
  return row ?? null;
}

const rupees = z.union([z.string(), z.number()]);

const decisionSchema = z.object({
  batchStudentId: z.number().int().positive(),
  courseFee: rupees,
  discount: rupees.optional(),
  note: z.string().trim().max(500).optional(),
});

/** Decide (or change) the fee. finalFee = courseFee - discount, worked out here. */
export async function saveFeeDecision(input: z.input<typeof decisionSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = decisionSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Check the fee details." };
  const courseFee = parseRupeesToPaise(parsed.data.courseFee);
  const discount = parsed.data.discount === undefined || parsed.data.discount === "" ? 0 : parseRupeesToPaise(parsed.data.discount);
  if (courseFee === null || courseFee <= 0 || courseFee > MAX_FEE_PAISE) {
    return { success: false, message: "Enter the course fee in rupees, e.g. 40000." };
  }
  if (discount === null || discount > courseFee) {
    return { success: false, message: "The discount must be a rupee amount no larger than the fee." };
  }
  const member = await findMember(parsed.data.batchStudentId);
  if (!member) return { success: false, message: "This student is no longer in the batch." };

  const finalFee = courseFee - discount;
  const now = new Date();
  db.transaction((tx) => {
    tx.update(batchStudents)
      .set({ courseFee, discount, finalFee, feeNote: parsed.data.note || null, feeDecidedAt: now })
      .where(eq(batchStudents.id, member.id))
      .run();
    // The lead page shows the same fee.
    mirrorEnrolmentToDiscussion(tx, member.id, actor.actorId);
    tx.insert(followUps)
      .values({
        leadId: member.leadId,
        createdByUserId: actor.actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: `Fee decided: ${formatPaise(courseFee)}${discount ? ` less ${formatPaise(discount)} discount = ${formatPaise(finalFee)}` : ""}.${parsed.data.note ? ` ${parsed.data.note}` : ""}`,
        followUpAt: now,
        status: member.status,
      })
      .run();
  });

  await logAdminAction({
    action: "fee.decide",
    entityType: "lead",
    entityId: member.leadId,
    summary: `Fee for "${member.name}" set to ${formatPaise(finalFee)}`,
    metadata: { batchId: member.batchId, courseFee, discount, finalFee },
  });
  revalidate(member.batchId, member.leadId);
  return { success: true, message: `Fee saved: ${formatPaise(finalFee)}.` };
}

const planSchema = z.object({
  batchStudentId: z.number().int().positive(),
  rows: z
    .array(z.object({ dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), amount: rupees }))
    .min(1, "Add at least one instalment.")
    .max(24),
});

/** Replace the instalment plan. It must add up to the fee exactly. */
export async function saveInstallmentPlan(input: z.input<typeof planSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = planSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message ?? "Check the instalments." };
  const member = await findMember(parsed.data.batchStudentId);
  if (!member) return { success: false, message: "This student is no longer in the batch." };
  if (member.finalFee === null) return { success: false, message: "Decide the fee first." };
  const [{ paidSoFar }] = await db
    .select({ paidSoFar: sql<number>`coalesce(sum(${feePayments.amount}), 0)` })
    .from(feePayments)
    .where(and(eq(feePayments.batchStudentId, member.id), isNull(feePayments.cancelledAt)));
  if (paidSoFar >= member.finalFee) {
    return { success: false, message: "The fee is fully paid, so the instalments are locked." };
  }

  const rows = parsed.data.rows.map((r) => ({ dueDate: r.dueDate, amount: parseRupeesToPaise(r.amount) }));
  if (rows.some((r) => r.amount === null || r.amount <= 0)) {
    return { success: false, message: "Every instalment needs an amount in rupees." };
  }
  const total = rows.reduce((sum, r) => sum + (r.amount ?? 0), 0);
  if (total !== member.finalFee) {
    return {
      success: false,
      message: `The instalments add up to ${formatPaise(total)}, but the fee is ${formatPaise(member.finalFee)}.`,
    };
  }
  // Instalments already paid stay exactly as they were.
  const dayKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
  const currentPlan = (
    await db
      .select({ dueDate: feeInstallments.dueDate, amount: feeInstallments.amount })
      .from(feeInstallments)
      .where(eq(feeInstallments.batchStudentId, member.id))
  ).map((r) => ({ dueDate: dayKey(r.dueDate), amount: r.amount }));
  const kept = checkPaidInstallmentsKept(
    currentPlan,
    paidSoFar,
    rows.map((r) => ({ dueDate: r.dueDate, amount: r.amount! })),
  );
  if (kept) return { success: false, message: kept };

  db.transaction((tx) => {
    writeEnrolmentPlan(
      tx,
      member.id,
      rows.map((r) => ({ dueDate: r.dueDate, amount: r.amount! })),
    );
    // The lead page shows the same instalments.
    mirrorEnrolmentToDiscussion(tx, member.id, actor.actorId);
  });

  await logAdminAction({
    action: "fee.plan",
    entityType: "lead",
    entityId: member.leadId,
    summary: `Instalment plan for "${member.name}": ${rows.length} instalment${rows.length === 1 ? "" : "s"}`,
    metadata: { batchId: member.batchId },
  });
  revalidate(member.batchId, member.leadId);
  return { success: true, message: `Plan saved: ${rows.length} instalment${rows.length === 1 ? "" : "s"}.` };
}

const paymentSchema = z.object({
  batchStudentId: z.number().int().positive(),
  amount: rupees,
  paidAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the payment date."),
  mode: z.enum(FEE_PAYMENT_MODES),
  reference: z.string().trim().max(100).optional(),
  note: z.string().trim().max(300).optional(),
  /** Move the lead to Admitted with this payment, if it is not already. */
  markAdmitted: z.boolean().optional(),
});

/** Record a payment and issue its receipt number. */
export async function recordFeePayment(input: z.input<typeof paymentSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message ?? "Check the payment." };
  const amount = parseRupeesToPaise(parsed.data.amount);
  if (amount === null || amount <= 0) return { success: false, message: "Enter the amount paid in rupees." };
  const member = await findMember(parsed.data.batchStudentId);
  if (!member) return { success: false, message: "This student is no longer in the batch." };

  if (member.finalFee !== null) {
    const [{ paid }] = await db
      .select({ paid: sql<number>`coalesce(sum(${feePayments.amount}), 0)` })
      .from(feePayments)
      .where(and(eq(feePayments.batchStudentId, member.id), isNull(feePayments.cancelledAt)));
    if (paid + amount > member.finalFee) {
      return {
        success: false,
        message: `That is more than the balance of ${formatPaise(member.finalFee - paid)}.`,
      };
    }
  }

  const paidAt = new Date(`${parsed.data.paidAt}T12:00:00+05:30`);
  const year = Number(parsed.data.paidAt.slice(0, 4));
  const now = new Date();
  const admit = parsed.data.markAdmitted && member.status !== "ADMITTED";

  const created = db.transaction((tx) => {
    // The highest number already used this year, so the counter can never
    // fall behind receipts that exist (the same guard enquiry numbers use).
    const existing = tx
      .select({ receiptNumber: feePayments.receiptNumber })
      .from(feePayments)
      .where(like(feePayments.receiptNumber, `${RECEIPT_PREFIX}-${year}-%`))
      .all();
    const observedMax = existing.reduce((max, r) => Math.max(max, Number(r.receiptNumber.split("-")[2]) || 0), 0);
    const seq = allocateReference(tx, RECEIPT_PREFIX, year, observedMax);
    const receiptNumber = `${RECEIPT_PREFIX}-${year}-${String(seq).padStart(4, "0")}`;

    const row = tx
      .insert(feePayments)
      .values({
        batchStudentId: member.id,
        leadId: member.leadId,
        receiptNumber,
        amount,
        paidAt,
        mode: parsed.data.mode,
        reference: parsed.data.reference || null,
        note: parsed.data.note || null,
        createdByUserId: actor.actorId,
      })
      .returning({ id: feePayments.id })
      .get();

    tx.insert(followUps)
      .values({
        leadId: member.leadId,
        createdByUserId: actor.actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: `Fee payment ${formatPaise(amount)} received (${receiptNumber}).${admit ? " Marked as Admitted." : ""}`,
        followUpAt: now,
        status: admit ? "ADMITTED" : member.status,
      })
      .run();
    if (admit) {
      tx.update(leads)
        .set({ status: "ADMITTED", closedAt: CLOSED_LEAD_STATUSES.includes("ADMITTED") ? now : null, updatedAt: now })
        .where(eq(leads.id, member.leadId))
        .run();
    }
    return { id: row.id, receiptNumber };
  });

  await logAdminAction({
    action: "fee.payment",
    entityType: "lead",
    entityId: member.leadId,
    summary: `Payment ${formatPaise(amount)} from "${member.name}" — ${created.receiptNumber}`,
    metadata: { batchId: member.batchId, receiptId: created.id, mode: parsed.data.mode },
  });
  revalidate(member.batchId, member.leadId);
  if (admit) {
    revalidatePath("/admin/crm/admitted-interested");
    revalidatePath("/admin/leads");
  }
  return { success: true, message: `Payment recorded: ${created.receiptNumber}.`, receiptId: created.id };
}

const cancelSchema = z.object({
  paymentId: z.number().int().positive(),
  reason: z.string().trim().min(3, "Say why the receipt is being cancelled.").max(300),
});

/** Cancel a receipt. It stays on record with its number but no longer counts. */
export async function cancelFeePayment(input: z.input<typeof cancelSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = cancelSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid request." };

  const [payment] = await db
    .select({
      id: feePayments.id,
      receiptNumber: feePayments.receiptNumber,
      amount: feePayments.amount,
      cancelledAt: feePayments.cancelledAt,
      batchStudentId: feePayments.batchStudentId,
      leadId: feePayments.leadId,
    })
    .from(feePayments)
    .where(eq(feePayments.id, parsed.data.paymentId))
    .limit(1);
  if (!payment) return { success: false, message: "Receipt not found." };
  if (payment.cancelledAt) return { success: false, message: "This receipt is already cancelled." };
  const member = await findMember(payment.batchStudentId);

  const now = new Date();
  db.transaction((tx) => {
    tx.update(feePayments)
      .set({ cancelledAt: now, cancelReason: parsed.data.reason })
      .where(eq(feePayments.id, payment.id))
      .run();
    tx.insert(followUps)
      .values({
        leadId: payment.leadId,
        createdByUserId: actor.actorId,
        followUpType: "OTHER",
        outcome: "OTHER",
        notes: `Receipt ${payment.receiptNumber} (${formatPaise(payment.amount)}) cancelled: ${parsed.data.reason}`,
        followUpAt: now,
        status: member?.status ?? null,
      })
      .run();
  });

  await logAdminAction({
    action: "fee.cancel",
    entityType: "lead",
    entityId: payment.leadId,
    summary: `Cancelled receipt ${payment.receiptNumber} (${formatPaise(payment.amount)})`,
    metadata: { reason: parsed.data.reason },
  });
  if (member) revalidate(member.batchId, member.leadId);
  return { success: true, message: `${payment.receiptNumber} cancelled.` };
}

const receiptMessageSchema = z.object({
  paymentId: z.number().int().positive(),
  text: z.string().trim().min(1).max(4000),
});

/** Record that a receipt message was opened in WhatsApp. Nothing is sent from here. */
export async function recordReceiptMessage(input: z.input<typeof receiptMessageSchema>): Promise<ActionResult> {
  const actor = await requireAdminAction();
  const parsed = receiptMessageSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid message." };
  const [payment] = await db
    .select({ leadId: feePayments.leadId, receiptNumber: feePayments.receiptNumber, status: leads.status })
    .from(feePayments)
    .innerJoin(leads, eq(feePayments.leadId, leads.id))
    .where(eq(feePayments.id, parsed.data.paymentId))
    .limit(1);
  if (!payment) return { success: false, message: "Receipt not found." };

  db.transaction((tx) => {
    tx.insert(messages)
      .values({
        leadId: payment.leadId,
        channel: "whatsapp",
        template: "FEE_RECEIPT",
        subject: `Fee receipt ${payment.receiptNumber}`,
        body: parsed.data.text,
        status: "copied",
        createdByUserId: actor.actorId,
      })
      .run();
    tx.insert(followUps)
      .values({
        leadId: payment.leadId,
        createdByUserId: actor.actorId,
        followUpType: "WHATSAPP",
        outcome: "OTHER",
        notes: `Receipt ${payment.receiptNumber} message opened in WhatsApp.`,
        followUpAt: new Date(),
        status: payment.status,
      })
      .run();
  });
  revalidatePath(`/admin/leads/${payment.leadId}`);
  return { success: true, message: "Recorded." };
}

/** Everything a receipt shows. Used by the print page and the PDF. */
export async function getReceipt(paymentId: number) {
  await requireAdminAction();
  const [row] = await db
    .select({
      id: feePayments.id,
      receiptNumber: feePayments.receiptNumber,
      amount: feePayments.amount,
      paidAt: feePayments.paidAt,
      mode: feePayments.mode,
      reference: feePayments.reference,
      note: feePayments.note,
      cancelledAt: feePayments.cancelledAt,
      cancelReason: feePayments.cancelReason,
      batchStudentId: feePayments.batchStudentId,
      studentName: leads.name,
      phone: leads.phone,
      email: leads.email,
      enquiryNumber: leads.enquiryNumber,
      finalFee: batchStudents.finalFee,
      batchName: batches.batchName,
      courseName: batches.courseName,
      startDate: batches.startDate,
      timing: batches.timing,
    })
    .from(feePayments)
    .innerJoin(leads, eq(feePayments.leadId, leads.id))
    .innerJoin(batchStudents, eq(feePayments.batchStudentId, batchStudents.id))
    .innerJoin(batches, eq(batchStudents.batchId, batches.id))
    .where(eq(feePayments.id, paymentId))
    .limit(1);
  if (!row) return null;

  // Paid up to and including this receipt (cancelled ones excluded), so a
  // reprinted old receipt shows the balance as it was on that day.
  const [{ paidToDate }] = await db
    .select({ paidToDate: sql<number>`coalesce(sum(${feePayments.amount}), 0)` })
    .from(feePayments)
    .where(
      and(
        eq(feePayments.batchStudentId, row.batchStudentId),
        isNull(feePayments.cancelledAt),
        sql`(${feePayments.paidAt} < ${Math.floor(row.paidAt.getTime() / 1000)} or (${feePayments.paidAt} = ${Math.floor(row.paidAt.getTime() / 1000)} and ${feePayments.id} <= ${row.id}))`,
      ),
    );
  return { ...row, paidToDate };
}
