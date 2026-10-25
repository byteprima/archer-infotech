"use server";

import { z } from "zod";
import { desc, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { BATCH_MODE, demoRegistrations, demoSessions, followUps, leads } from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { getCourse } from "@/data/courses";
import { CLOSED_LEAD_STATUSES, LEAD_STATUSES, leadStatusLabel } from "@/lib/leads/lifecycle";

/**
 * Recording who attended a demo.
 *
 * One demo session (demo_sessions, status "completed") with one registration
 * per student who came (demo_registrations, attendance "attended") and their
 * feedback. Each student also gets a line in their follow-up history, and —
 * if the counsellor chose one — a new status, exactly as a follow-up sets it.
 */

const schema = z.object({
  courseSlug: z.string().trim().min(1, "Choose the course the demo was for."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the demo date."),
  time: z.string().regex(/^(\d{2}:\d{2})?$/).optional(),
  mode: z.enum(BATCH_MODE).default("offline"),
  trainer: z.string().trim().max(100).optional(),
  /** A status to move every attendee to, or "" to leave each one as it is. */
  statusAfter: z.union([z.enum(LEAD_STATUSES), z.literal("")]).default(""),
  attendees: z
    .array(
      z.object({
        leadId: z.number().int().positive(),
        feedback: z.string().trim().max(1000).optional(),
      }),
    )
    .min(1, "Tick at least one student who attended."),
});

export async function recordDemoAttendance(
  input: z.input<typeof schema>,
): Promise<{ success: boolean; message: string }> {
  const actor = await requireAdminAction();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message ?? "Check the details." };
  const { courseSlug, date, time, mode, trainer, statusAfter, attendees } = parsed.data;

  const course = getCourse(courseSlug);
  if (!course) return { success: false, message: "That course doesn't exist." };

  const leadRows = await db
    .select({ id: leads.id, name: leads.name, status: leads.status })
    .from(leads)
    .where(
      inArray(
        leads.id,
        attendees.map((a) => a.leadId),
      ),
    );
  if (leadRows.length !== attendees.length) return { success: false, message: "A student on the list no longer exists." };

  const scheduledAt = new Date(`${date}T${time || "10:00"}:00+05:30`);
  const day = scheduledAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const now = new Date();

  db.transaction((tx) => {
    const session = tx
      .insert(demoSessions)
      .values({
        courseSlug: course.slug,
        courseName: course.title,
        scheduledAt,
        mode,
        trainer: trainer || null,
        status: "completed",
      })
      .returning({ id: demoSessions.id })
      .get();

    for (const { leadId, feedback } of attendees) {
      const lead = leadRows.find((l) => l.id === leadId)!;
      const status = statusAfter || lead.status;
      tx.insert(demoRegistrations)
        .values({
          demoSessionId: session.id,
          leadId,
          attendance: "attended",
          notes: feedback || null,
          createdByUserId: actor.actorId,
        })
        .run();
      tx.insert(followUps)
        .values({
          leadId,
          createdByUserId: actor.actorId,
          followUpType: "DEMO",
          outcome: "OTHER",
          notes: [
            `Attended the ${course.title} demo on ${day}${trainer ? ` (trainer: ${trainer})` : ""}.`,
            feedback ? `Feedback: ${feedback}` : null,
          ]
            .filter(Boolean)
            .join(" "),
          followUpAt: now,
          status,
        })
        .run();
      if (statusAfter && statusAfter !== lead.status) {
        tx.update(leads)
          .set({
            status: statusAfter,
            closedAt: CLOSED_LEAD_STATUSES.includes(statusAfter) ? now : null,
            updatedAt: now,
          })
          .where(eq(leads.id, leadId))
          .run();
      }
    }
  });

  await logAdminAction({
    action: "demo.record",
    entityType: "lead",
    summary: `Recorded ${attendees.length} attendee${attendees.length === 1 ? "" : "s"} at the ${course.title} demo on ${day}`,
    metadata: { courseSlug: course.slug, leadIds: attendees.map((a) => a.leadId), statusAfter: statusAfter || null },
  });

  revalidatePath("/admin/crm/admitted-interested");
  revalidatePath("/admin/crm");
  revalidatePath("/admin/leads");
  for (const { leadId } of attendees) revalidatePath(`/admin/leads/${leadId}`);

  const moved = statusAfter ? ` and moved to ${leadStatusLabel(statusAfter)}` : "";
  return {
    success: true,
    message: `Demo recorded for ${attendees.length} student${attendees.length === 1 ? "" : "s"}${moved}.`,
  };
}

/** The most recent demo each lead attended, for the list's Demo column. */
export async function getLatestDemoAttendance(leadIds: number[]) {
  await requireAdminAction();
  if (leadIds.length === 0) return new Map<number, { date: string; feedback: string | null }>();
  const rows = await db
    .select({
      leadId: demoRegistrations.leadId,
      scheduledAt: demoSessions.scheduledAt,
      feedback: demoRegistrations.notes,
    })
    .from(demoRegistrations)
    .innerJoin(demoSessions, eq(demoRegistrations.demoSessionId, demoSessions.id))
    .where(inArray(demoRegistrations.leadId, leadIds))
    .orderBy(desc(demoSessions.scheduledAt));

  const latest = new Map<number, { date: string; feedback: string | null }>();
  for (const row of rows) {
    if (!latest.has(row.leadId)) {
      latest.set(row.leadId, { date: row.scheduledAt.toISOString(), feedback: row.feedback });
    }
  }
  return latest;
}
