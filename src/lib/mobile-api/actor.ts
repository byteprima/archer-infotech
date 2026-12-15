import "server-only";

import { eq } from "drizzle-orm";
import { auditLogs, db } from "@/db";
import { user } from "@/db/schema";
import type { MobileTokenPayload } from "./jwt";

/**
 * The staff user behind a mobile sign-in. Google sign-in puts the email in
 * `sub`, which matches a user row; the shared admin password puts the
 * username there, which does not, so that resolves to null (as on the web).
 * Follow-ups need the user id: the funnel and the follow-up queue count a
 * lead as contacted only when a follow-up has one.
 */
export async function mobileActorUserId(actor: MobileTokenPayload): Promise<string | null> {
  if (!actor.sub || !actor.sub.includes("@")) return null;
  const [row] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, actor.sub.toLowerCase()))
    .limit(1);
  return row?.id ?? null;
}

/** Writes an audit_logs row for an action taken in the mobile app. */
export async function logMobileAction(
  actor: MobileTokenPayload,
  actorId: string | null,
  entry: { action: string; entityType: string; entityId: string | number; summary: string; metadata?: unknown },
) {
  await db.insert(auditLogs).values({
    actorId,
    actorLabel: `${actor.sub} (mobile app)`,
    action: entry.action,
    entityType: entry.entityType,
    entityId: String(entry.entityId),
    summary: entry.summary,
    metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
  });
}
