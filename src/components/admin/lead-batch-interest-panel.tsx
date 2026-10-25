"use client";

/**
 * Batch interest for one lead.
 *
 * A list rather than a field. Someone can be interested in two batches, and
 * what they chose last time is what the next conversation starts from — a
 * single column would keep only the latest and throw away the part that
 * matters.
 */

import { useTransition } from "react";
import { GraduationCap, Loader2, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { addBatchInterest, removeBatchInterest } from "@/lib/actions/lead-batch-interest";
import { toast } from "sonner";

const SELECT =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm disabled:opacity-60";

function formatDate(value: Date | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export interface BatchOption {
  id: number;
  batchName: string | null;
  courseName: string;
  startDate: Date | null;
  timing: string | null;
  mode: string;
  seatsAvailable: number | null;
}

export interface InterestRow {
  id: number;
  batchId: number;
  batchName: string | null;
  courseName: string;
  startDate: Date | null;
  timing: string | null;
  mode: string;
  status: string;
}

export function LeadBatchInterestPanel({
  leadId,
  batches,
  interests,
}: {
  leadId: number;
  batches: BatchOption[];
  interests: InterestRow[];
}) {
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ success: boolean; message: string }>) {
    startTransition(async () => {
      const result = await action();
      if (result.success) toast.success(result.message);
      else toast.error(result.message);
    });
  }

  return (
    <div className="space-y-6 rounded-xl border p-5">
      <div className="flex items-center gap-2">
        <GraduationCap className="h-4 w-4 text-primary" />
        <h3 className="font-semibold">Batches</h3>
        {pending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
      </div>

      <div className="space-y-2">
        <Label htmlFor="batch-interest">Interested in a batch</Label>
        {batches.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No upcoming batches to offer. Create one under Batches first.
          </p>
        ) : (
          <select
            id="batch-interest"
            className={SELECT}
            disabled={pending}
            defaultValue=""
            onChange={(event) => {
              const batchId = Number(event.target.value);
              event.target.value = "";
              if (batchId) run(() => addBatchInterest({ leadId, batchId }));
            }}
          >
            <option value="">Add a batch…</option>
            {batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.batchName || batch.courseName} — {formatDate(batch.startDate)}
                {batch.seatsAvailable !== null ? ` (${batch.seatsAvailable} seats)` : ""}
              </option>
            ))}
          </select>
        )}

        {interests.length > 0 && (
          <ul className="space-y-2 pt-1">
            {interests.map((interest) => (
              <li
                key={interest.id}
                className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {interest.batchName || interest.courseName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(interest.startDate)}
                    {interest.timing ? ` · ${interest.timing}` : ""} · {interest.mode}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Remove batch interest"
                  disabled={pending}
                  onClick={() => run(() => removeBatchInterest(interest.id, leadId))}
                  className="text-muted-foreground transition-colors hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
