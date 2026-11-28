"use client";

/**
 * "Why was this lead lost?" — shown wherever a lead can be moved to Not
 * Interested, No Response or Closed. The reason feeds the funnel report.
 */

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LOST_REASONS, LOST_REASON_LABELS, type LostReason } from "@/lib/leads/lifecycle";

export function LostReasonFields({
  idPrefix,
  reason,
  note,
  onReason,
  onNote,
  className = "",
}: {
  idPrefix: string;
  reason: LostReason | "";
  note: string;
  onReason: (reason: LostReason | "") => void;
  onNote: (note: string) => void;
  className?: string;
}) {
  return (
    <div className={`grid gap-3 rounded-lg border border-red-200 bg-red-50/60 p-3 sm:grid-cols-2 ${className}`}>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-lost-reason`}>Why was it lost?</Label>
        <select
          id={`${idPrefix}-lost-reason`}
          required
          className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
          value={reason}
          onChange={(event) => onReason(event.target.value as LostReason | "")}
        >
          <option value="">Pick a reason…</option>
          {LOST_REASONS.map((value) => (
            <option key={value} value={value}>
              {LOST_REASON_LABELS[value]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-lost-note`}>Detail (optional)</Label>
        <Input
          id={`${idPrefix}-lost-note`}
          value={note}
          placeholder={reason === "JOINED_ELSEWHERE" ? "Which institute?" : "Anything worth remembering"}
          onChange={(event) => onNote(event.target.value)}
        />
      </div>
    </div>
  );
}
