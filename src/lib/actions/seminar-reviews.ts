"use server";

/**
 * Reviews of delivered training sessions.
 *
 * Anyone can write one from /corporate-training; nothing is shown until an
 * admin approves it at /admin/seminars/reviews. Anonymous input must never be
 * able to publish text on the site by itself.
 */
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { seminarReviews, seminars, type SeminarReview } from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
};

/** An optional public profile link: http(s) only, so no javascript: URLs. */
const profileUrl = z
  .string()
  .trim()
  .max(300)
  .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
  .refine((v) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
    } catch {
      return false;
    }
  }, "Enter a valid link.")
  .transform((v) => v || null);

const reviewSchema = z.object({
  seminarId: z.coerce.number().int().positive(),
  reviewerName: z.string().trim().min(2, "Please enter your name.").max(120),
  reviewerRole: z.string().trim().max(120).transform((v) => v || null),
  reviewerOrganisation: z.string().trim().max(160).transform((v) => v || null),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  rating: z.coerce.number().int().min(1, "Choose a star rating.").max(5),
  content: z
    .string()
    .trim()
    .min(20, "Please write at least a couple of sentences.")
    .max(1500, "Please keep it under 1,500 characters."),
  linkedinUrl: profileUrl,
  githubUrl: profileUrl,
  otherProfileUrl: profileUrl,
  consent: z.literal("on", { message: "Please agree to your review being shown." }),
});

export interface ReviewSubmitResult {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export async function submitSeminarReview(formData: FormData): Promise<ReviewSubmitResult> {
  // Honeypot, hidden from people; bots fill it. Report success either way.
  if (str(formData, "website")) {
    return { success: true, message: "Thank you! Your review will appear once it is approved." };
  }

  const parsed = reviewSchema.safeParse({
    seminarId: str(formData, "seminarId"),
    reviewerName: str(formData, "reviewerName"),
    reviewerRole: str(formData, "reviewerRole"),
    reviewerOrganisation: str(formData, "reviewerOrganisation"),
    email: str(formData, "email"),
    rating: str(formData, "rating") || "0",
    content: str(formData, "content"),
    linkedinUrl: str(formData, "linkedinUrl"),
    githubUrl: str(formData, "githubUrl"),
    otherProfileUrl: str(formData, "otherProfileUrl"),
    consent: str(formData, "consent"),
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check the highlighted fields.",
      errors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]>,
    };
  }

  // Counted after validation, so fixing a typo does not use up an attempt.
  const h = await headers();
  const limit = rateLimit(`seminar-review:${clientKey(h)}`, { limit: 5, windowMs: 60 * 60 * 1000 });
  if (!limit.ok) {
    return {
      success: false,
      message: `Too many reviews from this connection. Try again in ${Math.ceil(limit.retryAfter / 60)} minutes.`,
    };
  }

  // Only published sessions can be reviewed.
  const [session] = await db
    .select({ id: seminars.id })
    .from(seminars)
    .where(and(eq(seminars.id, parsed.data.seminarId), eq(seminars.isPublished, true)))
    .limit(1);
  if (!session) return { success: false, message: "That session could not be found." };

  const { consent: _consent, ...row } = parsed.data;
  void _consent;
  await db.insert(seminarReviews).values({ ...row, status: "pending" });
  revalidatePath("/admin/seminars");
  revalidatePath("/admin/seminars/reviews");
  return { success: true, message: "Thank you! Your review will appear once it is approved." };
}

/** Public shape: no email. */
export type PublicSeminarReview = Omit<SeminarReview, "email">;

/** Approved reviews, newest first, grouped by session id. */
export async function getApprovedSeminarReviews(): Promise<Record<number, PublicSeminarReview[]>> {
  try {
    const rows = await db
      .select()
      .from(seminarReviews)
      .where(eq(seminarReviews.status, "approved"))
      .orderBy(desc(seminarReviews.createdAt));
    const out: Record<number, PublicSeminarReview[]> = {};
    for (const { email: _email, ...r } of rows) {
      void _email;
      (out[r.seminarId] ??= []).push(r);
    }
    return out;
  } catch {
    return {};
  }
}

// ───────────── Admin ─────────────

export type AdminSeminarReview = SeminarReview & { sessionLabel: string };

export async function getAllSeminarReviews(): Promise<AdminSeminarReview[]> {
  await requireAdminAction();
  const rows = await db
    .select({ review: seminarReviews, host: seminars.hostOrganisation, topic: seminars.topic })
    .from(seminarReviews)
    .leftJoin(seminars, eq(seminars.id, seminarReviews.seminarId))
    .orderBy(desc(seminarReviews.createdAt));
  return rows.map(({ review, host, topic }) => ({
    ...review,
    sessionLabel: host ? `${host} — ${topic}` : "Deleted session",
  }));
}

export async function countPendingSeminarReviews(): Promise<number> {
  try {
    const rows = await db
      .select({ id: seminarReviews.id })
      .from(seminarReviews)
      .where(eq(seminarReviews.status, "pending"));
    return rows.length;
  } catch {
    return 0;
  }
}

const STATUSES = ["pending", "approved", "rejected"] as const;

export async function setSeminarReviewStatus(
  id: number,
  status: (typeof STATUSES)[number],
): Promise<{ success: boolean; message: string }> {
  try {
    await requireAdminAction();
  } catch {
    return { success: false, message: "Please sign in to continue." };
  }
  if (!STATUSES.includes(status)) return { success: false, message: "Unknown status." };
  const [row] = await db
    .update(seminarReviews)
    .set({ status, reviewedAt: new Date() })
    .where(eq(seminarReviews.id, id))
    .returning();
  if (!row) return { success: false, message: "Review not found." };
  await logAdminAction({
    action: "update",
    entityType: "seminar_review",
    entityId: String(id),
    summary: `${status}: review by ${row.reviewerName}`,
  });
  revalidatePath("/admin/seminars");
  revalidatePath("/admin/seminars/reviews");
  revalidatePath("/corporate-training");
  return {
    success: true,
    message: status === "approved" ? "Review is now on the website." : status === "rejected" ? "Review hidden." : "Moved back to pending.",
  };
}

export async function deleteSeminarReview(id: number): Promise<{ success: boolean; message: string }> {
  try {
    await requireAdminAction();
  } catch {
    return { success: false, message: "Please sign in to continue." };
  }
  const [row] = await db.delete(seminarReviews).where(eq(seminarReviews.id, id)).returning();
  if (!row) return { success: false, message: "Review not found." };
  await logAdminAction({
    action: "delete",
    entityType: "seminar_review",
    entityId: String(id),
    summary: `Deleted review by ${row.reviewerName}`,
  });
  revalidatePath("/admin/seminars/reviews");
  revalidatePath("/corporate-training");
  return { success: true, message: "Review deleted." };
}
