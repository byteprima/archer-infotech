import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronLeft } from "lucide-react";
import { requireAdminPage } from "@/lib/admin";
import { getBatchFees } from "@/lib/actions/batch-fees";
import { getSuggestedCourseFee } from "@/lib/actions/course-fees";
import { formatPaise } from "@/lib/admissions/money";
import { FEE_STATE_LABELS, summariseFees, type FeeState } from "@/lib/fees/plan";
import { leadStatusLabel } from "@/lib/leads/lifecycle";
import { leadStatusStyle } from "@/lib/leads/status-style";
import { StudentFeeDialog } from "@/components/admin/student-fee-dialog";

export const metadata = { title: "Batch" };

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const STATE_TONE: Record<FeeState, string> = {
  NOT_DECIDED: "bg-slate-100 text-slate-700",
  NO_PLAN: "bg-amber-100 text-amber-900",
  PAID: "bg-green-100 text-green-800",
  OVERDUE: "bg-red-100 text-red-800",
  DUE: "bg-blue-100 text-blue-800",
};

export default async function CrmBatchPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage("/admin/crm/batches");
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const data = await getBatchFees(id);
  if (!data) notFound();
  const { batch, students } = data;
  // Pre-fills the fee for a student whose fee is not decided yet.
  const suggestedFee = await getSuggestedCourseFee(batch.courseSlug, batch.mode);

  const rows = students.map((s) => {
    const paid = s.payments.filter((p) => !p.cancelledAt).reduce((sum, p) => sum + p.amount, 0);
    const summary = summariseFees(
      s.finalFee,
      s.installments.map((i) => ({ seq: i.seq, dueDate: new Date(i.dueDate), amount: i.amount })),
      paid,
    );
    return { student: s, summary };
  });

  const decided = rows.reduce((sum, r) => sum + (r.student.finalFee ?? 0), 0);
  const collected = rows.reduce((sum, r) => sum + r.summary.paid, 0);
  const outstanding = rows.reduce((sum, r) => sum + r.summary.balance, 0);
  const overdue = rows.filter((r) => r.summary.state === "OVERDUE").length;
  const filled = batch.totalSeats - batch.seatsAvailable;

  const tiles = [
    { label: "Students", value: `${students.length}`, tone: "border-slate-200 bg-white text-slate-800" },
    { label: "Fees decided", value: formatPaise(decided), tone: "border-slate-200 bg-white text-slate-800" },
    { label: "Collected", value: formatPaise(collected), tone: "border-green-200 bg-green-50 text-green-800" },
    { label: "Outstanding", value: formatPaise(outstanding), tone: "border-amber-200 bg-amber-50 text-amber-900" },
    { label: "Overdue", value: `${overdue}`, tone: overdue ? "border-red-200 bg-red-50 text-red-800" : "border-slate-200 bg-white text-slate-800" },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/admin/crm/batches"
            className="mb-2 flex w-fit items-center text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Batches
          </Link>
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <CalendarDays className="h-5 w-5 text-primary" />
            {batch.batchName || batch.courseName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {batch.courseName} · starts {dateFormat.format(new Date(batch.startDate))} · {batch.timing} · {batch.mode}
            {batch.instructor ? ` · ${batch.instructor}` : ""} · {filled}/{batch.totalSeats} seats · {batch.status}
          </p>
        </div>
      </header>

      <main className="container mx-auto space-y-6 px-4 py-8">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {tiles.map((t) => (
            <div key={t.label} className={`rounded-lg border px-4 py-3 ${t.tone}`}>
              <p className="text-xs font-medium opacity-80">{t.label}</p>
              <p className="text-lg font-semibold tabular-nums">{t.value}</p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-background shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
            <h2 className="font-semibold">Students in this batch</h2>
            <p className="text-xs text-muted-foreground">
              Use Fees &amp; receipts to decide a fee, set instalments, record a payment and print or send its receipt.
            </p>
          </div>
          {rows.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No students yet. Add them from the{" "}
              <Link href="/admin/crm/admitted-interested" className="font-medium text-primary hover:underline">
                Admitted and interested
              </Link>{" "}
              list.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[60rem] text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr className="border-b border-slate-200">
                    <th className="w-10 px-4 py-2 font-medium">#</th>
                    <th className="px-4 py-2 font-medium">Name</th>
                    <th className="px-4 py-2 font-medium">Phone</th>
                    <th className="px-4 py-2 font-medium">Lead status</th>
                    <th className="px-4 py-2 text-right font-medium">Fee</th>
                    <th className="px-4 py-2 text-right font-medium">Paid</th>
                    <th className="px-4 py-2 text-right font-medium">Balance</th>
                    <th className="px-4 py-2 font-medium">Next due</th>
                    <th className="px-4 py-2 font-medium">Fees</th>
                    <th className="px-4 py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ student, summary }, index) => (
                    <tr key={student.batchStudentId} className="border-b border-slate-100 last:border-0 even:bg-slate-50/60 hover:bg-blue-50/50">
                      <td className="px-4 py-2 tabular-nums text-slate-500">{index + 1}</td>
                      <td className="px-4 py-2 font-medium">
                        <Link href={`/admin/leads/${student.leadId}`} className="text-primary hover:underline">
                          {student.name}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 tabular-nums">{student.phone}</td>
                      <td className="px-4 py-2">
                        <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${leadStatusStyle(student.leadStatus)}`}>
                          {leadStatusLabel(student.leadStatus)}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums">{formatPaise(student.finalFee)}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-green-700">{summary.paid ? formatPaise(summary.paid) : "—"}</td>
                      <td className="px-4 py-2 text-right font-medium tabular-nums">{student.finalFee === null ? "—" : formatPaise(summary.balance)}</td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                        {summary.nextDue ? `${formatPaise(summary.nextDue.amount)} · ${dateFormat.format(summary.nextDue.dueDate)}` : "—"}
                      </td>
                      <td className="px-4 py-2">
                        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${STATE_TONE[summary.state]}`}>
                          {FEE_STATE_LABELS[summary.state]}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <StudentFeeDialog student={student} courseName={batch.courseName} suggestedFee={suggestedFee} feeMode={batch.mode} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
