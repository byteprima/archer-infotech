/**
 * The controlled vocabulary for the lead lifecycle.
 *
 * One module so the UI label, the Zod validator and the DB value can never
 * disagree. SQLite has no native enum and Drizzle's `text({ enum })` only
 * narrows the TypeScript type, so these arrays are the real definition and
 * every write validates against them.
 *
 * Labels are separate from values on purpose: the database holds
 * DEMO_REQUIRED and the screen says "Required Demo".
 */

export const LEAD_STATUSES = [
  "NEW",
  "IN_PROGRESS",
  "INTERESTED",
  "DEMO_REQUIRED",
  "ADMITTED",
  "NOT_INTERESTED",
  "NO_RESPONSE",
  "CLOSED",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  IN_PROGRESS: "In Progress",
  INTERESTED: "Interested",
  DEMO_REQUIRED: "Required Demo",
  ADMITTED: "Admitted",
  NOT_INTERESTED: "Not Interested",
  NO_RESPONSE: "No Response",
  CLOSED: "Closed",
};

/**
 * Statuses that end the lead's active life. Used to keep closed leads out of
 * the open-lead counts.
 */
export const CLOSED_LEAD_STATUSES: readonly LeadStatus[] = [
  "ADMITTED",
  "NOT_INTERESTED",
  "NO_RESPONSE",
  "CLOSED",
];

/**
 * Statuses that mean the lead was lost. Moving a lead to one of these asks
 * why, so the funnel report can show where students are being lost.
 */
export const LOST_LEAD_STATUSES: readonly LeadStatus[] = ["NOT_INTERESTED", "NO_RESPONSE", "CLOSED"];

export function isLostStatus(status: string | null | undefined): boolean {
  return LOST_LEAD_STATUSES.includes(status as LeadStatus);
}

export const LOST_REASONS = [
  "FEES_HIGH",
  "JOINED_ELSEWHERE",
  "TIMING",
  "LOCATION",
  "MODE",
  "COURSE_NOT_OFFERED",
  "GOT_JOB",
  "STUDIES",
  "POSTPONED",
  "NOT_REACHABLE",
  "JUST_ENQUIRING",
  "WRONG_NUMBER",
  "OTHER",
] as const;

export type LostReason = (typeof LOST_REASONS)[number];

export const LOST_REASON_LABELS: Record<LostReason, string> = {
  FEES_HIGH: "Fees too high",
  JOINED_ELSEWHERE: "Joined another institute",
  TIMING: "Batch timing doesn't suit",
  LOCATION: "Location / travel distance",
  MODE: "Wanted online / offline",
  COURSE_NOT_OFFERED: "Course not offered",
  GOT_JOB: "Got a job / no time",
  STUDIES: "Busy with studies / exams",
  POSTPONED: "Will join later",
  NOT_REACHABLE: "Not reachable / no reply",
  JUST_ENQUIRING: "Just enquiring / not serious",
  WRONG_NUMBER: "Wrong number / duplicate",
  OTHER: "Other",
};

/** The reason a lost-status picker starts on, where one is obvious. */
export function defaultLostReason(status: string): LostReason | "" {
  return status === "NO_RESPONSE" ? "NOT_REACHABLE" : "";
}

export function lostReasonLabel(reason: string | null | undefined): string {
  if (!reason) return "";
  return LOST_REASON_LABELS[reason as LostReason] ?? reason;
}

export const LEAD_PRIORITIES = ["HOT", "WARM", "COLD"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export const LEAD_PRIORITY_LABELS: Record<LeadPriority, string> = {
  HOT: "Hot",
  WARM: "Warm",
  COLD: "Cold",
};

export const FOLLOW_UP_TYPES = [
  "CALL",
  "WHATSAPP",
  "EMAIL",
  "IN_PERSON",
  "DEMO",
  "OTHER",
] as const;
export type FollowUpType = (typeof FOLLOW_UP_TYPES)[number];

export const FOLLOW_UP_TYPE_LABELS: Record<FollowUpType, string> = {
  CALL: "Call",
  WHATSAPP: "WhatsApp",
  EMAIL: "Email",
  IN_PERSON: "In person",
  DEMO: "Demo",
  OTHER: "Other",
};

export const FOLLOW_UP_OUTCOMES = [
  "CONNECTED",
  "NO_ANSWER",
  "CALL_LATER",
  "INTERESTED",
  "NOT_INTERESTED",
  "WRONG_NUMBER",
  "SWITCHED_OFF",
  "BUSY",
  "OTHER",
] as const;
export type FollowUpOutcome = (typeof FOLLOW_UP_OUTCOMES)[number];

export const FOLLOW_UP_OUTCOME_LABELS: Record<FollowUpOutcome, string> = {
  CONNECTED: "Connected",
  NO_ANSWER: "No answer",
  CALL_LATER: "Call later",
  INTERESTED: "Interested",
  NOT_INTERESTED: "Not interested",
  WRONG_NUMBER: "Wrong number",
  SWITCHED_OFF: "Switched off",
  BUSY: "Busy",
  OTHER: "Other",
};

/** Education / current-situation options from the specification. */
export const CURRENT_STATUS_OPTIONS = [
  "Student",
  "Fresher",
  "Working Professional",
  "Career Break",
  "Other",
] as const;

export const PREFERRED_TIMING_OPTIONS = [
  "Morning",
  "Afternoon",
  "Evening",
  "Weekend",
  "Flexible",
] as const;

export const EXPECTED_JOINING_OPTIONS = [
  "Immediately",
  "Within 1 month",
  "1-3 months",
  "Just exploring",
] as const;

/**
 * Enquiry sources the admin can set by hand.
 *
 * Separate from `leads.source`, which records the MECHANISM a website lead
 * arrived through ("contact_form", "internship_interest") and is written by
 * the public forms. This list is what a counsellor picks for a walk-in or a
 * phone call, where no mechanism string exists.
 */
export const LEAD_SOURCE_OPTIONS = [
  "Website",
  "Google",
  "Google Ads",
  "Walk-in",
  "Phone",
  "WhatsApp",
  "Instagram",
  "Facebook",
  "LinkedIn",
  "Referral",
  "Existing Student",
  "JustDial",
  "Other",
] as const;

/**
 * Map every status this database has ever held onto the current vocabulary:
 * the original lowercase values, and the thirteen-step pipeline that the
 * follow-up statuses replaced. INTERESTED is in both, so it maps to itself. Applied by
 * scripts/sql/2026-10-25-lead-statuses.sql, and by leadStatusLabel so an
 * unmigrated row still reads correctly.
 */
export const LEGACY_STATUS_MAP: Record<string, LeadStatus> = {
  new: "NEW",
  contacted: "IN_PROGRESS",
  qualified: "IN_PROGRESS",
  converted: "ADMITTED",
  lost: "CLOSED",
  closed: "CLOSED",
  CONTACTED: "IN_PROGRESS",
  COUNSELLING: "IN_PROGRESS",
  FOLLOW_UP: "IN_PROGRESS",
  DEMO_SCHEDULED: "DEMO_REQUIRED",
  DEMO_ATTENDED: "IN_PROGRESS",
  ADMISSION_CONFIRMED: "ADMITTED",
  LOST: "CLOSED",
  INVALID: "CLOSED",
  DUPLICATE: "CLOSED",
};

export function isLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

export function leadStatusLabel(value: string | null | undefined): string {
  if (!value) return "—";
  if (isLeadStatus(value)) return LEAD_STATUS_LABELS[value];
  const mapped = LEGACY_STATUS_MAP[value];
  return mapped ? LEAD_STATUS_LABELS[mapped] : value;
}

export function leadPriorityLabel(value: string | null | undefined): string {
  if (!value) return "—";
  return (LEAD_PRIORITIES as readonly string[]).includes(value)
    ? LEAD_PRIORITY_LABELS[value as LeadPriority]
    : value;
}
