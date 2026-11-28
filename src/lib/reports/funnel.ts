import "server-only";

/**
 * The lead funnel: of the enquiries that arrived in a period, how many were
 * contacted, became interested and were admitted — overall, by source and by
 * course group — and why the lost ones were lost.
 *
 * Each lead counts once, at the furthest stage it has reached, so every stage
 * is a subset of the one before it:
 *   Enquiries  every lead created in the period
 *   Contacted  a counsellor recorded something (a follow-up by a user), or the
 *              status moved off New
 *   Interested ever Interested, Required Demo or Admitted (now or in the
 *              follow-up history), or attended a demo
 *   Admitted   status Admitted, or a fee payment that wasn't cancelled
 * Demos attended is shown beside the funnel, not as a stage: a student can be
 * admitted without one.
 */

import { and, eq, gte, inArray, isNotNull, isNull, lt, not, like, or } from "drizzle-orm";
import { db } from "@/db";
import { demoRegistrations, feePayments, followUps, leads } from "@/db/schema";
import { effectiveCourseGroup } from "@/lib/leads/course-group";
import { LEGACY_STATUS_MAP, isLostStatus, lostReasonLabel } from "@/lib/leads/lifecycle";
import { sourceLabel } from "@/lib/leads/source-label";

export const FUNNEL_STAGES = ["Enquiries", "Contacted", "Interested", "Admitted"] as const;

export interface FunnelCounts {
  enquiries: number;
  contacted: number;
  interested: number;
  admitted: number;
  lost: number;
  demos: number;
}

export interface FunnelRow extends FunnelCounts {
  label: string;
}

export interface FunnelReport {
  total: FunnelCounts;
  bySource: FunnelRow[];
  byCourseGroup: FunnelRow[];
  lostReasons: Array<{ label: string; count: number }>;
}

const INTERESTED = new Set(["INTERESTED", "DEMO_REQUIRED", "ADMITTED"]);

function normalised(status: string | null | undefined): string {
  if (!status) return "";
  const upper = status.toUpperCase();
  return LEGACY_STATUS_MAP[status] ?? LEGACY_STATUS_MAP[upper] ?? upper;
}

/** One label per channel: "popup:diwali-offer" and "popup:fees" are both the popup. */
function sourceGroup(source: string | null): string {
  if (!source) return "Not recorded";
  const base = source.includes(":") && !source.startsWith("report_download") ? source.split(":")[0] : source;
  return sourceLabel(base) || base;
}

function emptyCounts(): FunnelCounts {
  return { enquiries: 0, contacted: 0, interested: 0, admitted: 0, lost: 0, demos: 0 };
}

function add(target: FunnelCounts, stage: number, lost: boolean, demo: boolean) {
  target.enquiries += 1;
  if (stage >= 2) target.contacted += 1;
  if (stage >= 3) target.interested += 1;
  if (stage >= 4) target.admitted += 1;
  if (lost) target.lost += 1;
  if (demo) target.demos += 1;
}

function rows(map: Map<string, FunnelCounts>): FunnelRow[] {
  return [...map.entries()]
    .map(([label, counts]) => ({ label, ...counts }))
    .sort((a, b) => b.enquiries - a.enquiries || a.label.localeCompare(b.label));
}

/** Leads created from `from` (inclusive) to `to` (exclusive); either may be open. */
export async function getFunnelReport({ from, to }: { from: Date | null; to: Date | null }): Promise<FunnelReport> {
  const conditions = [
    // Newsletter sign-ups are not enquiries (and now live in their own list).
    or(isNull(leads.source), not(like(leads.source, "newsletter_signup%")))!,
  ];
  if (from) conditions.push(gte(leads.createdAt, from));
  if (to) conditions.push(lt(leads.createdAt, to));

  const leadRows = await db
    .select({
      id: leads.id,
      status: leads.status,
      source: leads.source,
      courseGroup: leads.courseGroup,
      courseInterest: leads.courseInterest,
      closureReason: leads.closureReason,
    })
    .from(leads)
    .where(and(...conditions));

  const total = emptyCounts();
  const bySource = new Map<string, FunnelCounts>();
  const byCourseGroup = new Map<string, FunnelCounts>();
  const lostReasons = new Map<string, number>();
  if (leadRows.length === 0) {
    return { total, bySource: [], byCourseGroup: [], lostReasons: [] };
  }

  const ids = leadRows.map((lead) => lead.id);
  // SQLite caps bound parameters; chunk the IN lists.
  const chunks: number[][] = [];
  for (let i = 0; i < ids.length; i += 500) chunks.push(ids.slice(i, i + 500));

  const contactedIds = new Set<number>();
  const interestedIds = new Set<number>();
  const demoIds = new Set<number>();
  const paidIds = new Set<number>();
  for (const chunk of chunks) {
    const history = await db
      .select({ leadId: followUps.leadId, status: followUps.status, by: followUps.createdByUserId })
      .from(followUps)
      .where(inArray(followUps.leadId, chunk));
    for (const row of history) {
      if (row.by) contactedIds.add(row.leadId);
      if (INTERESTED.has(normalised(row.status))) interestedIds.add(row.leadId);
    }
    const demos = await db
      .select({ leadId: demoRegistrations.leadId })
      .from(demoRegistrations)
      .where(and(inArray(demoRegistrations.leadId, chunk), eq(demoRegistrations.attendance, "attended")));
    for (const row of demos) demoIds.add(row.leadId);
    const payments = await db
      .select({ leadId: feePayments.leadId })
      .from(feePayments)
      .where(and(inArray(feePayments.leadId, chunk), isNull(feePayments.cancelledAt), isNotNull(feePayments.paidAt)));
    for (const row of payments) paidIds.add(row.leadId);
  }

  for (const lead of leadRows) {
    const status = normalised(lead.status);
    const admitted = status === "ADMITTED" || paidIds.has(lead.id);
    const demo = demoIds.has(lead.id);
    const interested = admitted || demo || INTERESTED.has(status) || interestedIds.has(lead.id);
    const contacted = interested || (status !== "" && status !== "NEW") || contactedIds.has(lead.id);
    const stage = admitted ? 4 : interested ? 3 : contacted ? 2 : 1;
    const lost = !admitted && isLostStatus(status);

    add(total, stage, lost, demo);
    const source = sourceGroup(lead.source);
    if (!bySource.has(source)) bySource.set(source, emptyCounts());
    add(bySource.get(source)!, stage, lost, demo);
    const group = effectiveCourseGroup(lead);
    if (!byCourseGroup.has(group)) byCourseGroup.set(group, emptyCounts());
    add(byCourseGroup.get(group)!, stage, lost, demo);

    if (lost) {
      const reason = lostReasonLabel(lead.closureReason) || "No reason recorded";
      lostReasons.set(reason, (lostReasons.get(reason) ?? 0) + 1);
    }
  }

  return {
    total,
    bySource: rows(bySource),
    byCourseGroup: rows(byCourseGroup),
    lostReasons: [...lostReasons.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
  };
}
