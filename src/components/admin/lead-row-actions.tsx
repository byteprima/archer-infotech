"use client";

/**
 * View and Change status for one row of the Admitted and interested list.
 * A status outside Admitted / Interested / Required Demo takes the lead off
 * the list once the page refreshes. Moving a lead to a lost status first asks
 * why, in a small dialog.
 */

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LostReasonFields } from "@/components/admin/lost-reason-fields";
import { changeLeadStatus } from "@/lib/actions/lead-follow-ups";
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  defaultLostReason,
  isLostStatus,
  type LeadStatus,
  type LostReason,
} from "@/lib/leads/lifecycle";

export function LeadRowActions({ leadId, leadName, status }: { leadId: number; leadName: string; status: LeadStatus }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [asking, setAsking] = useState<LeadStatus | null>(null);
  const [reason, setReason] = useState<LostReason | "">("");
  const [note, setNote] = useState("");

  const save = (next: LeadStatus, lostReason: LostReason | "" = "", lostNote = "") =>
    startTransition(async () => {
      const result = await changeLeadStatus({ leadId, status: next, lostReason, lostNote });
      if (result.success) {
        toast.success(result.message);
        setAsking(null);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  return (
    <div className="flex items-center gap-1.5">
      <Button
        size="sm"
        variant="outline"
        className="h-7 px-2"
        nativeButton={false}
        render={<Link href={`/admin/leads/${leadId}`} />}
      >
        <Eye className="h-3.5 w-3.5" />
        View
      </Button>
      <select
        aria-label={`Change status of ${leadName}`}
        title="Change status"
        className="h-7 min-w-0 flex-1 rounded-md border border-input bg-background px-1.5 text-xs"
        value={status}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value as LeadStatus;
          if (isLostStatus(next)) {
            setReason(defaultLostReason(next));
            setNote("");
            setAsking(next);
          } else {
            save(next);
          }
        }}
      >
        {LEAD_STATUSES.map((value) => (
          <option key={value} value={value}>
            {LEAD_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
      {pending && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-muted-foreground" />}

      <Dialog open={asking !== null} onOpenChange={(open) => !open && setAsking(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Move {leadName} to {asking ? LEAD_STATUS_LABELS[asking] : ""}
            </DialogTitle>
            <DialogDescription>Why was this lead lost? It shows in the funnel report.</DialogDescription>
          </DialogHeader>
          <LostReasonFields idPrefix={`row-${leadId}`} reason={reason} note={note} onReason={setReason} onNote={setNote} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAsking(null)} disabled={pending}>
              Cancel
            </Button>
            <Button onClick={() => asking && save(asking, reason, note)} disabled={pending || !reason}>
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
