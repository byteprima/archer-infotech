/**
 * Personal profile links: the pure parts.
 *
 * A counsellor makes a link for one lead and sends it on WhatsApp or shows it
 * as a QR code; the student fills in their own profile at /p/[token]. Tokens
 * are 32 random bytes, and only their SHA-256 is stored, so the database
 * cannot be turned back into working links.
 */
import { createHash, randomBytes } from "node:crypto";
import { normalisePhone } from "./phone";
import type { ProfileFields } from "./profile-fields";

export const INVITE_TTL_DAYS = 7;

/** The public path a token is served at. */
export const INVITE_PATH = "/p";

export function newInviteToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Cheap shape check before touching the database: 32 bytes is 43 base64url chars. */
export function looksLikeInviteToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

export function inviteExpiry(now: Date): Date {
  return new Date(now.getTime() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export type InviteState = "active" | "expired" | "revoked";

export function inviteState(
  invite: { expiresAt: Date; revokedAt: Date | null },
  now: Date,
): InviteState {
  if (invite.revokedAt) return "revoked";
  if (invite.expiresAt.getTime() <= now.getTime()) return "expired";
  return "active";
}

export function inviteUrl(token: string, baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}${INVITE_PATH}/${token}`;
}

/** "98•••••210": enough for the student to recognise their number, no more. */
export function maskPhone(phone: string): string {
  const { indianNational, e164 } = normalisePhone(phone);
  const digits = indianNational ?? (e164 ? e164.slice(1) : phone.replace(/\D/g, ""));
  if (digits.length < 6) return "•".repeat(digits.length);
  return `${digits.slice(0, 2)}${"•".repeat(digits.length - 5)}${digits.slice(-3)}`;
}

/** The first word of a name, for "Hi Amol". */
export function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  if (!first) return "";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/** The WhatsApp message that carries the link. */
export function inviteMessage({
  name,
  course,
  url,
}: {
  name: string;
  course?: string | null;
  url: string;
}): string {
  const hello = firstName(name) ? `Hi ${firstName(name)},` : "Hi,";
  const about = course ? ` for your ${course} enquiry` : "";
  return [
    hello,
    `Thank you for contacting Archer Infotech. Please fill in your details${about} here, so our counsellor can suggest the right course and batch:`,
    url,
    `The link is personal to you and works for ${INVITE_TTL_DAYS} days.`,
    "Archer Infotech · +91 9850 678451",
  ].join("\n");
}

/** A wa.me link to this number with the text prefilled, or null for an unusable number. */
export function whatsappLink(phone: string, text: string): string | null {
  const { e164 } = normalisePhone(phone);
  if (!e164) return null;
  return `https://wa.me/${e164.slice(1)}?text=${encodeURIComponent(text)}`;
}

/**
 * What the student's submission changes on the lead.
 *
 * Only fields they actually filled in: a field left blank never wipes what a
 * counsellor recorded. The form shows existing values pre-filled, so a
 * student correcting one still sends the corrected value here.
 */
export function profileUpdates(submitted: Partial<ProfileFields>): Partial<Record<keyof ProfileFields, string | number>> {
  const updates: Partial<Record<keyof ProfileFields, string | number>> = {};
  for (const [key, value] of Object.entries(submitted) as [keyof ProfileFields, unknown][]) {
    if (value === undefined || value === null) continue;
    if (typeof value === "number") {
      updates[key] = value;
      continue;
    }
    const text = String(value).trim();
    if (text) updates[key] = text;
  }
  return updates;
}
