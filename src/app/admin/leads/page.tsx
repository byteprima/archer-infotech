import Link from "next/link";
import { ChevronLeft, Copy, Download, Plus, Search } from "lucide-react";
import { and, desc, eq, isNull, like, or } from "drizzle-orm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/admin";
import { db } from "@/db";
import { leads as leadsTable } from "@/db/schema";
import {
  LEAD_PRIORITIES,
  LEAD_PRIORITY_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
} from "@/lib/leads/lifecycle";
import { getCurrentRole, getCurrentUser } from "@/lib/auth";
import { canViewAllLeads } from "@/lib/leads/roles";
import { getAssignableStaff } from "@/lib/actions/lead-assignment";
import {
  LEAD_SOURCE_TABS,
  DEFAULT_LEAD_SOURCE_TAB,
  buildSourceCondition,
} from "@/lib/leads/source-filter";
import { countDuplicateGroups } from "@/lib/actions/lead-duplicates";
import { effectiveCourseGroup, isCourseGroup } from "@/lib/leads/course-group";
import { LeadsSheet, type SheetLead } from "@/components/admin/leads-sheet";

/** "Every type" in the lead-type filter — no source condition at all. */
const ALL_SOURCES = "all";

interface AdminLeadsPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    source?: string;
    priority?: string;
    owner?: string;
    sheet?: string;
  }>;
}

export default async function AdminLeadsPage({ searchParams }: AdminLeadsPageProps) {
  await requireAdminPage("/admin/leads");

  const params = await searchParams;
  const duplicateGroups = await countDuplicateGroups();
  const query = params.q?.trim() || "";
  const status = params.status?.trim() || "";
  // Course enquiries by default, as before: syllabus downloads and newsletter
  // signups are leads, but not the ones the counselling sheet is about.
  const source = params.source?.trim() || DEFAULT_LEAD_SOURCE_TAB;
  const priorityFilter = params.priority?.trim() || "";
  // "unassigned" is a value, not the absence of one — filtering for leads
  // nobody owns is the question a manager actually asks.
  const ownerFilter = params.owner?.trim() || "";

  const conditions = [];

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
    conditions.push(eq(leadsTable.status, status));
  }

  if (source !== ALL_SOURCES) {
    const sourceCondition = buildSourceCondition(source);
    if (sourceCondition) conditions.push(sourceCondition);
  }

  if (priorityFilter) {
    conditions.push(eq(leadsTable.priority, priorityFilter));
  }

  if (ownerFilter === "unassigned") {
    conditions.push(isNull(leadsTable.assignedToUserId));
  } else if (ownerFilter) {
    conditions.push(eq(leadsTable.assignedToUserId, ownerFilter));
  }

  /**
   * A counsellor sees only their own leads.
   *
   * Applied here rather than trusted to the UI: this is the one place the
   * list query is built, so there is no route that returns another
   * counsellor's leads by passing a different query string.
   */
  const staff = await getAssignableStaff();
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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(leadsTable.createdAt));

  const staffNames = new Map(staff.map((member) => [member.id, member.name]));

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
    priority: lead.priority,
    // The real owner when there is one; the hand-typed legacy name otherwise.
    assignedTo:
      (lead.assignedToUserId && staffNames.get(lead.assignedToUserId)) || lead.assignedTo,
    followUpDate: lead.followUpDate?.toISOString() ?? null,
    source: lead.source,
    enquiryDate: lead.createdAt.toISOString(),
    remark: lead.notes,
  }));

  const exportQuery = new URLSearchParams({
    ...(query ? { q: query } : {}),
    ...(status ? { status } : {}),
    ...(source ? { source } : {}),
  }).toString();
  const exportHref = exportQuery ? `/admin/leads/export?${exportQuery}` : "/admin/leads/export";

  const hasFilters =
    !!query || !!status || !!priorityFilter || !!ownerFilter || source !== DEFAULT_LEAD_SOURCE_TAB;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-background border-b">
        <div className="mx-auto max-w-[1800px] px-4 py-4">
          <div className="flex items-center gap-4 mb-2">
            <Link
              href="/admin"
              className="flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Dashboard
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold">Leads &amp; Enquiries</h1>
              <p className="text-sm text-muted-foreground">
                {rows.length} {rows.length === 1 ? "lead" : "leads"}, arranged by course group
              </p>
            </div>
            <div className="flex items-center gap-2">
              {duplicateGroups > 0 && (
                <Link href="/admin/leads/duplicates">
                  <Button variant="outline" size="sm">
                    <Copy className="mr-2 h-4 w-4" />
                    {duplicateGroups} possible duplicate
                    {duplicateGroups === 1 ? "" : "s"}
                  </Button>
                </Link>
              )}
              <a href={exportHref}>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </a>
              <Link href="/admin/leads/new">
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lead
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1800px] px-4 py-6">
        {/* Server-side filters: shareable as a link, and scoped per counsellor. */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form className="flex flex-wrap gap-3">
              {params.sheet && <input type="hidden" name="sheet" value={params.sheet} />}
              <div className="flex-1 min-w-[220px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    name="q"
                    type="text"
                    defaultValue={query}
                    placeholder="Search name, phone, email, course, remark…"
                    className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <select
                name="source"
                defaultValue={source}
                className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                aria-label="Lead type"
              >
                {LEAD_SOURCE_TABS.map((tab) => (
                  <option key={tab.key} value={tab.key}>
                    {tab.label}
                  </option>
                ))}
                <option value={ALL_SOURCES}>Every lead type</option>
              </select>
              <select
                name="status"
                defaultValue={status}
                className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Status</option>
                {LEAD_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {LEAD_STATUS_LABELS[value]}
                  </option>
                ))}
              </select>
              <select
                name="priority"
                defaultValue={priorityFilter}
                className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Priority</option>
                {LEAD_PRIORITIES.map((value) => (
                  <option key={value} value={value}>
                    {LEAD_PRIORITY_LABELS[value]}
                  </option>
                ))}
              </select>
              {/* Only offered to roles that can see other people's leads —
                  a counsellor's list is already scoped to their own. */}
              {canViewAllLeads(viewerRole) && (
                <select
                  name="owner"
                  defaultValue={ownerFilter}
                  className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">All counsellors</option>
                  <option value="unassigned">Unassigned</option>
                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              )}
              <Button type="submit" variant="outline">
                Apply
              </Button>
              {hasFilters && (
                <Link href="/admin/leads">
                  <Button type="button" variant="ghost">
                    Clear
                  </Button>
                </Link>
              )}
            </form>
          </CardContent>
        </Card>

        {rows.length === 0 ? (
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <p className="text-muted-foreground">No leads found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Leads will appear here when visitors submit the contact form
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <LeadsSheet leads={sheetLeads} initialSheet={params.sheet} />
        )}
      </main>
    </div>
  );
}
