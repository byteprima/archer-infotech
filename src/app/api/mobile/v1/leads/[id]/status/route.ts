import { NextRequest } from "next/server";

import { ApiError, handle, json, readJson, requireMobile } from "@/lib/mobile-api/guard";
import { logMobileAction, mobileActorUserId } from "@/lib/mobile-api/actor";
import { recordStatusChange } from "@/lib/leads/follow-up-core";
import { leadStatusLabel } from "@/lib/leads/lifecycle";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

/** Change status only: { status, lostReason?, lostNote? }. Written to the history. */
export async function POST(req: NextRequest, ctx: Ctx) {
  return handle(async () => {
    const actor = requireMobile(req);
    const { id: raw } = await ctx.params;
    const id = Number.parseInt(raw, 10);
    if (Number.isNaN(id)) throw new ApiError(400, "Invalid id");
    const body = await readJson(req);
    const actorId = await mobileActorUserId(actor);
    const result = await recordStatusChange({ ...body, leadId: id }, actorId);
    if (!result.success) throw new ApiError(422, result.message);
    if (result.from !== result.to) {
      await logMobileAction(actor, actorId, {
        action: "lead.status",
        entityType: "lead",
        entityId: id,
        summary: `"${result.leadName}" moved from ${leadStatusLabel(result.from)} to ${leadStatusLabel(result.to)}`,
        metadata: { from: result.from, to: result.to, lostReason: result.lostReason },
      });
    }
    return json({ message: result.message });
  });
}
