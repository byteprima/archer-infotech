import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";

import { db, mobileDevices } from "@/db";
import { ApiError, handle, json, readJson, requireMobile } from "@/lib/mobile-api/guard";
import { isPushConfigured } from "@/lib/push/fcm";

export const runtime = "nodejs";

/**
 * The app registers its Firebase token here after sign-in (and whenever the
 * token changes) to get "New lead" notifications; DELETE on sign-out stops
 * them. `pushConfigured` says whether the server can send at all yet.
 */
export async function POST(req: NextRequest) {
  return handle(async () => {
    const actor = requireMobile(req);
    const body = await readJson(req);
    const token = String(body.token || "").trim();
    if (token.length < 20 || token.length > 4096) throw new ApiError(422, "A valid device token is required");
    const platform = String(body.platform || "").slice(0, 20) || null;
    const notifyNewLeads = body.notifyNewLeads === undefined ? true : Boolean(body.notifyNewLeads);
    const now = new Date();

    await db
      .insert(mobileDevices)
      .values({ fcmToken: token, platform, signedInAs: actor.sub, notifyNewLeads, lastSeenAt: now })
      .onConflictDoUpdate({
        target: mobileDevices.fcmToken,
        set: { platform, signedInAs: actor.sub, notifyNewLeads, disabledAt: null, lastSeenAt: now },
      });
    return json({ ok: true, notifyNewLeads, pushConfigured: isPushConfigured() });
  });
}

export async function DELETE(req: NextRequest) {
  return handle(async () => {
    requireMobile(req);
    const body = await readJson(req);
    const token = String(body.token || "").trim();
    if (!token) throw new ApiError(422, "token is required");
    await db.update(mobileDevices).set({ disabledAt: new Date() }).where(eq(mobileDevices.fcmToken, token));
    return json({ ok: true });
  });
}
