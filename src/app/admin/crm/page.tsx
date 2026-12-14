import Link from "next/link";
import { CalendarClock, CalendarDays, ChevronLeft, Filter, GraduationCap, Mail, Plus, Users, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/admin";
import { getCrmOverview } from "@/lib/actions/crm-overview";
import { getCurrentRole } from "@/lib/auth";
import { canAccessAdminPath } from "@/lib/leads/roles";
import {
  admittedInterestedSummary,
  getAdmittedInterestedLeads,
} from "@/components/admin/admitted-interested-list";
import { getCrmBatches } from "@/lib/actions/crm-batches";
import { countNewsletterSubscribers } from "@/lib/actions/newsletter";
import { getFollowUpCounts } from "@/lib/leads/follow-up-queue";

/**
 * Lead & Enquiry CRM — trimmed to the Leads tile only.
 *
 * The link is filtered by the same rule that guards the page it points at, so
 * a counsellor is not offered a destination that will bounce them.
 */

export const metadata = { title: "Lead & Enquiry CRM" };

interface Facility {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  stat: string;
  /** Shown as a red pill when non-zero: something needs doing today. */
  attention?: number;
  action?: { label: string; href: string };
}

function Group({
  title,
  blurb,
  facilities,
}: {
  title: string;
  blurb: string;
  facilities: Facility[];
}) {
  if (facilities.length === 0) return null;
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mb-4 text-sm text-muted-foreground">{blurb}</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {facilities.map((facility) => (
          <Card key={facility.href} className="flex h-full flex-col">
            <CardContent className="flex flex-1 flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <facility.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold">{facility.title}</h3>
                </div>
                {facility.attention ? (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                    {facility.attention}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">{facility.description}</p>
              <p className="mt-auto text-sm font-medium tabular-nums">{facility.stat}</p>
              <div className="flex flex-wrap gap-2">
                <Link href={facility.href}>
                  <Button size="sm" variant="outline">
                    Open
                  </Button>
                </Link>
                {facility.action && (
                  <Link href={facility.action.href}>
                    <Button size="sm" variant="ghost">
                      <Plus className="mr-1 h-3.5 w-3.5" />
                      {facility.action.label}
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default async function AdminCrmPage() {
  await requireAdminPage("/admin/crm");

  const [stats, role, admitted, batches, newsletterCount, followUps] = await Promise.all([
    getCrmOverview(),
    getCurrentRole(),
    getAdmittedInterestedLeads(),
    getCrmBatches(),
    countNewsletterSubscribers(),
    getFollowUpCounts(),
  ]);
  const placed = batches.reduce((sum, b) => sum + b.students.length, 0);
  const allowed = (f: Facility) => canAccessAdminPath(role, f.href);

  const capture: Facility[] = [
    {
      title: "Leads",
      description:
        "Every enquiry, with status, priority, owner and the four intent tabs.",
      href: "/admin/leads",
      icon: Users,
      stat: `${stats.leads.total} total · ${stats.leads.new} new · ${stats.leads.hot} hot`,
      action: { label: "Add lead", href: "/admin/leads/new" },
    },
    {
      title: "Today's follow-ups",
      description: "Who to call today: overdue, due today, new enquiries nobody has picked up, and the next 7 days.",
      href: "/admin/crm/follow-ups",
      icon: CalendarClock,
      stat: `${followUps.overdue} overdue · ${followUps.today} today · ${followUps.uncontacted} new not contacted`,
      attention: followUps.overdue + followUps.today,
    },
    {
      title: "Admitted and interested",
      description:
        "Leads a follow-up moved to Admitted, Interested or Required Demo, grouped by course.",
      href: "/admin/crm/admitted-interested",
      icon: GraduationCap,
      stat: admittedInterestedSummary(admitted),
    },
    {
      title: "Batches",
      description: "Add a batch, and see who is in each one and how many seats are left.",
      href: "/admin/crm/batches",
      icon: CalendarDays,
      stat: `${batches.length} open ${batches.length === 1 ? "batch" : "batches"} · ${placed} ${placed === 1 ? "student" : "students"} placed`,
      action: { label: "Add batch", href: "/admin/crm/batches?add=1" },
    },
    {
      title: "Lead funnel",
      description: "Enquiries → contacted → interested → admitted, by source and course, and why leads were lost.",
      href: "/admin/crm/funnel",
      icon: Filter,
      stat: `${stats.leads.total} leads to date`,
    },
    {
      title: "Newsletter",
      description: "People who signed up for the monthly email. Kept apart from leads; export to an email tool.",
      href: "/admin/crm/newsletter",
      icon: Mail,
      stat: `${newsletterCount} subscribed`,
    },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <div className="mb-2 flex items-center gap-4">
            <Link
              href="/admin"
              className="flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to Dashboard
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold">Lead &amp; Enquiry CRM</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {stats.leads.today} enquir{stats.leads.today === 1 ? "y" : "ies"} today
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Group
          title="Leads"
          blurb="Enquiries arriving from the website, the phone and walk-ins."
          facilities={capture.filter(allowed)}
        />
      </main>
    </div>
  );
}
