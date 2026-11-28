"use client";

/**
 * "Quick add from WhatsApp": someone messaged the business WhatsApp. Type
 * their details, or paste the message on the "Paste text" tab and let it be
 * sorted into the fields — free with "Sort it", or with "Smart sort (AI)" for
 * messages the rules can't follow. The lead is found (by phone) or added, and
 * their profile link is ready to send in the same chat.
 */

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardPaste,
  ExternalLink,
  ListChecks,
  Loader2,
  MessageCircle,
  Sparkles,
  UserPlus,
  Wand2,
} from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ProfileLinkShare } from "@/components/admin/profile-link-share";
import {
  quickAddWhatsAppLead,
  smartSortWhatsAppText,
  type QuickAddResult,
} from "@/lib/actions/lead-profile-invites";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import { emptyParsedEnquiry, parseEnquiryText, type ParsedEnquiry } from "@/lib/leads/parse-enquiry-text";
import { MODE_PREFERENCE_LABELS, MODE_PREFERENCE_OPTIONS } from "@/components/forms/mode-preference-field";

const SELECT =
  "h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

function sortedNote(parsed: ParsedEnquiry, how: string): string {
  const missing = [
    !parsed.name && "name",
    !parsed.phone && "WhatsApp number",
    !parsed.courseInterest && "course",
  ].filter(Boolean);
  return missing.length
    ? `${how}. Couldn't find the ${missing.join(" or ")}, so please fill that in.`
    : `${how}. Check the details, then add.`;
}

export function WhatsAppQuickAdd({ smartSortAvailable = false }: { smartSortAvailable?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<ParsedEnquiry>(emptyParsedEnquiry);
  const [tab, setTab] = useState<"details" | "paste">("details");
  const [pasted, setPasted] = useState("");
  const [sorted, setSorted] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [result, setResult] = useState<QuickAddResult | null>(null);
  const [pending, startTransition] = useTransition();
  const [aiPending, startAi] = useTransition();

  const set =
    (key: keyof ParsedEnquiry) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setFields((current) => ({ ...current, [key]: event.target.value }));

  const reset = () => {
    setFields(emptyParsedEnquiry());
    setPasted("");
    setSorted(null);
    setAiError(null);
    setTab("details");
    setResult(null);
  };

  /** Fill the fields from the pasted text, then show them for checking. */
  const showSorted = (parsed: ParsedEnquiry, how: string) => {
    setFields(parsed);
    setSorted(sortedNote(parsed, how));
    setAiError(null);
    setResult(null);
    setTab("details");
  };

  const sortPasted = () => showSorted(parseEnquiryText(pasted), "Sorted");

  const smartSort = () => {
    setAiError(null);
    startAi(async () => {
      const next = await smartSortWhatsAppText(pasted);
      if (next.success) showSorted(next.parsed, "Sorted with AI");
      else setAiError(next.message);
    });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const next = await quickAddWhatsAppLead(fields);
      setResult(next);
      if (next.success) router.refresh();
    });
  };

  const done = result?.success ? result : null;
  const failure = result && !result.success ? result : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger
        render={<Button variant="outline" className="border-green-300 bg-green-50 text-green-800 hover:bg-green-100" />}
      >
        <MessageCircle className="h-4 w-4" />
        Quick add from WhatsApp
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Quick add from WhatsApp</DialogTitle>
          <DialogDescription>
            Someone messaged you on WhatsApp? Add them here and send their profile link in the same chat.
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="space-y-4">
            <p className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
              {done.existed ? (
                <>
                  <strong>{done.leadName}</strong> was already a lead with this number, so no duplicate
                  was made. Empty details on their lead were filled in
                  {done.remarkSaved ? " and the remark was added to their notes." : "."}
                </>
              ) : (
                <>
                  <strong>{done.leadName}</strong> added as a new WhatsApp lead.
                </>
              )}
            </p>
            <ProfileLinkShare url={done.url} message={done.message} waLink={done.waLink} expiresAt={done.expiresAt} />
            <div className="flex justify-between gap-2 border-t pt-3">
              <Button variant="ghost" onClick={reset}>
                <UserPlus className="h-4 w-4" />
                Add another
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href={`/admin/leads/${done.leadId}`} />}>
                Open lead
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <Tabs value={tab} onValueChange={(value) => setTab(value as "details" | "paste")} className="gap-4">
            <TabsList className="w-full">
              <TabsTrigger value="details" className="flex-1">
                <UserPlus className="h-4 w-4" />
                Enter details
              </TabsTrigger>
              <TabsTrigger value="paste" className="flex-1">
                <ClipboardPaste className="h-4 w-4" />
                Paste text
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                {sorted && (
                  <p className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 sm:col-span-2">
                    <ListChecks className="mt-0.5 h-4 w-4 shrink-0" />
                    {sorted}
                  </p>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="qa-name">Name (as shown in WhatsApp)</Label>
                  <Input id="qa-name" value={fields.name} onChange={set("name")} autoFocus={!sorted} />
                  {failure?.errors?.name && <p className="text-sm text-red-600">{failure.errors.name[0]}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qa-phone">WhatsApp number</Label>
                  <Input
                    id="qa-phone"
                    inputMode="tel"
                    placeholder="98765 43210"
                    value={fields.phone}
                    onChange={set("phone")}
                  />
                  {failure?.errors?.phone && <p className="text-sm text-red-600">{failure.errors.phone[0]}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qa-email">Email</Label>
                  <Input id="qa-email" type="email" value={fields.email} onChange={set("email")} />
                  {failure?.errors?.email && <p className="text-sm text-red-600">{failure.errors.email[0]}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qa-course">Course they asked about</Label>
                  <Input
                    id="qa-course"
                    placeholder="Java Full Stack Development"
                    value={fields.courseInterest}
                    onChange={set("courseInterest")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qa-city">City / area</Label>
                  <Input id="qa-city" placeholder="Kothrud, Pune" value={fields.city} onChange={set("city")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qa-qualification">Qualification</Label>
                  <Input
                    id="qa-qualification"
                    placeholder="B.E. (Computer)"
                    value={fields.qualification}
                    onChange={set("qualification")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qa-experience">Fresher / Experienced</Label>
                  <select
                    id="qa-experience"
                    className={SELECT}
                    value={fields.experienceLevel}
                    onChange={set("experienceLevel")}
                  >
                    <option value="">Not known</option>
                    {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qa-mode">Online / Offline</Label>
                  <select id="qa-mode" className={SELECT} value={fields.modePreference} onChange={set("modePreference")}>
                    <option value="">Not known</option>
                    {MODE_PREFERENCE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {MODE_PREFERENCE_LABELS[option] ?? option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="qa-callback">Call-back time</Label>
                  <Input
                    id="qa-callback"
                    placeholder="After 6 pm, tomorrow morning…"
                    value={fields.callbackTime}
                    onChange={set("callbackTime")}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="qa-remark">Remark</Label>
                  <Textarea
                    id="qa-remark"
                    rows={3}
                    placeholder="Weekend batch, wants fee details…"
                    value={fields.remark}
                    onChange={set("remark")}
                  />
                </div>
                {failure && !failure.errors && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">
                    {failure.message}
                  </p>
                )}
                <Button type="submit" className="w-full sm:col-span-2" disabled={pending}>
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                  Add and make profile link
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="paste" className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="qa-pasted">Paste their message or details</Label>
                <Textarea
                  id="qa-pasted"
                  rows={8}
                  autoFocus
                  placeholder={"hi sir my name is Rahul Patil 98765 43210\nwant java full stack details, weekend batch possible?"}
                  value={pasted}
                  onChange={(event) => setPasted(event.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Name, number, email, course, area, qualification, experience, mode, call-back time and remark are
                  picked out for you to check. Nothing is saved until you press Add.
                </p>
              </div>
              {aiError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{aiError}</p>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                <Button type="button" onClick={sortPasted} disabled={!pasted.trim() || aiPending}>
                  <Wand2 className="h-4 w-4" />
                  Sort it (free)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-violet-300 text-violet-800 hover:bg-violet-50"
                  onClick={smartSort}
                  disabled={!pasted.trim() || aiPending || !smartSortAvailable}
                  title={smartSortAvailable ? undefined : "Needs ANTHROPIC_API_KEY on the server"}
                >
                  {aiPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Smart sort (AI)
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {smartSortAvailable
                  ? "Smart sort reads Marathi, Hindi and jumbled messages. It sends the pasted text to the AI service; the phone number is always taken by the free sorter."
                  : "Smart sort is off until an ANTHROPIC_API_KEY is added on the server. Sort it works without it."}
              </p>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}
