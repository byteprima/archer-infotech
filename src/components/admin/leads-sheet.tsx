"use client";

/**
 * The leads list, arranged the way the counselling team arranges it in Excel.
 *
 * Modelled on their "Leads Merged by Course" workbook: a Summary sheet, an
 * "All Leads (grouped)" sheet with a header row per course group, and one
 * sheet per group — same fourteen columns, same order. The existing flat
 * "All Leads" list stays as the first tab, because it is where everyone
 * already starts.
 *
 * Everything here is arrangement, not filtering of what the server returned:
 * sorting, per-column filters (Excel's AutoFilter), hiding and reordering
 * columns all run in the browser over the rows the page already loaded, and
 * the chosen column layout is remembered per browser. Search, status, owner
 * and lead-type filters stay server-side in the form above the sheet, so
 * they are shareable links and respect the counsellor's own-leads scoping.
 */
import { Fragment, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Columns3,
  Filter,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteLeadButton } from "@/components/admin/delete-lead-button";
import { setLeadCourseGroup } from "@/lib/actions/admin-leads";
import {
  COURSE_GROUPS,
  COURSE_GROUP_HINTS,
  type CourseGroup,
} from "@/lib/leads/course-group";
import { leadPriorityLabel, leadStatusLabel } from "@/lib/leads/lifecycle";

export interface SheetLead {
  id: number;
  name: string;
  phone: string;
  email: string;
  courseGroup: CourseGroup;
  /** True when a counsellor (or an import) chose the group explicitly. */
  courseGroupPinned: boolean;
  courseInterest: string | null;
  mode: string | null;
  experience: string | null;
  status: string;
  priority: string | null;
  assignedTo: string | null;
  /** ISO timestamps — Dates do not survive the server/client boundary. */
  followUpDate: string | null;
  source: string | null;
  enquiryDate: string;
  remark: string | null;
}

type ColumnKey =
  | "sr"
  | "name"
  | "phone"
  | "email"
  | "courseGroup"
  | "courseInterest"
  | "mode"
  | "experience"
  | "status"
  | "priority"
  | "assignedTo"
  | "followUpDate"
  | "source"
  | "enquiryDate"
  | "remark"
  | "actions";

interface Column {
  key: ColumnKey;
  label: string;
  /** Pixel width. Taken from the workbook's column widths (chars × ~7.5). */
  width: number;
  /** "values" is Excel's tick-box AutoFilter; "text" is a contains-search. */
  filter: "values" | "text" | "none";
  sortable: boolean;
}

/** The workbook's fourteen columns in its order, plus Priority and Actions. */
const COLUMNS: Column[] = [
  { key: "sr", label: "Sr. No.", width: 64, filter: "none", sortable: false },
  { key: "name", label: "Name", width: 200, filter: "text", sortable: true },
  { key: "phone", label: "Contact Number", width: 130, filter: "text", sortable: true },
  { key: "email", label: "Email", width: 220, filter: "text", sortable: true },
  { key: "courseGroup", label: "Course Group", width: 210, filter: "values", sortable: true },
  { key: "courseInterest", label: "Course Interested In", width: 280, filter: "text", sortable: true },
  { key: "mode", label: "Mode", width: 100, filter: "values", sortable: true },
  { key: "experience", label: "Experience", width: 120, filter: "values", sortable: true },
  { key: "status", label: "Status", width: 150, filter: "values", sortable: true },
  { key: "priority", label: "Priority", width: 100, filter: "values", sortable: true },
  { key: "assignedTo", label: "Assigned To", width: 130, filter: "values", sortable: true },
  { key: "followUpDate", label: "Follow Up Date", width: 140, filter: "text", sortable: true },
  { key: "source", label: "Source", width: 200, filter: "values", sortable: true },
  { key: "enquiryDate", label: "Enquiry Date", width: 120, filter: "text", sortable: true },
  { key: "remark", label: "Remark", width: 380, filter: "text", sortable: true },
  { key: "actions", label: "Actions", width: 150, filter: "none", sortable: false },
];

const COLUMN_BY_KEY = new Map(COLUMNS.map((column) => [column.key, column]));
const DEFAULT_ORDER = COLUMNS.map((column) => column.key);

/** Sr. No. and Name stay put while the sheet scrolls sideways, like Freeze Panes. */
const FROZEN: ColumnKey[] = ["sr", "name"];

const LAYOUT_STORAGE_KEY = "admin-leads-sheet-layout-v1";

const statusColors: Record<string, string> = {
  NEW: "bg-green-100 text-green-800",
  CONTACTED: "bg-blue-100 text-blue-800",
  COUNSELLING: "bg-blue-100 text-blue-800",
  FOLLOW_UP: "bg-blue-100 text-blue-800",
  DEMO_SCHEDULED: "bg-indigo-100 text-indigo-800",
  DEMO_ATTENDED: "bg-indigo-100 text-indigo-800",
  INTERESTED: "bg-emerald-100 text-emerald-800",
  ADMISSION_CONFIRMED: "bg-emerald-200 text-emerald-900",
  NOT_INTERESTED: "bg-gray-100 text-gray-800",
  LOST: "bg-gray-100 text-gray-800",
  NO_RESPONSE: "bg-gray-100 text-gray-800",
  INVALID: "bg-red-100 text-red-800",
  DUPLICATE: "bg-red-100 text-red-800",
};

const priorityColors: Record<string, string> = {
  HOT: "bg-red-100 text-red-800",
  WARM: "bg-amber-100 text-amber-800",
  COLD: "bg-sky-100 text-sky-800",
};

/** Mechanism strings written by the public forms, shown the way the team says them. */
const SOURCE_LABELS: Record<string, string> = {
  contact_form: "Website (contact form)",
  counselor_modal: "Website (counsellor popup)",
  chat_widget: "Website (chat)",
  popup: "Website (popup)",
  manual: "Added by staff",
  whatsapp: "WhatsApp",
  website: "Website",
  referral: "Referral",
  internship_interest: "Internship form",
};

function sourceLabel(source: string | null): string {
  if (!source) return "";
  if (SOURCE_LABELS[source]) return SOURCE_LABELS[source];
  if (source.startsWith("report_download:") && source.includes("syllabus")) {
    return "Syllabus download";
  }
  if (source.startsWith("report_download")) return "Report download";
  if (source.startsWith("newsletter_signup")) return "Newsletter";
  return source;
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const dateTimeFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDate(iso: string | null, withTime = false): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return (withTime ? dateTimeFormat : dateFormat).format(date);
}

/** The text a column sorts and filters by. Dates sort by their ISO form. */
function cellText(lead: SheetLead, key: ColumnKey): string {
  switch (key) {
    case "name":
      return lead.name;
    case "phone":
      return lead.phone;
    case "email":
      return lead.email;
    case "courseGroup":
      return lead.courseGroup;
    case "courseInterest":
      return lead.courseInterest ?? "";
    case "mode":
      return lead.mode ?? "";
    case "experience":
      return lead.experience ?? "";
    case "status":
      return leadStatusLabel(lead.status);
    case "priority":
      return lead.priority ? leadPriorityLabel(lead.priority) : "";
    case "assignedTo":
      return lead.assignedTo ?? "";
    case "followUpDate":
      return formatDate(lead.followUpDate, true);
    case "source":
      return sourceLabel(lead.source);
    case "enquiryDate":
      return formatDate(lead.enquiryDate);
    case "remark":
      return lead.remark ?? "";
    default:
      return "";
  }
}

function sortKey(lead: SheetLead, key: ColumnKey): string {
  if (key === "followUpDate") return lead.followUpDate ?? "";
  if (key === "enquiryDate") return lead.enquiryDate;
  if (key === "courseGroup") {
    // Sort groups in tab order, not alphabetically.
    return String(COURSE_GROUPS.indexOf(lead.courseGroup)).padStart(2, "0");
  }
  return cellText(lead, key).toLowerCase();
}

/** Excel's "(Blanks)" entry in an AutoFilter list. */
const BLANK = "(Blanks)";

type SortState = { key: ColumnKey; dir: "asc" | "desc" };
type FilterState = Partial<Record<ColumnKey, string | string[]>>;
type TabKey = "all" | "grouped" | "summary" | CourseGroup;

interface Layout {
  order: ColumnKey[];
  hidden: ColumnKey[];
}

function parseLayout(raw: string | null): Layout | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Layout>;
    const known = new Set(DEFAULT_ORDER);
    const order = (parsed.order ?? []).filter((key) => known.has(key));
    // A column added after the layout was saved goes on the end, visible.
    for (const key of DEFAULT_ORDER) if (!order.includes(key)) order.push(key);
    const hidden = (parsed.hidden ?? []).filter((key) => known.has(key));
    return { order, hidden };
  } catch {
    return null;
  }
}

/**
 * The saved layout lives in localStorage, read through useSyncExternalStore:
 * the server render (and hydration) uses the workbook layout, then the
 * browser's saved one takes over, with no effect-driven second render.
 */
const LAYOUT_EVENT = "admin-leads-sheet-layout";

function subscribeLayout(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(LAYOUT_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LAYOUT_EVENT, onChange);
  };
}

function readLayoutRaw(): string | null {
  try {
    return window.localStorage.getItem(LAYOUT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeLayout(layout: Layout) {
  try {
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
  } catch {
    // Private mode or blocked storage: the layout just won't be remembered.
  }
  window.dispatchEvent(new Event(LAYOUT_EVENT));
}

function initialTab(sheet: string | undefined): TabKey {
  if (sheet === "grouped" || sheet === "summary") return sheet;
  if (sheet && (COURSE_GROUPS as readonly string[]).includes(sheet)) return sheet as CourseGroup;
  return "all";
}

export function LeadsSheet({
  leads,
  initialSheet,
}: {
  leads: SheetLead[];
  /** The `?sheet=` the page was opened with, so a shared link opens that tab. */
  initialSheet?: string;
}) {
  const [tab, setTab] = useState<TabKey>(() => initialTab(initialSheet));
  const [sort, setSort] = useState<SortState | null>(null);
  const [filters, setFilters] = useState<FilterState>({});
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const savedLayout = useSyncExternalStore(subscribeLayout, readLayoutRaw, () => null);
  const layout = useMemo<Layout>(
    () => parseLayout(savedLayout) ?? { order: DEFAULT_ORDER, hidden: [] },
    [savedLayout],
  );

  const changeTab = (next: TabKey) => {
    setTab(next);
    setSort(null);
    setFilters({});
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("sheet");
    else url.searchParams.set("sheet", next);
    window.history.replaceState(null, "", url);
  };

  const updateLayout = (next: Layout) => writeLayout(next);

  const counts = useMemo(() => {
    const map = new Map<CourseGroup, number>();
    for (const lead of leads) map.set(lead.courseGroup, (map.get(lead.courseGroup) ?? 0) + 1);
    return map;
  }, [leads]);

  // Groups with no leads get no tab — sixteen tabs where half say (0) is noise.
  const groupTabs = COURSE_GROUPS.filter((group) => (counts.get(group) ?? 0) > 0);

  const tabLeads = useMemo(
    () =>
      tab === "all" || tab === "grouped" || tab === "summary"
        ? leads
        : leads.filter((lead) => lead.courseGroup === tab),
    [leads, tab],
  );

  const visibleLeads = useMemo(() => {
    let rows = tabLeads.filter((lead) =>
      Object.entries(filters).every(([key, value]) => {
        const text = cellText(lead, key as ColumnKey);
        if (Array.isArray(value)) {
          return value.length === 0 || value.includes(text || BLANK);
        }
        return !value || text.toLowerCase().includes(value.toLowerCase());
      }),
    );

    // Each tab opens the way its sheet is arranged: the flat list newest
    // first, as it always has; the course sheets A→Z by name, as in Excel.
    const effective: SortState =
      sort ?? (tab === "all" ? { key: "enquiryDate", dir: "desc" } : { key: "name", dir: "asc" });
    rows = [...rows].sort((a, b) => {
      const left = sortKey(a, effective.key);
      const right = sortKey(b, effective.key);
      // Blanks last in both directions, as Excel does.
      if (!left && right) return 1;
      if (left && !right) return -1;
      const cmp = left.localeCompare(right, "en", { numeric: true });
      return effective.dir === "asc" ? cmp : -cmp;
    });
    return rows;
  }, [tabLeads, filters, sort, tab]);

  const columns = layout.order
    .filter((key) => !layout.hidden.includes(key))
    // The group column is the same on every row of a group sheet.
    .filter((key) => !(key === "courseGroup" && tab !== "all" && tab !== "grouped"))
    .map((key) => COLUMN_BY_KEY.get(key)!)
    .filter(Boolean);

  const activeFilterCount = Object.values(filters).filter((value) =>
    Array.isArray(value) ? value.length > 0 : !!value,
  ).length;

  return (
    <div className="space-y-4">
      {/* Sheet tabs */}
      <div className="flex flex-wrap items-end gap-1 border-b">
        <SheetTab active={tab === "all"} onClick={() => changeTab("all")} count={leads.length}>
          All Leads
        </SheetTab>
        <SheetTab active={tab === "grouped"} onClick={() => changeTab("grouped")}>
          Grouped by Course
        </SheetTab>
        <SheetTab active={tab === "summary"} onClick={() => changeTab("summary")}>
          Summary
        </SheetTab>
        <span className="mx-1 mb-2 h-5 w-px bg-border" aria-hidden />
        {groupTabs.map((group) => (
          <SheetTab
            key={group}
            active={tab === group}
            onClick={() => changeTab(group)}
            count={counts.get(group)}
            title={COURSE_GROUP_HINTS[group]}
          >
            {group}
          </SheetTab>
        ))}
      </div>

      {tab === "summary" ? (
        <SummarySheet leads={leads} counts={counts} onOpen={changeTab} />
      ) : (
        <>
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-medium text-foreground">{visibleLeads.length}</span> of{" "}
              {tabLeads.length} {tabLeads.length === 1 ? "lead" : "leads"}
              {activeFilterCount > 0 && (
                <>
                  {" "}· {activeFilterCount} column filter{activeFilterCount === 1 ? "" : "s"}
                </>
              )}
            </p>
            <div className="flex items-center gap-2">
              {(activeFilterCount > 0 || sort) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFilters({});
                    setSort(null);
                  }}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Clear sort &amp; filters
                </Button>
              )}
              {tab === "grouped" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCollapsed((current) =>
                      current.size > 0 ? new Set() : new Set(COURSE_GROUPS),
                    )
                  }
                >
                  {collapsed.size > 0 ? "Expand all groups" : "Collapse all groups"}
                </Button>
              )}
              <ColumnChooser layout={layout} onChange={updateLayout} />
            </div>
          </div>

          <SheetTable
            leads={visibleLeads}
            sourceRows={tabLeads}
            columns={columns}
            grouped={tab === "grouped"}
            collapsed={collapsed}
            onToggleGroup={(group) =>
              setCollapsed((current) => {
                const next = new Set(current);
                if (next.has(group)) next.delete(group);
                else next.add(group);
                return next;
              })
            }
            sort={sort}
            onSort={(key) =>
              setSort((current) =>
                current?.key !== key
                  ? { key, dir: "asc" }
                  : current.dir === "asc"
                    ? { key, dir: "desc" }
                    : null,
              )
            }
            filters={filters}
            onFilter={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
          />
        </>
      )}
    </div>
  );
}

function SheetTab({
  active,
  onClick,
  count,
  title,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count?: number;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`-mb-px whitespace-nowrap rounded-t-md border border-b-0 px-3 py-1.5 text-sm transition-colors ${
        active
          ? "border-border bg-background font-semibold text-primary"
          : "border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      }`}
    >
      {children}
      {count !== undefined && (
        <span className="ml-1.5 rounded-full bg-muted px-1.5 text-xs font-normal text-muted-foreground">
          {count}
        </span>
      )}
    </button>
  );
}

function SheetTable({
  leads,
  sourceRows,
  columns,
  grouped,
  collapsed,
  onToggleGroup,
  sort,
  onSort,
  filters,
  onFilter,
}: {
  leads: SheetLead[];
  sourceRows: SheetLead[];
  columns: Column[];
  grouped: boolean;
  collapsed: Set<string>;
  onToggleGroup: (group: string) => void;
  sort: SortState | null;
  onSort: (key: ColumnKey) => void;
  filters: FilterState;
  onFilter: (key: ColumnKey, value: string | string[]) => void;
}) {
  const totalWidth = columns.reduce((sum, column) => sum + column.width, 0);

  // Left offsets for the frozen columns, in the order they appear.
  const frozenLeft = new Map<ColumnKey, number>();
  let offset = 0;
  for (const column of columns) {
    if (!FROZEN.includes(column.key)) break;
    frozenLeft.set(column.key, offset);
    offset += column.width;
  }

  const sections: Array<{ group: CourseGroup | null; rows: SheetLead[] }> = grouped
    ? COURSE_GROUPS.map((group) => ({
        group,
        rows: leads.filter((lead) => lead.courseGroup === group),
      })).filter((section) => section.rows.length > 0)
    : [{ group: null, rows: leads }];

  if (leads.length === 0) {
    return (
      <div className="rounded-lg border py-12 text-center text-sm text-muted-foreground">
        No leads match these filters.
      </div>
    );
  }

  return (
    <div className="max-h-[calc(100vh-14rem)] overflow-auto rounded-lg border">
      <table className="table-fixed border-separate border-spacing-0 text-sm" style={{ width: totalWidth }}>
        <colgroup>
          {columns.map((column) => (
            <col key={column.key} style={{ width: column.width }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column) => {
              const left = frozenLeft.get(column.key);
              const active = sort?.key === column.key;
              return (
                <th
                  key={column.key}
                  style={left !== undefined ? { left } : undefined}
                  className={`sticky top-0 border-b border-r bg-muted px-2 py-2 text-left align-top text-xs font-semibold text-foreground ${
                    left !== undefined ? "z-30" : "z-20"
                  }`}
                >
                  <div className="flex items-center gap-1">
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => onSort(column.key)}
                        className="flex min-w-0 items-center gap-1 hover:text-primary"
                        title="Sort"
                      >
                        <span className="truncate">{column.label}</span>
                        {active ? (
                          sort?.dir === "asc" ? (
                            <ArrowUp className="h-3 w-3 shrink-0" />
                          ) : (
                            <ArrowDown className="h-3 w-3 shrink-0" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 shrink-0 opacity-30" />
                        )}
                      </button>
                    ) : (
                      <span className="truncate">{column.label}</span>
                    )}
                    {column.filter === "values" && (
                      <ValuesFilter
                        column={column}
                        rows={sourceRows}
                        selected={(filters[column.key] as string[] | undefined) ?? []}
                        onChange={(value) => onFilter(column.key, value)}
                      />
                    )}
                  </div>
                  {column.filter === "text" && (
                    <input
                      type="text"
                      value={(filters[column.key] as string | undefined) ?? ""}
                      onChange={(event) => onFilter(column.key, event.target.value)}
                      placeholder="Filter…"
                      className="mt-1.5 w-full rounded border bg-background px-1.5 py-0.5 text-xs font-normal focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sections.map(({ group, rows }) => {
            const isCollapsed = group !== null && collapsed.has(group);
            return (
              <Fragment key={group ?? "all"}>
                {group !== null && (
                  <tr>
                    <td colSpan={columns.length} className="border-b bg-primary/10 p-0">
                      {/* Sticky so the group name stays readable while the
                          sheet is scrolled sideways. */}
                      <button
                        type="button"
                        onClick={() => onToggleGroup(group)}
                        className="sticky left-0 flex items-center gap-2 px-2 py-1.5 text-sm font-semibold text-primary"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                        {group} ({rows.length})
                      </button>
                    </td>
                  </tr>
                )}
                {!isCollapsed &&
                  rows.map((lead, index) => (
                    <tr key={lead.id} className="group/row">
                      {columns.map((column) => {
                        const left = frozenLeft.get(column.key);
                        return (
                          <td
                            key={column.key}
                            style={left !== undefined ? { left } : undefined}
                            className={`border-b border-r px-2 py-1.5 align-top group-hover/row:bg-muted ${
                              left !== undefined ? "sticky z-10 bg-background" : ""
                            }`}
                          >
                            <Cell lead={lead} column={column.key} index={index} />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ lead, column, index }: { lead: SheetLead; column: ColumnKey; index: number }) {
  switch (column) {
    case "sr":
      // Numbered within the sheet (and within each group), as in the workbook.
      return <span className="tabular-nums text-muted-foreground">{index + 1}</span>;
    case "name":
      return (
        <Link href={`/admin/leads/${lead.id}`} className="font-medium hover:text-primary hover:underline">
          {lead.name}
        </Link>
      );
    case "phone":
      return (
        <a href={`tel:${lead.phone}`} className="whitespace-nowrap tabular-nums hover:underline">
          {lead.phone}
        </a>
      );
    case "email":
      return lead.email ? (
        <span className="block truncate" title={lead.email}>
          {lead.email}
        </span>
      ) : (
        <Blank />
      );
    case "courseGroup":
      return <CourseGroupCell lead={lead} />;
    case "status":
      return (
        <Badge className={statusColors[lead.status] || ""}>{leadStatusLabel(lead.status)}</Badge>
      );
    case "priority":
      return lead.priority ? (
        <Badge className={priorityColors[lead.priority] || ""}>
          {leadPriorityLabel(lead.priority)}
        </Badge>
      ) : (
        <Blank />
      );
    case "remark":
      return lead.remark ? (
        <span className="line-clamp-3 whitespace-pre-line" title={lead.remark}>
          {lead.remark}
        </span>
      ) : (
        <Blank />
      );
    case "courseInterest":
      return lead.courseInterest ? (
        <span className="line-clamp-3" title={lead.courseInterest}>
          {lead.courseInterest}
        </span>
      ) : (
        <Blank />
      );
    case "actions":
      return (
        <div className="flex items-center gap-1.5">
          <Link href={`/admin/leads/${lead.id}`}>
            <Button variant="outline" size="sm">
              View
            </Button>
          </Link>
          <DeleteLeadButton id={lead.id} name={lead.name} courseInterest={lead.courseInterest} />
        </div>
      );
    default: {
      const text = cellText(lead, column);
      return text ? <span className="whitespace-nowrap">{text}</span> : <Blank />;
    }
  }
}

function Blank() {
  return <span className="text-muted-foreground/50">—</span>;
}

/** Inline group picker: moving a lead between sheets without opening it. */
function CourseGroupCell({ lead }: { lead: SheetLead }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={lead.courseGroup}
      disabled={pending}
      title={lead.courseGroupPinned ? "Set by hand" : "Filed automatically from the course"}
      onChange={(event) => {
        const next = event.target.value;
        startTransition(async () => {
          const result = await setLeadCourseGroup(lead.id, next);
          if (result.success) {
            toast.success(result.message);
            router.refresh();
          } else {
            toast.error(result.message);
          }
        });
      }}
      className={`w-full rounded border bg-background px-1 py-0.5 text-xs ${
        lead.courseGroupPinned ? "border-primary/50 font-medium" : ""
      } ${pending ? "opacity-50" : ""}`}
    >
      {COURSE_GROUPS.map((group) => (
        <option key={group} value={group}>
          {group}
        </option>
      ))}
    </select>
  );
}

/** Excel-style AutoFilter: tick the values to keep, with counts. */
function ValuesFilter({
  column,
  rows,
  selected,
  onChange,
}: {
  column: Column;
  rows: SheetLead[];
  selected: string[];
  onChange: (value: string[]) => void;
}) {
  const options = useMemo(() => {
    const map = new Map<string, number>();
    for (const lead of rows) {
      const text = cellText(lead, column.key) || BLANK;
      map.set(text, (map.get(text) ?? 0) + 1);
    }
    const entries = [...map.entries()];
    if (column.key === "courseGroup") {
      entries.sort(
        (a, b) =>
          COURSE_GROUPS.indexOf(a[0] as CourseGroup) - COURSE_GROUPS.indexOf(b[0] as CourseGroup),
      );
    } else {
      entries.sort((a, b) =>
        a[0] === BLANK ? 1 : b[0] === BLANK ? -1 : a[0].localeCompare(b[0]),
      );
    }
    return entries;
  }, [rows, column.key]);

  const active = selected.length > 0;

  return (
    <details className="relative ml-auto">
      <summary
        className={`flex cursor-pointer list-none items-center rounded p-0.5 hover:bg-background [&::-webkit-details-marker]:hidden ${
          active ? "text-primary" : "text-muted-foreground"
        }`}
        title={`Filter ${column.label}`}
      >
        <Filter className={`h-3.5 w-3.5 ${active ? "fill-current" : ""}`} />
      </summary>
      <div className="absolute right-0 z-40 mt-1 w-64 rounded-md border bg-popover p-2 text-xs font-normal shadow-lg">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-semibold">{column.label}</span>
          <button
            type="button"
            className="text-primary hover:underline disabled:opacity-40"
            disabled={!active}
            onClick={() => onChange([])}
          >
            Show all
          </button>
        </div>
        <div className="max-h-64 space-y-0.5 overflow-auto">
          {options.map(([value, count]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 hover:bg-muted"
            >
              <input
                type="checkbox"
                checked={selected.includes(value)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...selected, value]
                      : selected.filter((item) => item !== value),
                  )
                }
              />
              <span className="flex-1 truncate">{value}</span>
              <span className="tabular-nums text-muted-foreground">{count}</span>
            </label>
          ))}
        </div>
      </div>
    </details>
  );
}

/** Show/hide and reorder columns. Remembered in this browser. */
function ColumnChooser({ layout, onChange }: { layout: Layout; onChange: (layout: Layout) => void }) {
  const move = (key: ColumnKey, delta: number) => {
    const order = [...layout.order];
    const from = order.indexOf(key);
    const to = from + delta;
    if (to < 0 || to >= order.length) return;
    [order[from], order[to]] = [order[to], order[from]];
    onChange({ ...layout, order });
  };

  return (
    <details className="relative">
      <summary className="list-none [&::-webkit-details-marker]:hidden">
        <span className="inline-flex h-8 cursor-pointer items-center rounded-md border bg-background px-3 text-sm font-medium hover:bg-muted">
          <Columns3 className="mr-2 h-4 w-4" />
          Arrange columns
        </span>
      </summary>
      <div className="absolute right-0 z-40 mt-1 w-72 rounded-md border bg-popover p-2 text-sm shadow-lg">
        <p className="mb-2 px-1 text-xs text-muted-foreground">
          Tick to show, arrows to move. Saved in this browser.
        </p>
        <ul className="max-h-96 space-y-0.5 overflow-auto">
          {layout.order.map((key, index) => {
            const column = COLUMN_BY_KEY.get(key);
            if (!column) return null;
            const visible = !layout.hidden.includes(key);
            return (
              <li key={key} className="flex items-center gap-2 rounded px-1 py-0.5 hover:bg-muted">
                <input
                  type="checkbox"
                  checked={visible}
                  // Name is how a row is identified and opened; it cannot go.
                  disabled={key === "name"}
                  onChange={() =>
                    onChange({
                      ...layout,
                      hidden: visible
                        ? [...layout.hidden, key]
                        : layout.hidden.filter((item) => item !== key),
                    })
                  }
                />
                <span className="flex-1">{column.label}</span>
                <button
                  type="button"
                  className="rounded p-0.5 hover:bg-background disabled:opacity-30"
                  disabled={index === 0}
                  onClick={() => move(key, -1)}
                  aria-label={`Move ${column.label} left`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  className="rounded p-0.5 hover:bg-background disabled:opacity-30"
                  disabled={index === layout.order.length - 1}
                  onClick={() => move(key, 1)}
                  aria-label={`Move ${column.label} right`}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className="mt-2 w-full rounded border px-2 py-1 text-xs hover:bg-muted"
          onClick={() => onChange({ order: DEFAULT_ORDER, hidden: [] })}
        >
          Reset to workbook layout
        </button>
      </div>
    </details>
  );
}

/** The workbook's Summary sheet: leads per course group, plus where they came from. */
function SummarySheet({
  leads,
  counts,
  onOpen,
}: {
  leads: SheetLead[];
  counts: Map<CourseGroup, number>;
  onOpen: (tab: TabKey) => void;
}) {
  const bySource = useMemo(() => {
    let website = 0;
    let whatsapp = 0;
    let both = 0;
    let other = 0;
    for (const lead of leads) {
      const source = (lead.source ?? "").toLowerCase();
      const isWhatsapp = source.includes("whatsapp");
      const isWebsite =
        source.includes("website") ||
        ["contact_form", "counselor_modal", "chat_widget", "popup"].includes(source) ||
        source.startsWith("report_download") ||
        source.startsWith("newsletter");
      if (isWhatsapp && isWebsite) both++;
      else if (isWhatsapp) whatsapp++;
      else if (isWebsite) website++;
      else other++;
    }
    return { website, whatsapp, both, other };
  }, [leads]);

  const max = Math.max(1, ...counts.values());

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Course Group</th>
              <th className="w-24 px-3 py-2 text-right font-semibold">Leads</th>
              <th className="hidden w-1/3 px-3 py-2 sm:table-cell" />
            </tr>
          </thead>
          <tbody>
            {COURSE_GROUPS.filter((group) => counts.get(group)).map((group) => {
              const count = counts.get(group) ?? 0;
              return (
                <tr key={group} className="border-t hover:bg-muted/50">
                  <td className="px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => onOpen(group)}
                      className="text-left font-medium hover:text-primary hover:underline"
                    >
                      {group}
                    </button>
                    {COURSE_GROUP_HINTS[group] && (
                      <span className="ml-2 text-xs text-muted-foreground">
                        {COURSE_GROUP_HINTS[group]}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{count}</td>
                  <td className="hidden px-3 py-1.5 sm:table-cell">
                    <div className="h-2 rounded-full bg-primary/70" style={{ width: `${(count / max) * 100}%` }} />
                  </td>
                </tr>
              );
            })}
            <tr className="border-t bg-muted/50 font-semibold">
              <td className="px-3 py-1.5">Total</td>
              <td className="px-3 py-1.5 text-right tabular-nums">{leads.length}</td>
              <td className="hidden sm:table-cell" />
            </tr>
          </tbody>
        </table>
      </div>
      <div className="h-fit overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Source</th>
              <th className="w-24 px-3 py-2 text-right font-semibold">Leads</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Website", bySource.website],
              ["WhatsApp", bySource.whatsapp],
              ["Both", bySource.both],
              ["Other", bySource.other],
            ]
              .filter(([, count]) => (count as number) > 0)
              .map(([label, count]) => (
                <tr key={label} className="border-t">
                  <td className="px-3 py-1.5">{label}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{count}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
