"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { crmSettings, followUps, leads, messages } from "@/db/schema";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import {
  GROUP_MESSAGE_KINDS,
  GROUP_MESSAGE_KIND_CONFIG,
  type GroupMessageKind,
  type SavedGroupTemplate,
} from "@/lib/crm/group-message";

/**
 * Group WhatsApp messages: demo invite, after-demo, admission confirmation.
 *
 * NOTHING IS SENT FROM HERE, as with every message in this CRM: the
 * counsellor's WhatsApp opens with the text written and they press Send. What
 * is recorded is that the message was opened for that lead — a message row
 * (status "copied", never "sent") and a line in the lead's follow-up history.
 */

const kindSchema = z.enum(GROUP_MESSAGE_KINDS);
const templatesKey = (kind: GroupMessageKind) => `group_message_templates:${kind}`;

const templateSchema = z.object({
  kind: kindSchema,
  name: z.string().trim().min(1, "Give the template a name.").max(60),
  subject: z.string().trim().max(200),
  body: z.string().trim().min(1, "The message is empty.").max(2000),
});

async function readTemplates(kind: GroupMessageKind): Promise<SavedGroupTemplate[]> {
  const [row] = await db
    .select({ value: crmSettings.value })
    .from(crmSettings)
    .where(eq(crmSettings.key, templatesKey(kind)))
    .limit(1);
  if (!row) return [];
  try {
    const parsed = JSON.parse(row.value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeTemplates(kind: GroupMessageKind, templates: SavedGroupTemplate[]) {
  const value = JSON.stringify(templates);
  await db
    .insert(crmSettings)
    .values({ key: templatesKey(kind), value, updatedAt: new Date() })
    .onConflictDoUpdate({ target: crmSettings.key, set: { value, updatedAt: new Date() } });
}

export async function getGroupTemplates(kind: GroupMessageKind): Promise<SavedGroupTemplate[]> {
  await requireAdminAction();
  if (!kindSchema.safeParse(kind).success) return [];
  return readTemplates(kind);
}

type TemplatesResult = { success: boolean; message: string; templates?: SavedGroupTemplate[]; id?: string };

/** Save a template; one with the same name (for the same kind) is replaced. */
export async function saveGroupTemplate(input: z.infer<typeof templateSchema>): Promise<TemplatesResult> {
  await requireAdminAction();
  const parsed = templateSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid template." };
  const { kind, ...template } = parsed.data;

  const templates = await readTemplates(kind);
  const existing = templates.find((t) => t.name.toLowerCase() === template.name.toLowerCase());
  const id = existing?.id ?? randomUUID();
  const next = [...templates.filter((t) => t.id !== id), { id, ...template }].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  await writeTemplates(kind, next);
  await logAdminAction({
    action: "update",
    entityType: "crm_setting",
    entityId: templatesKey(kind),
    summary: `${existing ? "Updated" : "Saved"} ${GROUP_MESSAGE_KIND_CONFIG[kind].label.toLowerCase()} template "${template.name}"`,
  });
  return { success: true, message: existing ? "Template updated." : "Template saved.", templates: next, id };
}

export async function deleteGroupTemplate(kind: GroupMessageKind, id: string): Promise<TemplatesResult> {
  await requireAdminAction();
  if (!kindSchema.safeParse(kind).success) return { success: false, message: "Invalid template." };
  const templates = await readTemplates(kind);
  const target = templates.find((t) => t.id === id);
  if (!target) return { success: false, message: "Template not found." };
  const next = templates.filter((t) => t.id !== id);
  await writeTemplates(kind, next);
  await logAdminAction({
    action: "delete",
    entityType: "crm_setting",
    entityId: templatesKey(kind),
    summary: `Deleted ${GROUP_MESSAGE_KIND_CONFIG[kind].label.toLowerCase()} template "${target.name}"`,
  });
  return { success: true, message: "Template deleted.", templates: next };
}

const recordSchema = z.object({
  kind: kindSchema,
  leadId: z.number().int().positive(),
  subject: z.string().trim().max(200),
  text: z.string().trim().min(1).max(4000),
});

/** Record that a group message was opened in WhatsApp for one lead. */
export async function recordGroupMessage(
  input: z.infer<typeof recordSchema>,
): Promise<{ success: boolean; message: string }> {
  const actor = await requireAdminAction();
  const parsed = recordSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Invalid message." };
  const { kind, leadId, subject, text } = parsed.data;
  const label = GROUP_MESSAGE_KIND_CONFIG[kind].label;

  const [lead] = await db
    .select({ id: leads.id, name: leads.name, status: leads.status })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (!lead) return { success: false, message: "Lead not found." };

  const now = new Date();
  db.transaction((tx) => {
    tx.insert(messages)
      .values({
        leadId,
        channel: "whatsapp",
        template: kind,
        subject: subject || null,
        body: text,
        status: "copied",
        createdByUserId: actor.actorId,
      })
      .run();
    // History only: the lead's status and next follow-up are left as they are.
    tx.insert(followUps)
      .values({
        leadId,
        createdByUserId: actor.actorId,
        followUpType: "WHATSAPP",
        outcome: "OTHER",
        notes: `${label} opened in WhatsApp${subject ? `: ${subject}` : ""}.`,
        followUpAt: now,
        status: lead.status,
      })
      .run();
  });

  await logAdminAction({
    action: "create",
    entityType: "message",
    entityId: String(leadId),
    summary: `${label} for "${lead.name}"`,
  });
  revalidatePath(`/admin/leads/${leadId}`);
  return { success: true, message: "Recorded." };
}
