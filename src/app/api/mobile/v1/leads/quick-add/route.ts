import { NextRequest } from "next/server";

import { auditLogs, db } from "@/db";
import { ApiError, handle, json, readJson, requireMobile } from "@/lib/mobile-api/guard";
import { quickAddLead, type QuickAddInput } from "@/lib/leads/quick-add";

export const runtime = "nodejs";

const text = (value: unknown) => (value == null ? "" : String(value));

/**
 * "Quick add from WhatsApp" for the mobile app: find the lead by phone or add
 * them, save the remark, and return their profile link and WhatsApp text.
 */
export async function POST(req: NextRequest) {
  return handle(async () => {
    const actor = requireMobile(req);
    const body = await readJson(req);
    const result = await quickAddLead(
      {
        name: text(body.name),
        phone: text(body.phone),
        email: text(body.email),
        courseInterest: text(body.courseInterest),
        city: text(body.city),
        experienceLevel: text(body.experienceLevel) as QuickAddInput["experienceLevel"],
        modePreference: text(body.modePreference) as QuickAddInput["modePreference"],
        qualification: text(body.qualification),
        callbackTime: text(body.callbackTime),
        remark: text(body.remark),
      },
      // The mobile token carries a login name, not a user id.
      null,
    );
    if (!result.success) throw new ApiError(422, result.message);

    const actorLabel = `${actor.sub} (mobile app)`;
    const entries = [
      ...(result.existed
        ? []
        : [{ action: "lead.create", summary: `Added lead "${result.leadName}" from WhatsApp (Quick add)` }]),
      { action: "lead.profile_link.create", summary: `Made a profile link for "${result.leadName}"` },
    ];
    try {
      await db.insert(auditLogs).values(
        entries.map((entry) => ({
          actorId: null,
          actorLabel,
          action: entry.action,
          entityType: "lead",
          entityId: String(result.leadId),
          summary: entry.summary,
          userAgent: req.headers.get("user-agent"),
        })),
      );
    } catch (error) {
      console.warn("Failed to write mobile audit log:", error);
    }

    return json(result, result.existed ? 200 : 201);
  });
}
