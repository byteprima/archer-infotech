"use server";

/**
 * Newsletter sign-ups. Kept out of `leads`: wanting the monthly email is not
 * a course enquiry, so it must not inflate lead counts or reach a counsellor.
 * Email is required; the WhatsApp number is optional.
 */

import { z } from "zod";
import { count, desc, eq, isNull } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { newsletterSubscribers, type NewsletterSubscriber } from "@/db/schema";
import { requireAdminAction } from "@/lib/admin";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { captureServerEvent } from "@/lib/posthog/server";
import { sendMetaConversionEvent } from "@/lib/meta-pixel/server";

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  whatsapp: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^\+?[\d\s-]{10,16}$/.test(value), "Please enter a valid WhatsApp number, or leave it empty."),
  placement: z.string().trim().max(60).optional(),
  honeypot: z.string().optional(),
  currentPath: z.string().max(500).optional(),
  utmSource: z.string().max(200).optional(),
  utmMedium: z.string().max(200).optional(),
  utmCampaign: z.string().max(200).optional(),
  analyticsDistinctId: z.string().optional(),
  meta: z
    .object({
      eventId: z.string(),
      eventName: z.string(),
      contentName: z.string().optional(),
      sourceUrl: z.string().optional(),
    })
    .optional(),
});

export type NewsletterSignup = z.input<typeof subscribeSchema>;

export async function subscribeNewsletter(
  input: NewsletterSignup,
): Promise<{ success: boolean; message: string }> {
  // A bot that filled the hidden field is told it worked and nothing is saved.
  if (input.honeypot) return { success: true, message: "You're subscribed." };

  const parsed = subscribeSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Please check your details." };
  }
  const limit = rateLimit(`newsletter:${clientKey(await headers())}`, { limit: 10, windowMs: 60 * 60 * 1000 });
  if (!limit.ok) return { success: false, message: "Too many attempts. Please try again later." };

  const data = parsed.data;
  const whatsapp = data.whatsapp?.trim() || null;
  try {
    const [existing] = await db
      .select({ id: newsletterSubscribers.id, whatsapp: newsletterSubscribers.whatsapp })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, data.email))
      .limit(1);

    if (existing) {
      // Signing up again re-subscribes, and adds a number they didn't give before.
      await db
        .update(newsletterSubscribers)
        .set({ unsubscribedAt: null, whatsapp: existing.whatsapp || whatsapp, updatedAt: new Date() })
        .where(eq(newsletterSubscribers.id, existing.id));
    } else {
      await db.insert(newsletterSubscribers).values({
        email: data.email,
        whatsapp,
        placement: data.placement || null,
        landingPage: data.currentPath || null,
        utmSource: data.utmSource || null,
        utmMedium: data.utmMedium || null,
        utmCampaign: data.utmCampaign || null,
      });
    }

    await captureServerEvent({
      distinctId: data.analyticsDistinctId,
      event: "newsletter_subscribed",
      properties: { placement: data.placement, has_whatsapp: Boolean(whatsapp), current_path: data.currentPath },
    });
    if (data.meta) {
      await sendMetaConversionEvent({
        eventName: data.meta.eventName,
        eventId: data.meta.eventId,
        eventSourceUrl: data.meta.sourceUrl,
        userData: { email: data.email, phone: whatsapp?.replace(/\D/g, "") || undefined },
        customData: { content_name: data.meta.contentName },
      });
    }
    return { success: true, message: "You're subscribed." };
  } catch (error) {
    console.error("Error saving newsletter signup:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

/** How many are currently subscribed, for the CRM tile. */
export async function countNewsletterSubscribers(): Promise<number> {
  await requireAdminAction();
  const [row] = await db
    .select({ value: count() })
    .from(newsletterSubscribers)
    .where(isNull(newsletterSubscribers.unsubscribedAt));
  return row?.value ?? 0;
}

/** Admin list, newest first. */
export async function getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  await requireAdminAction();
  return db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt));
}

export async function setNewsletterSubscribed(
  id: number,
  subscribed: boolean,
): Promise<{ success: boolean; message: string }> {
  await requireAdminAction();
  await db
    .update(newsletterSubscribers)
    .set({ unsubscribedAt: subscribed ? null : new Date(), updatedAt: new Date() })
    .where(eq(newsletterSubscribers.id, id));
  return { success: true, message: subscribed ? "Subscribed again." : "Unsubscribed." };
}
