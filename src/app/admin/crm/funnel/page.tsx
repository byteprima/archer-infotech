import Link from "next/link";
import { ChevronLeft, Filter } from "lucide-react";
import { requireAdminPage } from "@/lib/admin";
import { getFunnelReport, type FunnelCounts, type FunnelRow } from "@/lib/reports/funnel";

export const metadata = { title: "Lead funnel" };

const PERIODS = [
  { key: "this-month", label: "This month" },
  { key: "last-month", label: "Last month" },
  { key: "30d", label: "Last 30 days" },
  { key: "90d", label: "Last 90 days" },
  { key: "this-year", label: "This year" },
  { key: "all", label: "All time" },
] as const;

type PeriodKey = (typeof PERIODS)[number]["key"];

const IST_OFFSET_MS = 330 * 60 * 1000;

/** Midnight IST on the given IST calendar day, as a real instant. */
function istMidnight(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day) - IST_OFFSET_MS);
}

function periodRange(key: PeriodKey): { from: Date | null; to: Date | null } {
  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  const y = nowIst.getUTCFullYear();
  const m = nowIst.getUTCMonth();
  const d = nowIst.getUTCDate();
  switch (key) {
    case "this-month":
      return { from: istMidnight(y, m, 1), to: null };
    case "last-month":
      return { from: istMidnight(y, m - 1, 1), to: istMidnight(y, m, 1) };
    case "30d":
      return { from: istMidnight(y, m, d - 29), to: null };
    case "90d":
      return { from: istMidnight(y, m, d - 89), to: null };
    case "this-year":
      return { from: istMidnight(y, 0, 1), to: null };
    default:
      return { from: null, to: null };
  }
}

function pct(part: number, whole: number): string {
  if (!whole) return "—";
  const value = (part / whole) * 100;
  return `${value < 10 && value > 0 ? value.toFixed(1) : Math.round(value)}%`;
}

function FunnelBars({ counts }: { counts: FunnelCounts }) {
  const stages = [
    { label: "Enquiries", value: counts.enquiries, hint: "Every lead that arrived in the period" },
    { label: "Contacted", value: counts.contacted, hint: "A counsellor recorded a follow-up, or the status moved off New" },
    { label: "Interested", value: counts.interested, hint: "Ever Interested, Required Demo or Admitted, or attended a demo" },
    { label: "Admitted", value: counts.admitted, hint: "Admitted, or paid a fee" },
  ];
  const max = Math.max(counts.enquiries, 1);
  return (
    <ol className="space-y-3" aria-label="Lead funnel">
      {stages.map((stage, index) => {
        const previous = index > 0 ? stages[index - 1].value : null;
        return (
          <li key={stage.label} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 sm:grid-cols-[8rem_1fr_9rem]">
            <span className="text-sm font-medium">{stage.label}</span>
            <div
              className="group relative h-9 rounded-md bg-muted/60"
              title={`${stage.label}: ${stage.value} (${pct(stage.value, counts.enquiries)} of enquiries). ${stage.hint}.`}
            >
              <div
                className="h-full rounded-md bg-primary transition-[filter] group-hover:brightness-110"
                style={{ width: `${Math.max((stage.value / max) * 100, stage.value ? 1.5 : 0)}%` }}
              />
              <span className="absolute inset-y-0 left-2 flex items-center text-sm font-semibold tabular-nums text-foreground mix-blend-normal">
                <span className="rounded bg-background/85 px-1.5">{stage.value}</span>
              </span>
            </div>
            <span className="col-start-2 text-xs text-muted-foreground tabular-nums sm:col-start-auto">
              {pct(stage.value, counts.enquiries)} of enquiries
              {previous !== null && <> · {pct(stage.value, previous)} of previous</>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Breakdown({ title, rows }: { title: string; rows: FunnelRow[] }) {
  return (
    <section className="rounded-xl border bg-background">
      <h2 className="border-b px-4 py-3 font-semibold">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">{title.replace("By ", "")}</th>
              <th className="px-3 py-2 text-right font-medium">Enquiries</th>
              <th className="px-3 py-2 text-right font-medium">Contacted</th>
              <th className="px-3 py-2 text-right font-medium">Interested</th>
              <th className="px-3 py-2 text-right font-medium">Demos</th>
              <th className="px-3 py-2 text-right font-medium">Admitted</th>
              <th className="px-3 py-2 text-right font-medium">Lost</th>
              <th className="px-3 py-2 text-right font-medium">Conversion</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">
                  No enquiries in this period.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.label} className="border-t hover:bg-muted/30">
                  <td className="px-3 py-2">{row.label}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.enquiries}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.contacted}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.interested}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.demos}</td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">{row.admitted}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{row.lost}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{pct(row.admitted, row.enquiries)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function FunnelPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  await requireAdminPage("/admin/crm/funnel");
  const { period: raw } = await searchParams;
  const period: PeriodKey = PERIODS.some((p) => p.key === raw) ? (raw as PeriodKey) : "this-month";
  const report = await getFunnelReport(periodRange(period));
  const { total } = report;
  const open = total.enquiries - total.admitted - total.lost;
  const lostMax = Math.max(...report.lostReasons.map((r) => r.count), 1);

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Link href="/admin/crm" className="mb-2 flex items-center text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to CRM
          </Link>
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <Filter className="h-5 w-5 text-primary" />
            Lead funnel
          </h1>
          <p className="text-sm text-muted-foreground">
            Enquiries that arrived in the period, and how far each one has got. Newsletter sign-ups are not counted.
          </p>
          <nav className="mt-3 flex flex-wrap gap-1.5" aria-label="Period">
            {PERIODS.map((p) => (
              <Link
                key={p.key}
                href={`/admin/crm/funnel?period=${p.key}`}
                aria-current={p.key === period ? "page" : undefined}
                className={`rounded-full border px-3 py-1 text-sm ${
                  p.key === period
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {p.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="container mx-auto space-y-6 px-4 py-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Enquiries", value: String(total.enquiries) },
            { label: "Admitted", value: String(total.admitted), sub: `${pct(total.admitted, total.enquiries)} conversion` },
            { label: "Still open", value: String(Math.max(open, 0)), sub: "Not admitted, not lost" },
            { label: "Lost", value: String(total.lost), sub: `${pct(total.lost, total.enquiries)} of enquiries` },
          ].map((tile) => (
            <div key={tile.label} className="rounded-xl border bg-background p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{tile.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{tile.value}</p>
              {tile.sub && <p className="text-xs text-muted-foreground">{tile.sub}</p>}
            </div>
          ))}
        </div>

        <section className="rounded-xl border bg-background p-4">
          <h2 className="mb-1 font-semibold">Funnel</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            Each lead counts once, at the furthest stage it reached. {total.demos} attended a demo.
          </p>
          <FunnelBars counts={total} />
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <Breakdown title="By source" rows={report.bySource} />
          <section className="rounded-xl border bg-background">
            <h2 className="border-b px-4 py-3 font-semibold">Why leads were lost</h2>
            {report.lostReasons.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">No lost leads in this period.</p>
            ) : (
              <ul className="space-y-2.5 p-4">
                {report.lostReasons.map((reason) => (
                  <li key={reason.label} title={`${reason.label}: ${reason.count}`}>
                    <div className="mb-1 flex justify-between gap-2 text-sm">
                      <span>{reason.label}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {reason.count} · {pct(reason.count, total.lost)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/70">
                      <div
                        className="h-full rounded-full bg-red-600/80"
                        style={{ width: `${(reason.count / lostMax) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <Breakdown title="By course group" rows={report.byCourseGroup} />
      </main>
    </div>
  );
}
