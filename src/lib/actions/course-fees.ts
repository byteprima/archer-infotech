"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { courseFees } from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { getCurrentRole } from "@/lib/auth";
import { getCourse } from "@/data/courses";
import { MAX_FEE_PAISE, formatPaise, parseRupeesToPaise } from "@/lib/admissions/money";

/**
 * Course fees: the current online and offline fee for each course.
 *
 * Admins and managers only. The page is outside the counsellor allow-list
 * already; the check is repeated here because a server action can be called
 * without the page.
 */

export type ActionResult = { success: boolean; message: string };

async function requireFeeManager() {
  const actor = await requireAdminAction();
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "manager") throw new Error("Forbidden");
  return actor;
}

export async function getCourseFees() {
  await requireFeeManager();
  const rows = await db.select().from(courseFees);
  return new Map(rows.map((r) => [r.courseSlug, r]));
}

/** The fee a batch should start from: its mode's fee (hybrid uses offline). */
export async function getSuggestedCourseFee(courseSlug: string, mode: string): Promise<number | null> {
  await requireAdminAction();
  const [row] = await db.select().from(courseFees).where(eq(courseFees.courseSlug, courseSlug)).limit(1);
  if (!row) return null;
  return mode === "online" ? (row.onlineFee ?? row.offlineFee) : (row.offlineFee ?? row.onlineFee);
}

const fee = z.union([z.string(), z.number()]).optional();

const saveSchema = z.object({
  courseSlug: z.string().trim().min(1),
  onlineFee: fee,
  offlineFee: fee,
  note: z.string().trim().max(300).optional(),
});

/** Blank means "not set"; anything else must be a rupee amount. */
function parseFee(value: string | number | undefined): number | null | "invalid" {
  if (value === undefined || (typeof value === "string" && value.trim() === "")) return null;
  const paise = parseRupeesToPaise(value);
  if (paise === null || paise <= 0 || paise > MAX_FEE_PAISE) return "invalid";
  return paise;
}

export async function saveCourseFee(input: z.input<typeof saveSchema>): Promise<ActionResult> {
  const actor = await requireFeeManager();
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid request." };
  const course = getCourse(parsed.data.courseSlug);
  if (!course) return { success: false, message: "That course doesn't exist." };

  const onlineFee = parseFee(parsed.data.onlineFee);
  const offlineFee = parseFee(parsed.data.offlineFee);
  if (onlineFee === "invalid" || offlineFee === "invalid") {
    return { success: false, message: "Enter fees in rupees, e.g. 35000, or leave blank." };
  }

  const [before] = await db.select().from(courseFees).where(eq(courseFees.courseSlug, course.slug)).limit(1);
  const values = {
    onlineFee,
    offlineFee,
    note: parsed.data.note || null,
    updatedByUserId: actor.actorId,
    updatedAt: new Date(),
  };
  await db
    .insert(courseFees)
    .values({ courseSlug: course.slug, ...values })
    .onConflictDoUpdate({ target: courseFees.courseSlug, set: values });

  const show = (p: number | null | undefined) => (p ? formatPaise(p) : "not set");
  await logAdminAction({
    action: before ? "course_fee.update" : "course_fee.create",
    entityType: "course_fee",
    entityId: course.slug,
    summary: `${course.title}: online ${show(onlineFee)}, offline ${show(offlineFee)}`,
    metadata: {
      before: before ? { onlineFee: before.onlineFee, offlineFee: before.offlineFee } : null,
      after: { onlineFee, offlineFee },
    },
  });
  revalidatePath("/admin/course-fees");
  revalidatePath("/admin");
  return { success: true, message: `${course.title} fees saved.` };
}
