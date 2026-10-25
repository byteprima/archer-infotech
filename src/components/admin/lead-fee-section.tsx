"use client";

/**
 * "Fees discussion and installments" on the lead page: the course and mode,
 * the standard fee from Course fees, the discount offered, the instalments
 * proposed and a note. When the student is in a batch, the discussion can be
 * applied there, where payments and receipts happen.
 */

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock, IndianRupee, Loader2, Plus, Save, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatPaise, paiseToRupeeInput, parseRupeesToPaise } from "@/lib/admissions/money";
import { paidInstallmentCount, splitInstallments, splitRemaining } from "@/lib/fees/plan";
import { saveLeadFeeDiscussion, type LeadFeeContext } from "@/lib/actions/lead-fees";

const SELECT =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const shortDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T00:00:00+05:30` : iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

export function LeadFeeSection({
  leadId,
  context,
  canEditCourseFees,
}: {
  leadId: number;
  context: LeadFeeContext;
  canEditCourseFees: boolean;
}) {
  const router = useRouter();
  const d = context.discussion;
  type Enrolment = LeadFeeContext["enrolments"][number];

  /**
   * In a batch, the batch's own fee and instalments are what this section
   * shows and saves — the same record as Fees & receipts on the batch page.
   * Before a batch, it is the discussion.
   */
  const startFor = (e: Enrolment | undefined) => {
    const decided = e && e.finalFee !== null;
    const plan = decided ? e.installments : (d?.installments ?? []);
    return {
      courseSlug: e?.courseSlug ?? context.defaultCourseSlug,
      mode: (e?.feeMode ?? (context.defaultMode === "online" ? "online" : "offline")) as "online" | "offline",
      discount: decided ? e.discount : (d?.discount ?? 0),
      note: decided ? (e.feeNote ?? "") : (d?.note ?? ""),
      rows: plan.map((r) => ({ dueDate: r.dueDate, amount: paiseToRupeeInput(r.amount) })),
      // New instalments start where the unpaid ones do.
      firstDue: plan[decided ? paidInstallmentCount(plan, e.paid) : 0]?.dueDate ?? today(),
      count: String(Math.max(1, plan.length - (decided ? paidInstallmentCount(plan, e.paid) : 0)) || 3),
    };
  };
  const firstOpen =
    context.enrolments.find((e) => e.status !== "completed" && e.status !== "cancelled") ?? context.enrolments[0];
  const initial = startFor(firstOpen);

  const [targetId, setTargetId] = useState<number | null>(firstOpen?.batchStudentId ?? null);
  const [courseSlug, setCourseSlug] = useState(initial.courseSlug);
  const [mode, setMode] = useState<"online" | "offline">(initial.mode);
  const [discount, setDiscount] = useState(initial.discount ? paiseToRupeeInput(initial.discount) : "");
  const [note, setNote] = useState(initial.note);
  const [rows, setRows] = useState<{ dueDate: string; amount: string }[]>(initial.rows);
  const [count, setCount] = useState(initial.count);
  const [firstDue, setFirstDue] = useState(initial.firstDue);
  const [every, setEvery] = useState("1");
  const [pending, startTransition] = useTransition();

  const target = context.enrolments.find((e) => e.batchStudentId === targetId);
  const pickTarget = (id: number) => {
    const next = context.enrolments.find((e) => e.batchStudentId === id);
    const start = startFor(next);
    setTargetId(id);
    setCourseSlug(start.courseSlug);
    setMode(start.mode);
    setDiscount(start.discount ? paiseToRupeeInput(start.discount) : "");
    setNote(start.note);
    setRows(start.rows);
    setCount(start.count);
    setFirstDue(start.firstDue);
  };

  const option = context.courseOptions.find((c) => c.slug === courseSlug);
  // A fee decided in the batch is the standard fee; otherwise Course fees.
  const standard =
    target?.courseFee ?? (option ? (mode === "online" ? option.onlineFee : option.offlineFee) : null);
  const discountP = discount.trim() ? parseRupeesToPaise(discount) : 0;
  const finalFee = standard !== null && discountP !== null ? standard - discountP : null;
  const planTotal = rows.reduce((sum, r) => sum + (parseRupeesToPaise(r.amount) ?? 0), 0);
  const planOk = rows.length === 0 || planTotal === finalFee;
  // Once the batch fee is fully paid, the fee and instalments are locked.
  const paidOff = target && target.finalFee !== null && target.finalFee > 0 && target.paid >= target.finalFee ? target : null;

  // Instalments already paid in the batch: shown, but locked.
  const lockedCount = target ? paidInstallmentCount(target.installments, target.paid) : 0;
  const lockedRows = target ? [...target.installments].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, lockedCount) : [];
  const lockedTotal = lockedRows.reduce((sum, r) => sum + r.amount, 0);

  const split = () => {
    if (finalFee === null || finalFee <= 0) return;
    const next = lockedCount
      ? splitRemaining(finalFee, lockedRows, Number(count) || 1, firstDue, Number(every) || 1)
      : splitInstallments(finalFee, Number(count) || 1, firstDue, Number(every) || 1);
    setRows(next.map((r) => ({ dueDate: r.dueDate, amount: paiseToRupeeInput(r.amount) })));
  };

  const save = () =>
    startTransition(async () => {
      const result = await saveLeadFeeDiscussion({
        leadId,
        batchStudentId: target?.batchStudentId,
        courseSlug,
        mode,
        discount,
        installments: rows,
        note,
      });
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  return (
    <section className="rounded-xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <IndianRupee className="h-5 w-5 text-primary" />
          Fees discussion and installments
        </h2>
        {target ? (
          <span className="text-xs text-muted-foreground">
            Fees for batch <span className="font-medium text-foreground">{target.batchName || target.courseName}</span>: the
            same figures as Fees &amp; receipts on the batch page
          </span>
        ) : (
          d && (
            <span className="text-xs text-muted-foreground">
              Last discussed {shortDate(d.updatedAt)}: {d.courseTitle} ({d.mode}) {formatPaise(d.finalFee)}
              {d.installments.length ? ` in ${d.installments.length} instalments` : ""}
            </span>
          )
        )}
      </div>
      {context.enrolments.length > 1 && (
        <div className="flex items-center gap-2 border-b bg-slate-50/60 px-5 py-2 text-sm">
          <Label htmlFor="lf-target">Fees for</Label>
          <select
            id="lf-target"
            className="h-8 rounded-md border border-input bg-background px-2 text-sm"
            value={targetId ?? ""}
            onChange={(e) => pickTarget(Number(e.target.value))}
          >
            {context.enrolments.map((e) => (
              <option key={e.batchStudentId} value={e.batchStudentId}>
                {e.batchName || e.courseName}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-6 p-5 lg:grid-cols-2">
        {/* Fee */}
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="space-y-1.5">
              <Label htmlFor="lf-course">Course</Label>
              <select
                id="lf-course"
                className={SELECT}
                value={courseSlug}
                disabled={Boolean(target)}
                title={target ? "Set by the batch" : undefined}
                onChange={(e) => setCourseSlug(e.target.value)}
              >
                <option value="">Choose a course</option>
                {context.courseOptions.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                    {c.onlineFee || c.offlineFee ? "" : " (no fee set)"}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Mode</Label>
              <div className="flex h-9 overflow-hidden rounded-lg border">
                {(["offline", "online"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    disabled={Boolean(target)}
                    className={`px-3 text-sm capitalize ${mode === m ? "bg-primary text-primary-foreground" : "bg-background hover:bg-slate-50"}`}
                    aria-pressed={mode === m}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Standard fee</Label>
              <p className="flex h-9 items-center rounded-lg bg-slate-50 px-3 text-sm font-semibold tabular-nums">
                {standard ? formatPaise(standard) : <span className="text-xs font-normal text-amber-700">Not set</span>}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lf-discount">Discount (₹)</Label>
              <Input
                id="lf-discount"
                inputMode="numeric"
                placeholder="0"
                value={discount}
                disabled={Boolean(paidOff)}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Final fee</Label>
              <p className="flex h-9 items-center rounded-lg bg-primary/10 px-3 text-sm font-bold tabular-nums text-primary">
                {finalFee !== null && finalFee >= 0 ? formatPaise(finalFee) : "—"}
              </p>
            </div>
          </div>
          {courseSlug && !standard && (
            <p className="text-xs text-amber-700">
              No {mode} fee is set for this course.{" "}
              {canEditCourseFees ? (
                <Link href="/admin/course-fees" className="font-medium underline">
                  Add it in Course fees
                </Link>
              ) : (
                "Ask an admin to add it in Course fees."
              )}
            </p>
          )}
          {target?.courseFee !== null && target?.courseFee !== undefined ? (
            <p className="text-xs text-muted-foreground">
              Standard fee as decided for this batch ({target.feeMode}). Change it under Fees &amp; receipts on the batch
              page.
            </p>
          ) : option && standard && (
            <p className="text-xs text-muted-foreground">
              From Course fees: online {option.onlineFee ? formatPaise(option.onlineFee) : "not set"} · offline{" "}
              {option.offlineFee ? formatPaise(option.offlineFee) : "not set"}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="lf-note">What was discussed</Label>
            <Textarea
              id="lf-note"
              rows={3}
              placeholder="e.g. Asked for a student discount; will pay first instalment after salary on the 5th."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        {/* Instalments */}
        <fieldset
          disabled={Boolean(paidOff)}
          aria-describedby={paidOff ? "lf-paid-off" : undefined}
          className={`min-w-0 space-y-3 ${paidOff ? "opacity-60" : ""}`}
        >
          <p className="flex items-center gap-2 text-sm font-medium">
            <CalendarClock className="h-4 w-4 text-primary" />
            Instalments
            {paidOff && (
              <span id="lf-paid-off" className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                Fully paid · locked
              </span>
            )}
          </p>
          {!paidOff && lockedCount > 0 && target && (
            <p className="text-xs text-green-800">
              {lockedCount === 1 ? "1 instalment is" : `${lockedCount} instalments are`} already paid (
              {formatPaise(lockedTotal)} of {formatPaise(target.paid)} received), so{" "}
              {lockedCount === 1 ? "it is" : "they are"} locked. Only the remaining{" "}
              {finalFee !== null ? formatPaise(Math.max(0, finalFee - lockedTotal)) : ""} can be re-planned.
            </p>
          )}
          {paidOff && (
            <p className="text-xs text-green-800">
              The fee for {paidOff.batchName || paidOff.courseName} is fully paid ({formatPaise(paidOff.paid)}), so
              the instalments can no longer be changed.
            </p>
          )}
          <div className="flex flex-wrap items-end gap-2 rounded-lg bg-slate-50 p-2">
            <div className="space-y-1">
              <Label htmlFor="lf-count" className="text-xs">{lockedCount ? "How many more" : "How many"}</Label>
              <Input id="lf-count" type="number" min={1} max={24} className="h-8 w-20" value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lf-first" className="text-xs">First due</Label>
              <Input id="lf-first" type="date" className="h-8" value={firstDue} onChange={(e) => setFirstDue(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lf-every" className="text-xs">Every (months)</Label>
              <Input id="lf-every" type="number" min={1} max={12} className="h-8 w-20" value={every} onChange={(e) => setEvery(e.target.value)} />
            </div>
            <Button size="sm" variant="outline" onClick={split} disabled={finalFee === null || finalFee <= 0}>
              {lockedCount ? "Split the rest evenly" : "Split evenly"}
            </Button>
          </div>

          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No instalments: one full payment. Split to plan instalments.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map((row, i) => {
                const locked = i < lockedCount;
                return (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-6 text-right text-xs tabular-nums text-muted-foreground">{i + 1}.</span>
                    <Input
                      type="date"
                      aria-label={`Instalment ${i + 1} due date`}
                      className="h-8 w-40"
                      value={row.dueDate}
                      disabled={locked}
                      onChange={(e) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, dueDate: e.target.value } : r)))}
                    />
                    <Input
                      aria-label={`Instalment ${i + 1} amount`}
                      inputMode="numeric"
                      className="h-8 w-32"
                      value={row.amount}
                      disabled={locked}
                      onChange={(e) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, amount: e.target.value } : r)))}
                    />
                    {locked ? (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Paid ✓</span>
                    ) : (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-slate-400 hover:text-red-600"
                        aria-label={`Remove instalment ${i + 1}`}
                        onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button size="sm" variant="ghost" onClick={() => setRows((rs) => [...rs, { dueDate: rs.at(-1)?.dueDate ?? today(), amount: "" }])}>
              <Plus className="h-4 w-4" />
              Add instalment
            </Button>
            {rows.length > 0 && finalFee !== null && (
              <span className={`text-xs tabular-nums ${planOk ? "text-green-700" : "text-amber-700"}`}>
                Total {formatPaise(planTotal)} of {formatPaise(finalFee)}
                {planOk ? " ✓" : ""}
              </span>
            )}
          </div>
        </fieldset>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
        <p className="text-xs text-muted-foreground">
          {target
            ? "Saving updates the batch's Fees & receipts too, and adds a line to the follow-up history."
            : "Saving adds the discussion to the follow-up history. When the student joins a batch for this course, it becomes their batch fee."}
        </p>
        <Button onClick={save} disabled={pending || !courseSlug || !standard || finalFee === null || finalFee < 0 || !planOk}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {target ? "Save fee for this batch" : "Save fee discussion"}
        </Button>
      </div>

      {context.enrolments.length > 0 && (
        <div className="space-y-2 border-t bg-slate-50/60 px-5 py-3">
          {context.enrolments.map((e) => {
            const label = e.batchName || e.courseName;
            return (
              <div key={e.batchStudentId} className="flex flex-wrap items-center gap-3 text-sm">
                <Wallet className="h-4 w-4 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{label}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · fee {e.finalFee === null ? "not decided" : formatPaise(e.finalFee)}
                    {e.finalFee !== null ? ` · paid ${formatPaise(e.paid)} · balance ${formatPaise(Math.max(0, e.finalFee - e.paid))}` : ""}
                  </span>
                </span>
                <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/admin/crm/batches/${e.batchId}`} />}>
                  Payments &amp; receipts
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
