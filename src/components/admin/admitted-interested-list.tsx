import Link from "next/link";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { batchStudents, leads as leadsTable } from "@/db/schema";
import { courses } from "@/data/courses";
import { getCurrentRole, getCurrentUser } from "@/lib/auth";
import { canViewAllLeads } from "@/lib/leads/roles";
import { COURSE_GROUPS, effectiveCourseGroup, type CourseGroup } from "@/lib/leads/course-group";
import { LEGACY_STATUS_MAP, isLeadStatus, leadStatusLabel, type LeadStatus } from "@/lib/leads/lifecycle";
import { leadStatusStyle, leadStatusTileStyle } from "@/lib/leads/status-style";
import { phoneKey } from "@/lib/leads/phone";
import { resolveCourseSlugs } from "@/lib/courses/course-match";
import { getCrmBatches } from "@/lib/actions/crm-batches";
import { getLatestDemoAttendance } from "@/lib/actions/demo-attendance";
import { GROUP_MESSAGE_KINDS } from "@/lib/crm/group-message";
import { GroupMessageDialog } from "@/components/admin/group-message-dialog";
import { RecordDemoDialog } from "@/components/admin/record-demo-dialog";
import { CalendarDays } from "lucide-react";
import { BatchPicker } from "@/components/admin/crm-batches-panel";
import { LeadRowActions } from "@/components/admin/lead-row-actions";

/**
 * "Admitted and interested" on the CRM page: every lead a follow-up has moved
 * to Admitted, Interested or Required Demo, grouped by the course they are
 * interested in and ordered Admitted → Interested → Required Demo.
 *
 * Course groups are the same buckets as the leads sheet, in the same order.
 */

const ORDER: LeadStatus[] = ["ADMITTED", "INTERESTED", "DEMO_REQUIRED"];

/** The three statuses, plus any unmigrated legacy value that means one of them. */
const RAW_STATUSES = [
  ...ORDER,
  ...Object.entries(LEGACY_STATUS_MAP)
    .filter(([legacy, mapped]) => !isLeadStatus(legacy) && ORDER.includes(mapped))
    .map(([legacy]) => legacy),
];

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

function normalised(status: string): LeadStatus {
  return isLeadStatus(status) ? status : (LEGACY_STATUS_MAP[status] ?? "NEW");
}

/** The leads on the list, in display order. Shared by the CRM card's count. */
export async function getAdmittedInterestedLeads() {
  const conditions = [inArray(leadsTable.status, RAW_STATUSES)];

  // Same rule as the leads list: a counsellor sees only their own leads.
  const [role, viewer] = await Promise.all([getCurrentRole(), getCurrentUser()]);
  if (!canViewAllLeads(role)) {
    const viewerId = viewer && "id" in viewer && typeof viewer.id === "string" ? viewer.id : null;
    conditions.push(viewerId ? eq(leadsTable.assignedToUserId, viewerId) : isNull(leadsTable.id));
  }

  const rows = await db
    .select({
      id: leadsTable.id,
      name: leadsTable.name,
      phone: leadsTable.phone,
      courseInterest: leadsTable.courseInterest,
      courseGroup: leadsTable.courseGroup,
      status: leadsTable.status,
      updatedAt: leadsTable.updatedAt,
    })
    .from(leadsTable)
    .where(and(...conditions));

  return rows
    .map((lead) => ({
      ...lead,
      group: effectiveCourseGroup(lead),
      state: normalised(lead.status),
      // wa.me wants the number without the plus.
      waNumber: phoneKey(lead.phone)?.slice(1) ?? null,
    }))
    .sort(
      (a, b) =>
        ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || b.updatedAt.getTime() - a.updatedAt.getTime(),
    );
}

/** "2 admitted · 3 interested · 1 required demo", for the CRM card. */
export function admittedInterestedSummary(leads: { state: LeadStatus }[]): string {
  return ORDER.map(
    (status) => `${leads.filter((lead) => lead.state === status).length} ${leadStatusLabel(status).toLowerCase()}`,
  ).join(" · ");
}

/** Every course, by title, for the course pickers. */
export const COURSE_OPTIONS = courses
  .map((c) => ({ slug: c.slug, title: c.title }))
  .sort((a, b) => a.title.localeCompare(b.title));

/** The course a group most likely means, for pre-filling the demo form. */
function defaultCourseSlug(inGroup: { courseInterest: string | null }[]): string {
  for (const lead of inGroup) {
    const slug = resolveCourseSlugs(lead.courseInterest)[0];
    if (slug) return slug;
  }
  return "";
}

export async function AdmittedInterestedList() {
  const leads = await getAdmittedInterestedLeads();
  const leadIds = leads.map((lead) => lead.id);
  const [batches, demos, memberships] = await Promise.all([
    getCrmBatches(),
    getLatestDemoAttendance(leadIds),
    leadIds.length
      ? db
          .select({ leadId: batchStudents.leadId, batchId: batchStudents.batchId })
          .from(batchStudents)
          .where(inArray(batchStudents.leadId, leadIds))
      : Promise.resolve([]),
  ]);
  const batchLabel = new Map(batches.map((b) => [b.id, b.batchName || b.courseName]));
  const pickerBatches = batches
    .filter((b) => b.status !== "planned")
    .map((b) => ({ id: b.id, label: b.batchName || b.courseName, full: b.seatsAvailable <= 0 }));
  const messageBatches = batches.map(({ id, batchName, courseName, startDate, timing }) => ({
    id,
    batchName,
    courseName,
    startDate,
    timing,
  }));

  const groups = new Map<CourseGroup, typeof leads>();
  for (const group of COURSE_GROUPS) {
    const inGroup = leads.filter((lead) => lead.group === group);
    if (inGroup.length) groups.set(group, inGroup);
  }

  const totals = ORDER.map((status) => ({
    status,
    n: leads.filter((lead) => lead.state === status).length,
  }));

  return (
    <section>
      <p className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-background px-4 py-2.5 text-sm text-slate-600">
        <CalendarDays className="h-4 w-4 text-primary" />
        {batches.length} open {batches.length === 1 ? "batch" : "batches"}. Put a student in one from their row below.
        <Link href="/admin/crm/batches" className="ml-auto font-medium text-primary hover:underline">
          Manage batches →
        </Link>
      </p>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Leads a follow-up has moved to Admitted, Interested or Required Demo, by the course they want.
        </p>
        <div className="flex flex-wrap gap-2">
          {totals.map(({ status, n }) => {
            const tone = leadStatusTileStyle(status);
            return (
              <div key={status} className={`rounded-lg border px-3 py-1.5 ${tone.tile}`}>
                <span className="text-xs font-medium text-slate-600">{leadStatusLabel(status)}</span>
                <span className={`ml-2 font-semibold tabular-nums ${tone.value}`}>{n}</span>
              </div>
            );
          })}
        </div>
      </div>

      {groups.size === 0 ? (
        <p className="rounded-lg border border-dashed bg-background px-4 py-8 text-center text-sm text-muted-foreground">
          No leads are Admitted, Interested or Required Demo yet.
        </p>
      ) : (
        <div className="space-y-3">
          {[...groups].map(([group, inGroup]) => (
            <details key={group} open className="overflow-hidden rounded-xl border border-slate-200 bg-background shadow-sm">
              <summary className="flex cursor-pointer items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <span className="font-semibold">{group}</span>
                <span className="flex flex-wrap gap-1.5 text-xs">
                  {ORDER.map((status) => {
                    const n = inGroup.filter((lead) => lead.state === status).length;
                    return n ? (
                      <span key={status} className={`rounded-full px-2 py-0.5 font-medium ring-1 ring-inset ${leadStatusStyle(status)}`}>
                        {n} {leadStatusLabel(status)}
                      </span>
                    ) : null;
                  })}
                </span>
              </summary>
              <div className="flex flex-wrap items-center justify-end gap-2 border-b border-slate-100 px-4 py-2">
                <RecordDemoDialog
                  course={group}
                  defaultCourseSlug={defaultCourseSlug(inGroup)}
                  courses={COURSE_OPTIONS}
                  leads={inGroup.map(({ id, name, state }) => ({ id, name, state }))}
                />
                <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
                <span className="text-xs text-muted-foreground">WhatsApp:</span>
                {GROUP_MESSAGE_KINDS.map((kind) => (
                  <GroupMessageDialog
                    key={kind}
                    kind={kind}
                    course={group}
                    batches={messageBatches}
                    leads={inGroup.map(({ id, name, phone, waNumber, state }) => ({
                      id,
                      name,
                      phone,
                      waNumber,
                      state,
                      demoAttended: demos.has(id),
                    }))}
                  />
                ))}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[68rem] table-fixed text-sm">
                  <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                    <tr className="border-b border-slate-200">
                      <th className="w-10 px-4 py-2 font-medium">#</th>
                      <th className="w-[14%] px-4 py-2 font-medium">Name</th>
                      <th className="w-[10%] px-4 py-2 font-medium">Phone</th>
                      <th className="px-4 py-2 font-medium">Course interested in</th>
                      <th className="w-[11%] px-4 py-2 font-medium">Status</th>
                      <th className="w-[13%] px-4 py-2 font-medium">Demo attended</th>
                      <th className="w-[15%] px-4 py-2 font-medium">Batch</th>
                      <th className="w-[15%] px-4 py-2 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inGroup.map((lead, index) => (
                      <tr key={lead.id} className="border-b border-slate-100 last:border-0 even:bg-slate-50/60 hover:bg-blue-50/50">
                        <td className="px-4 py-2 tabular-nums text-slate-500">{index + 1}</td>
                        <td className="px-4 py-2 font-medium">
                          <Link href={`/admin/leads/${lead.id}`} className="text-primary hover:underline">
                            {lead.name}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 tabular-nums">{lead.phone}</td>
                        <td className="px-4 py-2 text-slate-700">{lead.courseInterest || "—"}</td>
                        <td className="px-4 py-2">
                          <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${leadStatusStyle(lead.state)}`}>
                            {leadStatusLabel(lead.state)}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-slate-600">
                          {demos.get(lead.id) ? (
                            <span title={demos.get(lead.id)!.feedback ?? undefined}>
                              <span className="font-medium text-emerald-700">✓</span>{" "}
                              {dateFormat.format(new Date(demos.get(lead.id)!.date))}
                              {demos.get(lead.id)!.feedback && (
                                <span className="block truncate text-xs text-slate-500">{demos.get(lead.id)!.feedback}</span>
                              )}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-2">
                          {(() => {
                            const mine = memberships.filter((m) => m.leadId === lead.id).map((m) => m.batchId);
                            return (
                              <div className="flex flex-col items-start gap-1">
                                {mine.map((batchId) => (
                                  <span
                                    key={batchId}
                                    className="max-w-full truncate rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-800 ring-1 ring-inset ring-indigo-200"
                                  >
                                    {batchLabel.get(batchId) ?? "Closed batch"}
                                  </span>
                                ))}
                                <BatchPicker
                                  leadId={lead.id}
                                  leadName={lead.name}
                                  batches={pickerBatches}
                                  memberOf={mine}
                                />
                              </div>
                            );
                          })()}
                        </td>
                        <td className="px-4 py-2">
                          <LeadRowActions leadId={lead.id} leadName={lead.name} status={lead.state} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
