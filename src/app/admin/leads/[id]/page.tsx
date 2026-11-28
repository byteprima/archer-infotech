import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarDays, ChevronLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLeadById } from "@/lib/actions/admin-leads";
import { LeadDetailsCard } from "@/components/admin/lead-details-card";
import { LeadFollowUpSection } from "@/components/admin/lead-follow-up-section";
import { LeadProfileTabs } from "@/components/admin/lead-profile-tabs";
import { ProfileInviteCard } from "@/components/admin/profile-invite-card";
import { getProfileInviteStatus } from "@/lib/actions/lead-profile-invites";
import { CallQrButton } from "@/components/admin/call-qr-button";
import { getLeadFollowUps } from "@/lib/actions/lead-follow-ups";
import { MessageComposer } from "@/components/admin/message-composer";
import {
  getAvailableMessages,
  getLeadMessages,
} from "@/lib/actions/lead-messages";
import { effectiveCourseGroup } from "@/lib/leads/course-group";
import { isLostStatus, leadStatusLabel, lostReasonLabel } from "@/lib/leads/lifecycle";
import { leadStatusStyle } from "@/lib/leads/status-style";
import { requireAdminPage } from "@/lib/admin";
import { getCurrentRole } from "@/lib/auth";
import { canAccessAdminPath } from "@/lib/leads/roles";
import { getLeadFeeContext } from "@/lib/actions/lead-fees";
import { getCrmBatches } from "@/lib/actions/crm-batches";
import { LeadFeeSection } from "@/components/admin/lead-fee-section";
import { LeadBatchBlock } from "@/components/admin/lead-batch-block";

interface AdminLeadDetailPageProps {
  params: Promise<{ id: string }>;
}

const enquiryDateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts.at(-1)![0] : "")).toUpperCase();
}

export default async function AdminLeadDetailPage({ params }: AdminLeadDetailPageProps) {
  await requireAdminPage("/admin/leads/[id]");

  const { id } = await params;
  const leadId = parseInt(id, 10);

  if (Number.isNaN(leadId)) {
    notFound();
  }

  const lead = await getLeadById(leadId);
  if (!lead) {
    notFound();
  }

  // Batches are handled on the Admitted and interested page (CRM), not here.
  const [followUpRows, prepared, messageHistory, inviteStatus, feeContext, openBatches, role] =
    await Promise.all([
      getLeadFollowUps(leadId),
      getAvailableMessages(leadId),
      getLeadMessages(leadId),
      getProfileInviteStatus(leadId),
      getLeadFeeContext(leadId),
      getCrmBatches(),
      getCurrentRole(),
    ]);
  const pickerBatches = openBatches
    .filter((b) => b.status !== "planned")
    .map((b) => ({ id: b.id, label: b.batchName || b.courseName, full: b.seatsAvailable <= 0 }));

  const enquiryDate = enquiryDateFormat.format(new Date(lead.createdAt));

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-5">
          <Link
            href="/admin/leads"
            className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Leads
          </Link>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Lead Details
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground shadow-sm">
                {initials(lead.name)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold capitalize">{lead.name}</h1>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${leadStatusStyle(lead.status)}`}
                  >
                    {leadStatusLabel(lead.status)}
                  </span>
                  {isLostStatus(lead.status) && lead.closureReason && (
                    <span
                      className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-800 ring-1 ring-inset ring-red-600/20"
                      title={lead.closureNote ?? undefined}
                    >
                      Lost: {lostReasonLabel(lead.closureReason)}
                      {lead.closureNote ? ` · ${lead.closureNote}` : ""}
                    </span>
                  )}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span className="font-mono">{lead.enquiryNumber ?? `#${lead.id}`}</span>
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {enquiryDate}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {lead.phone && (
                <>
                  <Button variant="outline" size="sm" nativeButton={false} render={<a href={`tel:${lead.phone}`} />}>
                    <Phone className="mr-1.5 h-4 w-4" />
                    Call
                  </Button>
                  <CallQrButton phone={lead.phone} name={lead.name} />
                </>
              )}
              {prepared.waLink && (
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<a href={prepared.waLink} target="_blank" rel="noopener noreferrer" />}
                >
                  <MessageCircle className="mr-1.5 h-4 w-4 text-green-600" />
                  WhatsApp
                </Button>
              )}
              {lead.email && (
                <Button variant="outline" size="sm" nativeButton={false} render={<a href={`mailto:${lead.email}`} />}>
                  <Mail className="mr-1.5 h-4 w-4" />
                  Email
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto space-y-6 px-4 py-6">
        <LeadDetailsCard
          lead={lead}
          enquiryDate={enquiryDate}
          courseGroup={effectiveCourseGroup(lead)}
          aside={
            <ProfileInviteCard
              leadId={lead.id}
              status={inviteStatus}
              profileSubmittedAt={lead.profileSubmittedAt?.toISOString() ?? null}
              className="bg-muted/30 shadow-none"
            />
          }
        />

        <LeadProfileTabs lead={lead} />

        <LeadFollowUpSection leadId={lead.id} leadStatus={lead.status} rows={followUpRows} />

        {feeContext && (
          <LeadFeeSection
            leadId={lead.id}
            context={feeContext}
            canEditCourseFees={canAccessAdminPath(role, "/admin/course-fees")}
          />
        )}

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Messages and batch
          </h2>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="rounded-lg bg-background">
              <MessageComposer
                leadId={lead.id}
                waLink={prepared.waLink}
                messages={prepared.messages}
                history={messageHistory}
              />
            </div>
            <LeadBatchBlock
              leadId={lead.id}
              leadName={lead.name}
              enrolments={feeContext?.enrolments ?? []}
              batches={pickerBatches}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
