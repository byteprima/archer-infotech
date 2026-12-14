import Link from "next/link";
import { AlarmClock, CalendarClock, CalendarDays, ChevronLeft, Inbox, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/admin";
import { getFollowUpQueue, type QueueLead } from "@/lib/leads/follow-up-queue";
import { leadStatusLabel } from "@/lib/leads/lifecycle";
import { leadStatusStyle } from "@/lib/leads/status-style";
import { telHref } from "@/lib/leads/phone";
import { whatsappLink } from "@/lib/leads/profile-invite";

export const metadata = { title: "Today's follow-ups" };
export const dynamic = "force-dynamic";

const dayFormat = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  timeZone: "Asia/Kolkata",
});

function when(lead: QueueLead, kind: "overdue" | "today" | "upcoming" | "new"): string {
  if (kind === "new") return `Enquired ${dayFormat.format(new Date(lead.createdAt))}`;
  if (!lead.followUpDate) return "";
  const date = dayFormat.format(new Date(lead.followUpDate));
  if (kind === "overdue") return `${lead.daysOverdue} day${lead.daysOverdue === 1 ? "" : "s"} late · ${date}`;
  if (kind === "today") return "Today";
  return date;
}

function Section({
  title,
  icon: Icon,
  tone,
  kind,
  leads,
  empty,
  note,
}: {
  title: string;
  icon: LucideIcon;
  tone: string;
  kind: "overdue" | "today" | "upcoming" | "new";
  leads: QueueLead[];
  empty: string;
  note?: string;
}) {
  return (
    <section className="rounded-xl border bg-background">
      <header className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <Icon className={`h-5 w-5 ${tone}`} />
        <h2 className="font-semibold">{title}</h2>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{leads.length}</span>
        {note && <span className="text-xs text-muted-foreground">{note}</span>}
      </header>
      {leads.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y">
          {leads.map((lead) => {
            const tel = telHref(lead.phone);
            const wa = whatsappLink(lead.phone, `Hi ${lead.name.split(" ")[0]}, `);
            return (
              <li key={lead.id} className="grid gap-2 px-4 py-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/leads/${lead.id}`} className="font-medium capitalize hover:underline">
                      {lead.name}
                    </Link>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${leadStatusStyle(lead.status)}`}
                    >
                      {leadStatusLabel(lead.status)}
                    </span>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {[lead.courseInterest, lead.enquiryNumber].filter(Boolean).join(" · ") || lead.phone}
                  </p>
                  <p className={`text-xs font-medium ${kind === "overdue" ? "text-red-700" : "text-muted-foreground"}`}>
                    {when(lead, kind)}
                  </p>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground" title={lead.lastNote ?? undefined}>
                  {lead.lastNote ? `Last: ${lead.lastNote}` : "No notes yet"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tel && (
                    <Button size="sm" variant="outline" nativeButton={false} render={<a href={tel} />}>
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </Button>
                  )}
                  {wa && (
                    <Button
                      size="sm"
                      variant="outline"
                      nativeButton={false}
                      render={<a href={wa} target="_blank" rel="noopener noreferrer" />}
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-green-600" />
                      WhatsApp
                    </Button>
                  )}
                  <Button size="sm" nativeButton={false} render={<Link href={`/admin/leads/${lead.id}#follow-up`} />}>
                    Log follow-up
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/**
 * Who to call today: overdue first, then today's, then what's coming and the
 * new enquiries nobody has picked up yet.
 */
export default async function FollowUpsPage() {
  await requireAdminPage("/admin/crm/follow-ups");
  const queue = await getFollowUpQueue();
  const due = queue.overdue.length + queue.today.length;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Link href="/admin/crm" className="mb-2 flex items-center text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to CRM
          </Link>
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <CalendarClock className="h-5 w-5 text-primary" />
            Today&apos;s follow-ups
          </h1>
          <p className="text-sm text-muted-foreground">
            {due === 0
              ? "Nothing due today."
              : `${due} to call today: ${queue.overdue.length} overdue and ${queue.today.length} due today.`}{" "}
            Logging a follow-up with a new date moves the lead off this list.
          </p>
        </div>
      </header>
      <main className="container mx-auto space-y-6 px-4 py-6">
        <Section
          title="Overdue"
          icon={AlarmClock}
          tone="text-red-600"
          kind="overdue"
          leads={queue.overdue}
          empty="Nothing overdue."
        />
        <Section
          title="Due today"
          icon={CalendarClock}
          tone="text-primary"
          kind="today"
          leads={queue.today}
          empty="No follow-ups scheduled for today."
        />
        <Section
          title="New, not contacted yet"
          icon={Inbox}
          tone="text-blue-600"
          kind="new"
          leads={queue.uncontacted}
          empty="Every new enquiry has been picked up."
          note={
            queue.uncontactedTotal > queue.uncontacted.length
              ? `Newest ${queue.uncontacted.length} of ${queue.uncontactedTotal}`
              : undefined
          }
        />
        <Section
          title="Next 7 days"
          icon={CalendarDays}
          tone="text-muted-foreground"
          kind="upcoming"
          leads={queue.upcoming}
          empty="Nothing scheduled for the next 7 days."
        />
      </main>
    </div>
  );
}
