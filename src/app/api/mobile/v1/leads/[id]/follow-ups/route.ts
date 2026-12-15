import { NextRequest } from "next/server";

import { ApiError, handle, json, readJson, requireMobile } from "@/lib/mobile-api/guard";
import { logMobileAction, mobileActorUserId } from "@/lib/mobile-api/actor";
import { listLeadFollowUps, recordFollowUp } from "@/lib/leads/follow-up-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function leadId(ctx: Ctx): Promise<number> {
  const { id } = await ctx.params;
  const num = Number.parseInt(id, 10);
  if (Number.isNaN(num)) throw new ApiError(400, "Invalid id");
  return num;
}

/** The lead's follow-up history, oldest first. */
export async function GET(req: NextRequest, ctx: Ctx) {
  return handle(async () => {
    requireMobile(req);
    const rows = await listLeadFollowUps(await leadId(ctx));
    return json(
      rows.map((row) => ({
        ...row,
        followUpAt: row.followUpAt?.toISOString() ?? null,
        nextFollowUpAt: row.nextFollowUpAt?.toISOString() ?? null,
      })),
    );
  });
}

/**
 * Log a follow-up: { date: "YYYY-MM-DD", discussion, nextFollowUp: "YYYY-MM-DD" | "",
 * status, lostReason?, lostNote? }. Same rules as the website's follow-up form.
 */
export async function POST(req: NextRequest, ctx: Ctx) {
  return handle(async () => {
    const actor = requireMobile(req);
    const id = await leadId(ctx);
    const body = await readJson(req);
    const actorId = await mobileActorUserId(actor);
    const result = await recordFollowUp({ ...body, leadId: id }, actorId);
    if (!result.success) throw new ApiError(422, result.message);
    await logMobileAction(actor, actorId, {
      action: "lead.follow_up",
      entityType: "lead",
      entityId: id,
      summary: `Follow-up on "${result.leadName}"`,
      metadata: { from: result.from, to: result.to, nextFollowUp: body.nextFollowUp || null, lostReason: result.lostReason },
    });
    return json({ message: result.message }, 201);
  });
}
