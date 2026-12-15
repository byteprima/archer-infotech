import { NextRequest } from "next/server";

import { handle, json, requireMobile } from "@/lib/mobile-api/guard";
import {
  CLOSED_LEAD_STATUSES,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  LEGACY_STATUS_MAP,
  LOST_REASONS,
  LOST_REASON_LABELS,
  defaultLostReason,
  isLostStatus,
} from "@/lib/leads/lifecycle";

export const runtime = "nodejs";

/**
 * The lead statuses and lost reasons, so the app shows exactly what the
 * website does: [{ value, label, lost, closed, defaultLostReason }], the lost
 * reasons, and the map from old status values still stored on some leads.
 */
export async function GET(req: NextRequest) {
  return handle(async () => {
    requireMobile(req);
    return json({
      statuses: LEAD_STATUSES.map((value) => ({
        value,
        label: LEAD_STATUS_LABELS[value],
        lost: isLostStatus(value),
        closed: CLOSED_LEAD_STATUSES.includes(value),
        defaultLostReason: isLostStatus(value) ? defaultLostReason(value) || null : null,
      })),
      lostReasons: LOST_REASONS.map((value) => ({ value, label: LOST_REASON_LABELS[value] })),
      legacyStatusMap: LEGACY_STATUS_MAP,
    });
  });
}
