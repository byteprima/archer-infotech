/**
 * Group WhatsApp messages from the Admitted and interested page: a demo
 * invite, a thank-you after the demo, and a request to confirm admission by
 * paying an amount.
 *
 * Each kind is written once and filled per lead. WhatsApp has no subject
 * field, so the subject becomes a bold first line. {name} is the first name;
 * the broadcast-list version (one text for everyone) greets without one.
 *
 * Pure functions and plain data, so the text can be tested without a database
 * and the config can be shared with the browser. Nothing here sends anything;
 * see message-templates.ts for why.
 */

export const GROUP_MESSAGE_KINDS = ["DEMO_INVITE", "AFTER_DEMO", "ADMISSION_CONFIRM"] as const;
export type GroupMessageKind = (typeof GROUP_MESSAGE_KINDS)[number];

export interface GroupMessageTemplate {
  subject: string;
  body: string;
}

/** A template the office saved for reuse. Kept in crm_settings as JSON. */
export interface SavedGroupTemplate extends GroupMessageTemplate {
  id: string;
  name: string;
}

export interface GroupMessageField {
  key: string;
  label: string;
  type: "text" | "date" | "time" | "amount";
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  /** Can be filled from a batch picked in the dialog. */
  fromBatch?: boolean;
}

export interface GroupMessageKindConfig {
  label: string;
  /** Text on the button that opens the dialog. */
  button: string;
  description: string;
  fields: GroupMessageField[];
  template: GroupMessageTemplate;
}

const SIGN_OFF = "Archer Infotech · +91 9850 678451";
const COURSE: GroupMessageField = { key: "course", label: "Course", type: "text", required: true };
const BATCH: GroupMessageField = {
  key: "batch",
  label: "Batch (optional)",
  type: "text",
  placeholder: "Weekend batch from Saturday, 7 November, 10am–1pm",
  fromBatch: true,
};

export const GROUP_MESSAGE_KIND_CONFIG: Record<GroupMessageKind, GroupMessageKindConfig> = {
  DEMO_INVITE: {
    label: "Demo invite",
    button: "Demo invite",
    description: "Invite people to a free demo session.",
    fields: [
      COURSE,
      { key: "date", label: "Demo date", type: "date", required: true },
      { key: "time", label: "Time", type: "time", required: true },
      {
        key: "venue",
        label: "Where",
        type: "text",
        required: true,
        defaultValue: "at our Kothrud centre, Pune",
        placeholder: "at our Kothrud centre, Pune / online on Google Meet: link",
      },
      { key: "trainer", label: "Trainer (optional)", type: "text" },
    ],
    template: {
      subject: "Demo session: {course}",
      body: [
        "Hi {name},",
        "",
        "Your free demo session for {course} is on {date} at {time}, {venue}.",
        "Trainer: {trainer}",
        "",
        "Please reply YES to confirm your seat.",
        "",
        SIGN_OFF,
      ].join("\n"),
    },
  },
  AFTER_DEMO: {
    label: "After-demo message",
    button: "After demo",
    description: "Thank people who attended the demo and point them to the next batch.",
    fields: [COURSE, { key: "demo_date", label: "Demo date", type: "date", required: true }, BATCH],
    template: {
      subject: "Thank you for attending the {course} demo",
      body: [
        "Hi {name},",
        "",
        "Thank you for attending the {course} demo session on {demo_date}. We hope you found it useful.",
        "",
        "Our next batch: {batch}",
        "",
        "If you have any questions about the syllabus, timings or fees, just reply here or call us.",
        "",
        SIGN_OFF,
      ].join("\n"),
    },
  },
  ADMISSION_CONFIRM: {
    label: "Admission confirmation request",
    button: "Confirm admission",
    description: "Ask people to confirm their admission by paying an amount.",
    fields: [
      COURSE,
      { key: "amount", label: "Amount to pay (₹)", type: "amount", required: true, placeholder: "5000" },
      { key: "deadline", label: "Pay by", type: "date", required: true },
      {
        key: "payment",
        label: "How to pay",
        type: "text",
        required: true,
        defaultValue: "UPI, card or cash at our Kothrud office",
      },
      BATCH,
    ],
    template: {
      subject: "Confirm your admission: {course}",
      body: [
        "Hi {name},",
        "",
        "To confirm your admission to {course}, please pay the admission amount of {amount} by {deadline}.",
        "Batch: {batch}",
        "You can pay by: {payment}",
        "",
        "The balance fee can be paid as per your fee plan. Please share the payment screenshot here once done.",
        "",
        SIGN_OFF,
      ].join("\n"),
    },
  },
};

export function isGroupMessageKind(value: unknown): value is GroupMessageKind {
  return typeof value === "string" && (GROUP_MESSAGE_KINDS as readonly string[]).includes(value);
}

/** Label for a `messages.template` value written by this module. */
export function groupMessageLabel(template: string): string | undefined {
  return isGroupMessageKind(template) ? GROUP_MESSAGE_KIND_CONFIG[template].label : undefined;
}

export function formatMessageDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
  return date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

export function formatMessageTime(value: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return value;
  const hours = +match[1];
  return `${hours % 12 || 12}:${match[2]} ${hours >= 12 ? "pm" : "am"}`;
}

export function formatMessageAmount(value: string): string {
  const amount = Number(value.replace(/[,₹\s]/g, ""));
  if (!value.trim() || !Number.isFinite(amount)) return value;
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function firstName(full: string): string {
  return full.trim().split(/\s+/)[0] ?? "";
}

/**
 * Fill a template for one lead (or, with no name, for a broadcast list).
 *
 * Values are formatted by field type (dates, times, rupees). A line whose
 * placeholder has no value is dropped rather than left as "Batch: ", and
 * "Hi {name}," becomes "Hi," for a broadcast. Unknown placeholders are left
 * as they are, so a typo shows in the preview.
 */
export function fillGroupMessage(
  kind: GroupMessageKind,
  template: GroupMessageTemplate,
  values: Record<string, string>,
  name = "",
): string {
  const map: Record<string, string> = { name: name ? firstName(name) : "" };
  for (const field of GROUP_MESSAGE_KIND_CONFIG[kind].fields) {
    const raw = (values[field.key] ?? "").trim();
    map[field.key] =
      field.type === "date"
        ? formatMessageDate(raw)
        : field.type === "time"
          ? formatMessageTime(raw)
          : field.type === "amount"
            ? formatMessageAmount(raw)
            : raw;
  }

  const fill = (text: string) =>
    text
      .split("\n")
      .filter((line) => {
        const used = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
        return !used.some((key) => key !== "name" && key in map && !map[key]);
      })
      .join("\n")
      .replace(/\{(\w+)\}/g, (whole, key: string) => (key in map ? map[key] : whole))
      .replace(/Hi ,/g, "Hi,")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  const subject = fill(template.subject);
  const body = fill(template.body);
  return subject ? `*${subject}*\n\n${body}` : body;
}

/** The subject line alone, filled, without the bold markers. */
export function fillGroupSubject(
  kind: GroupMessageKind,
  template: GroupMessageTemplate,
  values: Record<string, string>,
): string {
  return fillGroupMessage(kind, { subject: template.subject, body: "" }, values)
    .trim()
    .replace(/^\*|\*$/g, "");
}

/** Placeholders a kind's template may use, for the hint under the editor. */
export function groupMessagePlaceholders(kind: GroupMessageKind): string[] {
  return ["name", ...GROUP_MESSAGE_KIND_CONFIG[kind].fields.map((f) => f.key)];
}

/** wa.me wants digits only, country code first. */
export function groupMessageWaLink(waNumber: string, text: string): string {
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
}

/** "Java FS - Oct Weekend, from Saturday, 24 October, Sat-Sun 10:00-13:00" */
export function describeBatch(batch: { batchName: string | null; courseName: string; startDate: string; timing: string }): string {
  const start = new Date(batch.startDate).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  });
  return `${batch.batchName || batch.courseName}, from ${start}, ${batch.timing}`;
}
