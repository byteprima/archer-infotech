import "server-only";

/**
 * "Today's follow-ups": who a counsellor should call, in order of urgency.
 *
 *   Overdue    next follow-up date before today
 *   Today      next follow-up date is today
 *   Upcoming   the next 7 days
 *   New        still New with nothing recorded by a counsellor yet
 *
 * Only open leads count (not Admitted, Not Interested, No Response or
 * Closed); newsletter sign-ups never do. Days are Indian Standard Time days,
 * whatever the server's own time zone, so "today" means today in Pune.
 * Callers check auth: the admin page and the mobile API both use this.
 */

import { and, desc, inArray, isNotNull, isNull, like, lt, not, or } from "drizzle-orm";
import { db } from "@/db";
import { followUps, leads } from "@/db/schema";
import { CLOSED_LEAD_STATUSES, LEGACY_STATUS_MAP } from "@/lib/leads/lifecycle";

export interface QueueLead {
  id: number;
  enquiryNumber: string | null;
  name: string;
  phone: string;
  courseInterest: string | null;
  status: string;
  source: string | null;
  /** ISO string; null for leads in the New section. */
  followUpDate: string | null;
  /** Positive for overdue leads. */
  daysOverdue: number;
  lastNote: string | null;
  lastNoteAt: string | null;
  createdAt: string;
}

export interface FollowUpQueue {
  overdue: QueueLead[];
  today: QueueLead[];
  upcoming: QueueLead[];
  uncontacted: QueueLead[];
  /** Total New-and-uncontacted, which can be more than the list shows. */
  uncontactedTotal: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const UPCOMING_DAYS = 7;
const UNCONTACTED_LIMIT = 50;

const istDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

/** Days since 1970 for the IST calendar day the instant falls on. */
function istDayNumber(date: Date): number {
  return Math.floor(Date.parse(`${istDay.format(date)}T00:00:00Z`) / DAY_MS);
}

function isClosed(status: string): boolean {
  const normalised = LEGACY_STATUS_MAP[status] ?? LEGACY_STATUS_MAP[status.toUpperCase()] ?? status.toUpperCase();
  return CLOSED_LEAD_STATUSES.includes(normalised as (typeof CLOSED_LEAD_STATUSES)[number]);
}

const notNewsletter = or(isNull(leads.source), not(like(leads.source, "newsletter_signup%")))!;

const leadColumns = {
  id: leads.id,
  enquiryNumber: leads.enquiryNumber,
  name: leads.name,
  phone: leads.phone,
  courseInterest: leads.courseInterest,
  status: leads.status,
  source: leads.source,
  followUpDate: leads.followUpDate,
  createdAt: leads.createdAt,
};

type LeadRow = {
  id: number;
  enquiryNumber: string | null;
  name: string;
  phone: string;
  courseInterest: string | null;
  status: string;
  source: string | null;
  followUpDate: Date | null;
  createdAt: Date;
};

export async function getFollowUpQueue(now = new Date()): Promise<FollowUpQueue> {
  const today = istDayNumber(now);
  // A generous upper bound; the exact IST cut is made per row below.
  const horizon = new Date(now.getTime() + (UPCOMING_DAYS + 2) * DAY_MS);

  const scheduled: LeadRow[] = await db
    .select(leadColumns)
    .from(leads)
    .where(and(isNotNull(leads.followUpDate), lt(leads.followUpDate, horizon), notNewsletter));

  // New leads no counsellor has written anything about yet.
  const newLeads: LeadRow[] = await db
    .select(leadColumns)
    .from(leads)
    .where(and(inArray(leads.status, ["NEW", "new"]), notNewsletter))
    .orderBy(desc(leads.createdAt));
  const newIds = newLeads.map((lead) => lead.id);
  const touched = new Set<number>();
  for (let i = 0; i < newIds.length; i += 500) {
    const rows = await db
      .select({ leadId: followUps.leadId })
      .from(followUps)
      .where(and(inArray(followUps.leadId, newIds.slice(i, i + 500)), isNotNull(followUps.createdByUserId)));
    for (const row of rows) touched.add(row.leadId);
  }
  const uncontactedAll = newLeads.filter((lead) => !touched.has(lead.id) && !lead.followUpDate);

  const open = scheduled.filter((lead) => !isClosed(lead.status));
  const shown = [...open, ...uncontactedAll.slice(0, UNCONTACTED_LIMIT)];

  // The latest note on each lead, to remind the counsellor where things stand.
  const lastNotes = new Map<number, { notes: string | null; at: Date }>();
  const ids = shown.map((lead) => lead.id);
  for (let i = 0; i < ids.length; i += 500) {
    const rows = await db
      .select({ leadId: followUps.leadId, notes: followUps.notes, at: followUps.followUpAt, id: followUps.id })
      .from(followUps)
      .where(inArray(followUps.leadId, ids.slice(i, i + 500)))
      .orderBy(desc(followUps.followUpAt), desc(followUps.id));
    for (const row of rows) if (!lastNotes.has(row.leadId)) lastNotes.set(row.leadId, { notes: row.notes, at: row.at });
  }

  const toQueue = (lead: LeadRow, daysOverdue = 0): QueueLead => {
    const last = lastNotes.get(lead.id);
    return {
      id: lead.id,
      enquiryNumber: lead.enquiryNumber,
      name: lead.name,
      phone: lead.phone,
      courseInterest: lead.courseInterest,
      status: lead.status,
      source: lead.source,
      followUpDate: lead.followUpDate ? lead.followUpDate.toISOString() : null,
      daysOverdue,
      lastNote: last?.notes ?? null,
      lastNoteAt: last ? last.at.toISOString() : null,
      createdAt: lead.createdAt.toISOString(),
    };
  };

  const overdue: QueueLead[] = [];
  const todayList: QueueLead[] = [];
  const upcoming: QueueLead[] = [];
  for (const lead of open) {
    const day = istDayNumber(lead.followUpDate!);
    if (day < today) overdue.push(toQueue(lead, today - day));
    else if (day === today) todayList.push(toQueue(lead));
    else if (day <= today + UPCOMING_DAYS) upcoming.push(toQueue(lead));
  }
  const byDate = (a: QueueLead, b: QueueLead) => (a.followUpDate ?? "").localeCompare(b.followUpDate ?? "");
  overdue.sort(byDate);
  todayList.sort((a, b) => a.name.localeCompare(b.name));
  upcoming.sort(byDate);

  return {
    overdue,
    today: todayList,
    upcoming,
    uncontacted: uncontactedAll.slice(0, UNCONTACTED_LIMIT).map((lead) => toQueue(lead)),
    uncontactedTotal: uncontactedAll.length,
  };
}

/** Just the numbers, for dashboard badges. */
export async function getFollowUpCounts(now = new Date()) {
  const queue = await getFollowUpQueue(now);
  return {
    overdue: queue.overdue.length,
    today: queue.today.length,
    upcoming: queue.upcoming.length,
    uncontacted: queue.uncontactedTotal,
  };
}

