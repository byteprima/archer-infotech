"use client";

/**
 * "Follow-up Lead Detail": one row per follow-up, oldest first, and a form
 * under it that adds the next row. Rows are never edited, so the table is the
 * full history of the conversation with this lead.
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, ClipboardList, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addLeadFollowUp, type LeadFollowUpRow } from "@/lib/actions/lead-follow-ups";
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  LEGACY_STATUS_MAP,
  defaultLostReason,
  isLeadStatus,
  isLostStatus,
  leadStatusLabel,
  type LeadStatus,
  type LostReason,
} from "@/lib/leads/lifecycle";
import { LostReasonFields } from "@/components/admin/lost-reason-fields";
import { leadStatusStyle } from "@/lib/leads/status-style";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
}

function currentStatus(value: string): LeadStatus {
  if (isLeadStatus(value)) return value;
  return LEGACY_STATUS_MAP[value] ?? "NEW";
}

export function LeadFollowUpSection({
  leadId,
  leadStatus,
  rows,
}: {
  leadId: number;
  leadStatus: string;
  rows: LeadFollowUpRow[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [date, setDate] = useState(today);
  const [discussion, setDiscussion] = useState("");
  const [nextFollowUp, setNextFollowUp] = useState("");
  const [status, setStatus] = useState<LeadStatus>(() => currentStatus(leadStatus));
  const [lostReason, setLostReason] = useState<LostReason | "">(() => defaultLostReason(currentStatus(leadStatus)));
  const [lostNote, setLostNote] = useState("");
  const lost = isLostStatus(status);
  const lastNext = rows.at(-1)?.nextFollowUpAt;
  const nextDue = lastNext ? dateFormat.format(new Date(lastNext)) : null;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await addLeadFollowUp({
        leadId,
        date,
        discussion,
        nextFollowUp,
        status,
        lostReason: lost ? lostReason : "",
        lostNote: lost ? lostNote : "",
      });
      if (result.success) {
        toast.success(result.message);
        setDiscussion("");
        setNextFollowUp("");
        setLostNote("");
        setDate(today());
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <Card id="follow-up" className="scroll-mt-4">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" />
          <CardTitle>Follow-up Lead Detail</CardTitle>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {rows.length} {rows.length === 1 ? "follow-up" : "follow-ups"}
          </span>
        </div>
        {nextDue && (
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarClock className="h-4 w-4" />
            Next follow-up <strong className="font-semibold text-foreground">{nextDue}</strong>
          </span>
        )}
      </CardHeader>
      <CardContent className="space-y-6 pt-2">
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-12 px-3 py-2 font-medium">#</th>
                <th className="w-32 px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Discussion</th>
                <th className="w-36 px-3 py-2 font-medium">Next Follow-up</th>
                <th className="w-36 px-3 py-2 font-medium">Status</th>
                <th className="w-40 px-3 py-2 font-medium">Follow-up By</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center text-muted-foreground">
                    No follow-ups yet. Add the first one below.
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr key={row.id} className="border-t align-top transition-colors odd:bg-background even:bg-muted/20 hover:bg-muted/40">
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{index + 1}</td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                      {dateFormat.format(new Date(row.followUpAt))}
                    </td>
                    <td className="whitespace-pre-wrap px-3 py-2">{row.notes}</td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                      {row.nextFollowUpAt ? dateFormat.format(new Date(row.nextFollowUpAt)) : "—"}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${leadStatusStyle(row.status)}`}
                      >
                        {leadStatusLabel(row.status)}
                      </span>
                    </td>
                    <td className="px-3 py-2">{row.byName || row.byEmail || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="grid gap-4 rounded-lg border border-dashed bg-muted/30 p-4 md:grid-cols-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold md:col-span-3">
            <Plus className="h-4 w-4 text-primary" />
            Add follow-up #{rows.length + 1}
          </p>
          <div className="space-y-2">
            <Label htmlFor="fu-date">Date</Label>
            <Input
              id="fu-date"
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fu-next">Next Follow-up</Label>
            <Input
              id="fu-next"
              type="date"
              value={nextFollowUp}
              min={date}
              onChange={(event) => setNextFollowUp(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fu-status">Status</Label>
            <select
              id="fu-status"
              className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              value={status}
              onChange={(event) => {
                const next = event.target.value as LeadStatus;
                setStatus(next);
                setLostReason(defaultLostReason(next));
              }}
            >
              {LEAD_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {LEAD_STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
          {lost && (
            <LostReasonFields
              idPrefix="fu"
              className="md:col-span-3"
              reason={lostReason}
              note={lostNote}
              onReason={setLostReason}
              onNote={setLostNote}
            />
          )}
          <div className="space-y-2 md:col-span-3">
            <Label htmlFor="fu-discussion">Discussion</Label>
            <Textarea
              id="fu-discussion"
              rows={3}
              required
              value={discussion}
              placeholder="What was discussed on this call or visit"
              onChange={(event) => setDiscussion(event.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <Button type="submit" disabled={pending || !discussion.trim() || (lost && !lostReason)}>
              {pending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Save Follow-up
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
