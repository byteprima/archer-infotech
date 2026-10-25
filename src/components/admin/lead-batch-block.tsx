import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { formatPaise } from "@/lib/admissions/money";
import { BatchPicker } from "@/components/admin/crm-batches-panel";
import type { LeadFeeContext } from "@/lib/actions/lead-fees";

/**
 * "Batch" on the lead page: the batches this student is in, and a picker to
 * put them in another.
 */

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export function LeadBatchBlock({
  leadId,
  leadName,
  enrolments,
  batches,
}: {
  leadId: number;
  leadName: string;
  enrolments: LeadFeeContext["enrolments"];
  batches: { id: number; label: string; full: boolean }[];
}) {
  return (
    <section className="h-full rounded-lg border bg-card p-4">
      <h2 className="mb-3 flex items-center gap-2 font-semibold">
        <CalendarDays className="h-4 w-4 text-primary" />
        Batch
      </h2>
      {enrolments.length === 0 ? (
        <p className="mb-3 text-sm text-muted-foreground">Not in a batch yet.</p>
      ) : (
        <ul className="mb-3 space-y-2">
          {enrolments.map((e) => (
            <li key={e.batchStudentId} className="rounded-lg border border-slate-200 p-3 text-sm">
              <Link href={`/admin/crm/batches/${e.batchId}`} className="font-medium text-primary hover:underline">
                {e.batchName || e.courseName}
              </Link>
              <p className="text-xs text-muted-foreground">
                {e.courseName} · starts {dateFormat.format(new Date(e.startDate))} · {e.timing} · {e.mode} · {e.status}
              </p>
              <p className="mt-1 text-xs">
                Fee {e.finalFee === null ? "not decided" : `${formatPaise(e.finalFee)} · paid ${formatPaise(e.paid)}`}
              </p>
            </li>
          ))}
        </ul>
      )}
      <BatchPicker
        leadId={leadId}
        leadName={leadName}
        batches={batches}
        memberOf={enrolments.map((e) => e.batchId)}
      />
      {batches.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No open batches.{" "}
          <Link href="/admin/crm/batches?add=1" className="text-primary hover:underline">
            Add one
          </Link>
          .
        </p>
      )}
    </section>
  );
}
