import { NextRequest } from "next/server";

import { handle, json, requireMobile } from "@/lib/mobile-api/guard";
import { getFollowUpQueue } from "@/lib/leads/follow-up-queue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Today's follow-ups for the app: { overdue, today, upcoming, uncontacted,
 * uncontactedTotal }, the same lists as /admin/crm/follow-ups.
 */
export async function GET(req: NextRequest) {
  return handle(async () => {
    requireMobile(req);
    return json(await getFollowUpQueue());
  });
}
