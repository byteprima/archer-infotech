"use client";

/**
 * A WhatsApp message to several leads in one course group: demo invite,
 * after-demo thank-you, or admission confirmation.
 *
 * Step 1 writes the message once and picks who gets it. Step 2 is a queue:
 * each WhatsApp button opens that person's chat with their own copy written,
 * the counsellor presses Send, and the message is recorded on the lead. For a
 * WhatsApp Business broadcast list there are Copy message and Copy numbers
 * buttons as well.
 *
 * Nothing is sent automatically; WhatsApp gives a website no way to do that
 * without the Cloud API.
 */

import { useEffect, useMemo, useState, useTransition } from "react";
import { ArrowLeft, Check, CheckCircle2, Copy, Loader2, MessageCircle, Save, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  GROUP_MESSAGE_KIND_CONFIG,
  describeBatch,
  fillGroupMessage,
  fillGroupSubject,
  groupMessagePlaceholders,
  groupMessageWaLink,
  type GroupMessageKind,
  type SavedGroupTemplate,
} from "@/lib/crm/group-message";
import { deleteGroupTemplate, getGroupTemplates, recordGroupMessage, saveGroupTemplate } from "@/lib/actions/group-messages";
import { leadStatusLabel } from "@/lib/leads/lifecycle";
import { leadStatusStyle } from "@/lib/leads/status-style";

export interface MessageLead {
  id: number;
  name: string;
  phone: string;
  /** Digits for wa.me, country code first. Null when the number is unusable. */
  waNumber: string | null;
  state: string;
  demoAttended: boolean;
}

export interface MessageBatch {
  id: number;
  batchName: string | null;
  courseName: string;
  startDate: string;
  timing: string;
}

const SELECT =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";
const STANDARD = "standard";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** Who is ticked when the dialog opens. */
function preselected(kind: GroupMessageKind, lead: MessageLead): boolean {
  if (!lead.waNumber) return false;
  if (kind === "AFTER_DEMO") return lead.demoAttended;
  return lead.state !== "ADMITTED";
}

export function GroupMessageDialog({
  kind,
  course,
  leads,
  batches,
}: {
  kind: GroupMessageKind;
  course: string;
  leads: MessageLead[];
  batches: MessageBatch[];
}) {
  const config = GROUP_MESSAGE_KIND_CONFIG[kind];
  const initialValues = () =>
    Object.fromEntries(
      config.fields.map((f) => [
        f.key,
        f.key === "course"
          ? course === "Other" || course === "Not Specified"
            ? ""
            : course
          : f.key === "demo_date"
            ? today()
            : (f.defaultValue ?? ""),
      ]),
    );

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"compose" | "send">("compose");
  const [templates, setTemplates] = useState<SavedGroupTemplate[]>([]);
  const [templateId, setTemplateId] = useState(STANDARD);
  const [subject, setSubject] = useState(config.template.subject);
  const [body, setBody] = useState(config.template.body);
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [saveName, setSaveName] = useState("");
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set(leads.filter((l) => preselected(kind, l)).map((l) => l.id)),
  );
  const [sent, setSent] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<"message" | "numbers" | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getGroupTemplates(kind)
      .then((list) => !cancelled && setTemplates(list))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, kind]);

  const template = { subject, body };
  const recipients = leads.filter((l) => selected.has(l.id));
  const textFor = (name: string) => fillGroupMessage(kind, template, values, name);
  const preview = textFor(recipients[0]?.name ?? leads[0]?.name ?? "Rahul");
  const broadcastText = useMemo(
    () => fillGroupMessage(kind, { subject, body }, values),
    [kind, subject, body, values],
  );
  const filledSubject = fillGroupSubject(kind, template, values);

  const missing = [
    ...config.fields.filter((f) => f.required && !values[f.key]?.trim()).map((f) => f.label.toLowerCase()),
    recipients.length === 0 ? "at least one person" : null,
  ].filter(Boolean);

  const setValue = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }));

  const pickTemplate = (id: string) => {
    setTemplateId(id);
    const chosen = id === STANDARD ? config.template : templates.find((t) => t.id === id);
    if (chosen) {
      setSubject(chosen.subject);
      setBody(chosen.body);
    }
    setSaveName(id === STANDARD ? "" : (templates.find((t) => t.id === id)?.name ?? ""));
  };

  const save = () =>
    startTransition(async () => {
      const result = await saveGroupTemplate({ kind, name: saveName, subject, body });
      if (result.success && result.templates) {
        setTemplates(result.templates);
        if (result.id) setTemplateId(result.id);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });

  const remove = () =>
    startTransition(async () => {
      const result = await deleteGroupTemplate(kind, templateId);
      if (result.success && result.templates) {
        setTemplates(result.templates);
        pickTemplate(STANDARD);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });

  const markSent = (lead: MessageLead, text: string) => {
    if (sent.has(lead.id)) return;
    setSent((current) => new Set(current).add(lead.id));
    recordGroupMessage({ kind, leadId: lead.id, subject: filledSubject, text }).then((result) => {
      if (!result.success) toast.error(`${lead.name}: ${result.message}`);
    });
  };

  const copy = async (what: "message" | "numbers") => {
    const text =
      what === "message"
        ? broadcastText
        : recipients
            .filter((l) => l.waNumber)
            .map((l) => `+${l.waNumber}`)
            .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Couldn't copy. Select the text and copy it by hand.");
    }
  };

  const toggle = (id: number) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const usable = leads.filter((l) => l.waNumber);
  const nextUp = recipients.find((l) => l.waNumber && !sent.has(l.id));
  const hasBatchField = config.fields.some((f) => f.fromBatch);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // Picked fresh on every open: a demo recorded since the page loaded
        // changes who an after-demo message is for.
        if (next) setSelected(new Set(leads.filter((l) => preselected(kind, l)).map((l) => l.id)));
        if (!next) {
          setStep("compose");
          setSent(new Set());
        }
      }}
    >
      <DialogTrigger
        render={
          <Button size="sm" variant="outline" className="border-green-300 bg-green-50 text-green-800 hover:bg-green-100" />
        }
      >
        <MessageCircle className="h-4 w-4" />
        {config.button}
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {config.label} · {course}
          </DialogTitle>
          <DialogDescription>
            {step === "compose"
              ? `${config.description} Write it once; everyone gets their own copy, starting with their name.`
              : "Click WhatsApp for each person, press Send in WhatsApp, then come back for the next."}
          </DialogDescription>
        </DialogHeader>

        {step === "compose" ? (
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor={`gm-${kind}-template`}>Template</Label>
                <div className="flex gap-2">
                  <select
                    id={`gm-${kind}-template`}
                    className={SELECT}
                    value={templateId}
                    onChange={(event) => pickTemplate(event.target.value)}
                  >
                    <option value={STANDARD}>Standard {config.label.toLowerCase()}</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  {templateId !== STANDARD && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={remove}
                      disabled={pending}
                      title="Delete this saved template"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              {hasBatchField && batches.length > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor={`gm-${kind}-batch-pick`}>Fill the batch from</Label>
                  <select
                    id={`gm-${kind}-batch-pick`}
                    className={SELECT}
                    defaultValue=""
                    onChange={(event) => {
                      const batch = batches.find((b) => String(b.id) === event.target.value);
                      setValue("batch", batch ? describeBatch(batch) : "");
                    }}
                  >
                    <option value="">No batch / type it below</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {describeBatch(b)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {config.fields.map((field) => (
                  <div
                    key={field.key}
                    className={`space-y-1.5 ${field.type === "date" || field.type === "time" || field.type === "amount" ? "" : "sm:col-span-2"}`}
                  >
                    <Label htmlFor={`gm-${kind}-${field.key}`}>{field.label}</Label>
                    <Input
                      id={`gm-${kind}-${field.key}`}
                      type={field.type === "amount" ? "number" : field.type}
                      inputMode={field.type === "amount" ? "numeric" : undefined}
                      min={field.type === "amount" ? 0 : undefined}
                      placeholder={field.placeholder}
                      value={values[field.key] ?? ""}
                      onChange={(e) => setValue(field.key, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`gm-${kind}-subject`}>Subject (shown in bold as the first line)</Label>
                <Input id={`gm-${kind}-subject`} value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`gm-${kind}-body`}>Message</Label>
                <Textarea id={`gm-${kind}-body`} rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
                <p className="text-xs text-muted-foreground">
                  Fills in by itself: {groupMessagePlaceholders(kind).map((p) => `{${p}}`).join(" ")}. A line with an empty
                  value is left out.
                </p>
              </div>

              <div className="flex gap-2 rounded-lg border border-dashed p-2">
                <Input
                  aria-label="Template name"
                  placeholder="Save as… e.g. Weekend batch"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  className="h-8"
                />
                <Button size="sm" variant="outline" onClick={save} disabled={pending || !saveName.trim()}>
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save template
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <Label>Send to</Label>
                  <button
                    type="button"
                    className="text-xs font-medium text-primary hover:underline"
                    onClick={() =>
                      setSelected(selected.size === usable.length ? new Set() : new Set(usable.map((l) => l.id)))
                    }
                  >
                    {selected.size === usable.length ? "Clear all" : "Select all"}
                  </button>
                </div>
                <ul className="max-h-56 divide-y overflow-y-auto rounded-lg border">
                  {leads.map((lead) => (
                    <li key={lead.id}>
                      <label
                        className={`flex items-center gap-3 px-3 py-2 text-sm ${lead.waNumber ? "cursor-pointer hover:bg-slate-50" : "opacity-50"}`}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-primary"
                          checked={selected.has(lead.id)}
                          disabled={!lead.waNumber}
                          onChange={() => toggle(lead.id)}
                        />
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {lead.name}
                          {lead.demoAttended && (
                            <span className="ml-1.5 text-[11px] font-normal text-emerald-700">· attended demo</span>
                          )}
                        </span>
                        <span
                          className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${leadStatusStyle(lead.state)}`}
                        >
                          {leadStatusLabel(lead.state)}
                        </span>
                        <span className="w-24 text-right text-xs tabular-nums text-muted-foreground">
                          {lead.waNumber ? lead.phone : "No WhatsApp no."}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                {kind === "AFTER_DEMO" && !leads.some((l) => l.demoAttended) && (
                  <p className="mt-1.5 text-xs text-amber-700">
                    No one here has a demo recorded yet. Use Record demo first, or tick people by hand.
                  </p>
                )}
              </div>

              <div>
                <Label>Preview</Label>
                <div className="mt-1.5 whitespace-pre-line rounded-lg bg-[#e7fcd8] p-3 text-sm text-slate-900 shadow-inner">
                  {preview.split(/(\*[^*\n]+\*)/g).map((part, i) =>
                    /^\*[^*]+\*$/.test(part) ? <strong key={i}>{part.slice(1, -1)}</strong> : part,
                  )}
                </div>
              </div>

              <Button className="w-full" disabled={missing.length > 0} onClick={() => setStep("send")}>
                <Send className="h-4 w-4" />
                Next: send to {recipients.length} {recipients.length === 1 ? "person" : "people"}
              </Button>
              {missing.length > 0 && (
                <p className="text-center text-xs text-muted-foreground">Still needed: {missing.join(", ")}.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium">
                  {sent.size} of {recipients.length} opened
                </span>
                <button
                  type="button"
                  onClick={() => setStep("compose")}
                  className="flex items-center gap-1 text-primary hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Edit message
                </button>
              </div>
              <ul className="divide-y rounded-lg border">
                {recipients.map((lead) => {
                  const text = textFor(lead.name);
                  const done = sent.has(lead.id);
                  return (
                    <li
                      key={lead.id}
                      className={`flex items-center gap-3 px-3 py-2.5 text-sm ${nextUp?.id === lead.id ? "bg-green-50" : ""}`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                      ) : (
                        <span className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-300" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{lead.name}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">{lead.phone}</span>
                      </span>
                      {lead.waNumber && (
                        <Button
                          size="sm"
                          variant={done ? "outline" : "default"}
                          nativeButton={false}
                          render={
                            <a
                              href={groupMessageWaLink(lead.waNumber, text)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => markSent(lead, text)}
                            />
                          }
                          className={done ? "" : "bg-[#25D366] text-white hover:bg-[#1ebe5b]"}
                        >
                          <MessageCircle className="h-4 w-4" />
                          {done ? "Open again" : "WhatsApp"}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                Each message is noted in the lead&apos;s follow-up history. Their status is not changed.
              </p>
            </div>

            <div className="rounded-lg border bg-slate-50 p-3">
              <p className="text-sm font-medium">Or use a WhatsApp Business broadcast list</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Copy the message (it says &ldquo;Hi,&rdquo; with no name) and the numbers, then paste them into a broadcast
                list in the app. Only people who have saved your number receive broadcasts, so new enquirers may miss it.
                Messages sent this way are not recorded on the leads.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => copy("message")}>
                  {copied === "message" ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                  {copied === "message" ? "Copied" : "Copy message"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => copy("numbers")}>
                  {copied === "numbers" ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                  {copied === "numbers" ? "Copied" : `Copy ${recipients.filter((l) => l.waNumber).length} numbers`}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
