import "server-only";

/**
 * Push "New lead" to every Archer Admin app that asked for it. Called after a
 * website enquiry is saved (submitLead, which the chatbot uses too). Never
 * throws: an enquiry must not fail because a notification couldn't be sent.
 */

import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { mobileDevices } from "@/db/schema";
import { sourceLabel } from "@/lib/leads/source-label";
import { isPushConfigured, sendPush } from "@/lib/push/fcm";

export interface NewLeadNotice {
  id: number;
  enquiryNumber: string | null;
  name: string;
  courseInterest?: string | null;
  source?: string | null;
}

export async function notifyNewLead(lead: NewLeadNotice): Promise<void> {
  try {
    if (!isPushConfigured()) return;
    const devices = await db
      .select({ token: mobileDevices.fcmToken })
      .from(mobileDevices)
      .where(and(isNull(mobileDevices.disabledAt), eq(mobileDevices.notifyNewLeads, true)));
    if (devices.length === 0) return;

    const source = lead.source ? sourceLabel(lead.source.split(":")[0]) || lead.source : "";
    const body = [lead.courseInterest, source, lead.enquiryNumber].filter(Boolean).join(" · ");
    const { invalid } = await sendPush(
      devices.map((device) => device.token),
      {
        title: `New lead: ${lead.name}`,
        body: body || "Tap to open the lead.",
        data: { type: "new_lead", leadId: String(lead.id) },
      },
    );
    if (invalid.length) {
      await db
        .update(mobileDevices)
        .set({ disabledAt: new Date() })
        .where(inArray(mobileDevices.fcmToken, invalid));
    }
  } catch (error) {
    console.error("[push] new-lead notification failed:", error);
  }
}
