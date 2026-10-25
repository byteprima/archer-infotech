"use client";

/**
 * View and Change status for one row of the Admitted and interested list.
 * A status outside Admitted / Interested / Required Demo takes the lead off
 * the list once the page refreshes.
 */

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { changeLeadStatus } from "@/lib/actions/lead-follow-ups";
import { LEAD_STATUSES, LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/leads/lifecycle";

export function LeadRowActions({ leadId, leadName, status }: { leadId: number; leadName: string; status: LeadStatus }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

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
          startTransition(async () => {
            const result = await changeLeadStatus({ leadId, status: next });
            if (result.success) {
              toast.success(result.message);
              router.refresh();
            } else {
              toast.error(result.message);
            }
          });
        }}
      >
        {LEAD_STATUSES.map((value) => (
          <option key={value} value={value}>
            {LEAD_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
      {pending && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-muted-foreground" />}
    </div>
  );
}
