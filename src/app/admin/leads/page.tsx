import Link from "next/link";
import { ChevronLeft, Download, Inbox, Plus, Search, X } from "lucide-react";
import { and, count, desc, eq, isNull, like, or } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/admin";
import { db } from "@/db";
import { leads as leadsTable } from "@/db/schema";
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  LEGACY_STATUS_MAP,
  isLeadStatus,
} from "@/lib/leads/lifecycle";
import { leadStatusStyle, leadStatusTileStyle } from "@/lib/leads/status-style";
import { getCurrentRole, getCurrentUser } from "@/lib/auth";
import { canViewAllLeads } from "@/lib/leads/roles";
import {
  LEAD_SOURCE_TABS,
  DEFAULT_LEAD_SOURCE_TAB,
  buildSourceCondition,
} from "@/lib/leads/source-filter";
import { effectiveCourseGroup, isCourseGroup } from "@/lib/leads/course-group";
import { LeadsSheet, type SheetLead } from "@/components/admin/leads-sheet";
import { WhatsAppQuickAdd } from "@/components/admin/whatsapp-quick-add";
import { isSmartSortConfigured } from "@/lib/leads/ai-parse-enquiry";

/** "Every type" in the lead-type filter — no source condition at all. */
const ALL_SOURCES = "all";

interface AdminLeadsPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    source?: string;
    sheet?: string;
  }>;
}

export default async function AdminLeadsPage({ searchParams }: AdminLeadsPageProps) {
  await requireAdminPage("/admin/leads");

  const params = await searchParams;
  const query = params.q?.trim() || "";
  const status = params.status?.trim() || "";
  // Course enquiries by default, as before: syllabus downloads and newsletter
  // signups are leads, but not the ones the counselling sheet is about.
  const source = params.source?.trim() || DEFAULT_LEAD_SOURCE_TAB;

  const conditions = [];
  let statusCondition: ReturnType<typeof eq> | undefined;

  if (query) {
    const searchTerm = `%${query}%`;
    conditions.push(
      or(
        like(leadsTable.name, searchTerm),
        like(leadsTable.email, searchTerm),
        like(leadsTable.phone, searchTerm),
        like(leadsTable.courseInterest, searchTerm),
        like(leadsTable.modePreference, searchTerm),
        like(leadsTable.experienceLevel, searchTerm),
        like(leadsTable.notes, searchTerm),
      ),
    );
  }

  if (status) {
    // Kept out of `conditions` so the status tiles can count every status.
    statusCondition = eq(leadsTable.status, status);
  }

  if (source !== ALL_SOURCES) {
    const sourceCondition = buildSourceCondition(source);
    if (sourceCondition) conditions.push(sourceCondition);
  }

  /**
   * A counsellor sees only their own leads.
   *
   * Applied here rather than trusted to the UI: this is the one place the
   * list query is built, so there is no route that returns another
   * counsellor's leads by passing a different query string.
   */
  const viewerRole = await getCurrentRole();
  const viewer = await getCurrentUser();
  if (!canViewAllLeads(viewerRole)) {
    const viewerId =
      viewer && "id" in viewer && typeof viewer.id === "string" ? viewer.id : null;
    conditions.push(
      viewerId
        ? eq(leadsTable.assignedToUserId, viewerId)
        : // No user row (the legacy shared login) — show nothing rather than
          // everything, so a missing identity cannot widen access.
          isNull(leadsTable.id),
    );
  }

  const rows = await db
    .select()
    .from(leadsTable)
    .where(and(...conditions, statusCondition))
    .orderBy(desc(leadsTable.createdAt));


  const sheetLeads: SheetLead[] = rows.map((lead) => ({
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    courseGroup: effectiveCourseGroup(lead),
    courseGroupPinned: isCourseGroup(lead.courseGroup),
    courseInterest: lead.courseInterest,
    mode: lead.modePreference,
    experience: lead.experienceLevel,
    status: lead.status,
    source: lead.source,
    enquiryDate: lead.createdAt.toISOString(),
    remark: lead.notes,
    profileSubmittedAt: lead.profileSubmittedAt?.toISOString() ?? null,
  }));

  const exportQuery = new URLSearchParams({
    ...(query ? { q: query } : {}),
    ...(status ? { status } : {}),
    ...(source ? { source } : {}),
  }).toString();
  const exportHref = exportQuery ? `/admin/leads/export?${exportQuery}` : "/admin/leads/export";

  const hasFilters =
    !!query || !!status || source !== DEFAULT_LEAD_SOURCE_TAB;

  /**
   * Counts per status for the tiles, under every filter except status itself,
   * so picking one tile still shows what the others hold.
   */
  const statusRows = await db
    .select({ status: leadsTable.status, n: count() })
    .from(leadsTable)
    .where(and(...conditions))
    .groupBy(leadsTable.status);
  const statusCounts = new Map<string, number>();
  let allStatusesCount = 0;
  for (const { status: raw, n } of statusRows) {
    const key = isLeadStatus(raw) ? raw : (LEGACY_STATUS_MAP[raw] ?? raw);
    statusCounts.set(key, (statusCounts.get(key) ?? 0) + n);
    allStatusesCount += n;
  }
  const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const todayCount = rows.filter(
    (lead) =>
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(lead.createdAt) === todayKey,
  ).length;

  /** The list URL with the status filter swapped, keeping search and lead type. */
  const statusHref = (next: string) => {
    const search = new URLSearchParams({
      ...(query ? { q: query } : {}),
      ...(next ? { status: next } : {}),
      ...(params.source ? { source: params.source } : {}),
      ...(params.sheet ? { sheet: params.sheet } : {}),
    }).toString();
    return search ? `/admin/leads?${search}` : "/admin/leads";
  };

  const fieldClass =
    "h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm shadow-xs transition-colors hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-200 bg-gradient-to-b from-primary/[0.06] via-background to-background">
        <div className="mx-auto max-w-[1800px] px-4 pt-4 pb-5">
          {/* Leads live under the CRM hub, so that is where "back" goes. */}
          <Link
            href="/admin/crm"
            className="inline-flex items-center text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="mr-0.5 h-3.5 w-3.5" />
            Back to CRM
          </Link>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Leads &amp; Enquiries</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {rows.length} {rows.length === 1 ? "lead" : "leads"} in this view
                {todayCount > 0 && (
                  <>
                    {" "}· <span className="font-medium text-foreground">{todayCount} new today</span>
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <WhatsAppQuickAdd smartSortAvailable={isSmartSortConfigured()} />
              <a href={exportHref}>
                <Button variant="outline">
                  <Download className="h-4 w-4" />
                  Export CSV
                </Button>
              </a>
              <Link href="/admin/leads/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  Add lead
                </Button>
              </Link>
            </div>
          </div>

          {/* Status strip: a count per stage, each one a shortcut to that filter. */}
          <nav aria-label="Filter by status" className="mt-4 flex gap-2 overflow-x-auto pb-1">
            <Link
              href={statusHref("")}
              className={`flex min-w-[7.5rem] flex-1 flex-col rounded-lg border px-3 py-2 transition-colors ${
                !status
                  ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "border-slate-200 bg-white text-primary opacity-60 hover:opacity-100"
              }`}
            >
              <span className={`text-xs font-medium ${!status ? "text-primary-foreground/80" : "text-slate-600"}`}>
                All statuses
              </span>
              <span className="text-lg font-semibold tabular-nums">
                {allStatusesCount}
              </span>
            </Link>
            {LEAD_STATUSES.map((value) => {
              const active = status === value;
              const tileCount = statusCounts.get(value) ?? 0;
              const tone = leadStatusTileStyle(value);
              return (
                <Link
                  key={value}
                  href={statusHref(active ? "" : value)}
                  className={`flex min-w-[7.5rem] flex-1 flex-col rounded-lg border px-3 py-2 transition-all ${tone.tile} ${
                    active ? tone.active : ""
                  } ${!active && status ? "opacity-50 hover:opacity-100" : ""}`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <span
                      aria-hidden
                      className={`h-2 w-2 rounded-full ring-1 ring-inset ${leadStatusStyle(value)}`}
                    />
                    {LEAD_STATUS_LABELS[value]}
                  </span>
                  <span className={`text-lg font-semibold tabular-nums ${tone.value}`}>
                    {tileCount}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1800px] space-y-4 px-4 py-5">
        {/* Server-side filters: shareable as a link, and scoped per counsellor. */}
        <form className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 border-l-4 border-l-primary/70 bg-white p-2 shadow-sm">
          {params.sheet && <input type="hidden" name="sheet" value={params.sheet} />}
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search name, phone, email, course, remark…"
              className={`${fieldClass} w-full pl-9`}
            />
          </div>
          <select name="source" defaultValue={source} className={fieldClass} aria-label="Lead type">
            {LEAD_SOURCE_TABS.map((tab) => (
              <option key={tab.key} value={tab.key}>
                {tab.label}
              </option>
            ))}
            <option value={ALL_SOURCES}>Every lead type</option>
          </select>
          <select name="status" defaultValue={status} className={fieldClass} aria-label="Status">
            <option value="">All statuses</option>
            {LEAD_STATUSES.map((value) => (
              <option key={value} value={value}>
                {LEAD_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
          <Button type="submit" size="lg" className="h-9 px-4">
            Apply
          </Button>
          {hasFilters && (
            <Link href="/admin/leads">
              <Button type="button" variant="ghost" size="lg" className="h-9 text-muted-foreground">
                <X className="h-4 w-4" />
                Clear
              </Button>
            </Link>
          )}
        </form>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <div className="mb-3 rounded-full bg-muted p-3">
              <Inbox className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="font-medium">No leads found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasFilters
                ? "Nothing matches these filters. Try clearing them."
                : "Leads appear here when visitors submit an enquiry form."}
            </p>
          </div>
        ) : (
          <LeadsSheet leads={sheetLeads} initialSheet={params.sheet} />
        )}
      </main>
    </div>
  );
}
