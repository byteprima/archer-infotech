"use client";

/**
 * The Add Lead form, laid out like the lead page it leads to: Lead Details,
 * a first follow-up, then the Student Profile tabs, with assignment and the
 * save button alongside.
 *
 * Everything is submitted together. The lead is created first; if a
 * discussion was written, it is then saved as follow-up #1 through the same
 * action the lead page uses, so the status and next follow-up date land
 * exactly as they would had the counsellor added it there.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Info,
  Loader2,
  Save,
  User,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CoursePickerField } from "@/components/admin/course-picker-field";
import { ProfileFieldTabs, initialProfileData } from "@/components/admin/lead-profile-tabs";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import { createLead, type LeadCreateData, type LeadProfileData } from "@/lib/actions/admin-leads";
import { addLeadFollowUp } from "@/lib/actions/lead-follow-ups";
import {
  LEAD_SOURCE_OPTIONS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  defaultLostReason,
  isLostStatus,
  type LeadStatus,
  type LostReason,
} from "@/lib/leads/lifecycle";
import { LostReasonFields } from "@/components/admin/lost-reason-fields";
import { leadStatusStyle } from "@/lib/leads/status-style";
import { sourceLabel } from "@/lib/leads/source-label";
import { phoneKey } from "@/lib/leads/phone";
import {
  MODE_PREFERENCE_OPTIONS,
  MODE_PREFERENCE_LABELS,
} from "@/components/forms/mode-preference-field";

const SELECT =
  "h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** "manual" is what a hand-typed lead has always been stored as. */
const SOURCE_OPTIONS = ["manual", ...LEAD_SOURCE_OPTIONS];

type Details = Pick<
  LeadCreateData,
  "name" | "phone" | "email" | "courseInterest" | "experienceLevel" | "modePreference" | "source" | "message"
>;

function todayString() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function SectionTitle({ icon: Icon, children }: { icon: typeof User; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-5 w-5 text-primary" />
      <CardTitle>{children}</CardTitle>
    </div>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.[0] ? <p className="text-sm text-red-600">{errors[0]}</p> : null;
}

export function LeadForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const [details, setDetails] = useState<Details>({
    name: "",
    phone: "",
    email: "",
    courseInterest: "",
    experienceLevel: "",
    modePreference: "",
    source: "manual",
    message: "",
  });
  const [status, setStatus] = useState<LeadStatus>("NEW");
  const [discussion, setDiscussion] = useState("");
  const [lostReason, setLostReason] = useState<LostReason | "">("");
  const [lostNote, setLostNote] = useState("");
  const lost = isLostStatus(status);
  const [nextFollowUp, setNextFollowUp] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [notes, setNotes] = useState("");
  const [profile, setProfile] = useState<LeadProfileData>(() => initialProfileData());

  const setDetail =
    (key: keyof Details) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setDetails((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (lost && !lostReason) {
      setError("Pick why this lead was lost.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const result = await createLead({
        ...details,
        ...profile,
        passingYear: profile.passingYear === "" ? "" : Number(profile.passingYear),
        status,
        assignedTo,
        notes,
        // Local morning of the chosen day, as the follow-up section stores it.
        followUpDate: nextFollowUp ? `${nextFollowUp}T09:00` : "",
      });

      if (!result.success || !result.id) {
        setError(result.message);
        setFieldErrors(result.errors || {});
        return;
      }

      // A lost lead always gets a follow-up row, which is where its reason is saved.
      if (discussion.trim() || lost) {
        const followUp = await addLeadFollowUp({
          leadId: result.id,
          date: todayString(),
          discussion: discussion.trim() || "Marked as lost when added.",
          nextFollowUp,
          status,
          lostReason: lost ? lostReason : "",
          lostNote: lost ? lostNote : "",
        });
        if (!followUp.success) {
          // The lead exists; only the follow-up failed. Say so and open the
          // lead, where it can be added again.
          toast.error(`Lead added, but the follow-up was not saved: ${followUp.message}`);
        }
      }

      toast.success("Lead added.");
      router.push(`/admin/leads/${result.id}`);
    } catch {
      setError("Something went wrong while saving the lead.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const profileErrors = Object.entries(fieldErrors).filter(
    ([key]) => key in profile,
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          {profileErrors.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {profileErrors.map(([key, messages]) => (
                <li key={key}>
                  Student Profile · {key}: {messages[0]}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Lead Details: the same fields, order and names as the lead page. */}
          <Card>
            <CardHeader className="border-b">
              <SectionTitle icon={User}>Lead Details</SectionTitle>
              <p className="text-sm text-muted-foreground">
                What the enquirer gave: name and number are required.
              </p>
            </CardHeader>
            <CardContent className="grid gap-4 pt-2 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ld-name">
                  Name <span className="text-red-600">*</span>
                </Label>
                <Input id="ld-name" value={details.name} onChange={setDetail("name")} autoFocus />
                <FieldError errors={fieldErrors.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-phone">
                  Contact Number <span className="text-red-600">*</span>
                </Label>
                <Input id="ld-phone" inputMode="tel" value={details.phone} onChange={setDetail("phone")} />
                <FieldError errors={fieldErrors.phone} />
                {details.phone && (
                  <p className="text-xs text-muted-foreground">
                    Stored for matching as{" "}
                    <span className="font-mono">
                      {phoneKey(details.phone) ?? "— not recognised as a number"}
                    </span>
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-email">Email</Label>
                <Input id="ld-email" type="email" value={details.email} onChange={setDetail("email")} />
                <FieldError errors={fieldErrors.email} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-source">Source</Label>
                <select id="ld-source" className={SELECT} value={details.source} onChange={setDetail("source")}>
                  {SOURCE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {sourceLabel(option)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-experience">Experience</Label>
                <select
                  id="ld-experience"
                  className={SELECT}
                  value={details.experienceLevel || ""}
                  onChange={setDetail("experienceLevel")}
                >
                  <option value="">Not recorded</option>
                  {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <FieldError errors={fieldErrors.experienceLevel} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-mode">Mode</Label>
                <select
                  id="ld-mode"
                  className={SELECT}
                  value={details.modePreference || ""}
                  onChange={setDetail("modePreference")}
                >
                  <option value="">Not stated</option>
                  {MODE_PREFERENCE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {MODE_PREFERENCE_LABELS[option] ?? option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <CoursePickerField
                  id="ld-course"
                  label="Course Interested In"
                  value={details.courseInterest || ""}
                  onChange={(courseInterest) => setDetails((current) => ({ ...current, courseInterest }))}
                  customHint="Anything the caller asked about that isn't in the catalogue."
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="ld-message">Message</Label>
                <Textarea
                  id="ld-message"
                  rows={3}
                  value={details.message || ""}
                  placeholder="What the enquirer asked, in their words"
                  onChange={setDetail("message")}
                />
              </div>
            </CardContent>
          </Card>

          {/* First follow-up: becomes follow-up #1 on the lead page. */}
          <Card>
            <CardHeader className="border-b">
              <SectionTitle icon={ClipboardList}>First Follow-up</SectionTitle>
              <p className="text-sm text-muted-foreground">
                Optional. Write what was discussed and it is saved as follow-up #1.
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="fu-date">Date</Label>
                  <Input id="fu-date" type="date" value={todayString()} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fu-next">Next Follow-up</Label>
                  <Input
                    id="fu-next"
                    type="date"
                    min={todayString()}
                    value={nextFollowUp}
                    onChange={(event) => setNextFollowUp(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fu-status">Status</Label>
                  <div className="relative">
                    <span
                      aria-hidden
                      className={`pointer-events-none absolute left-2.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ring-1 ring-inset ${leadStatusStyle(status)}`}
                    />
                    <select
                      id="fu-status"
                      className={`${SELECT} pl-7`}
                      value={status}
                      onChange={(event) => {
                        const next = event.target.value as LeadStatus;
                        setStatus(next);
                        setLostReason(defaultLostReason(next));
                      }}
                    >
                      {LEAD_STATUSES.map((value) => (
                        <option key={value} value={value}>
                          {LEAD_STATUS_LABELS[value]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              {lost && (
                <LostReasonFields
                  idPrefix="new"
                  reason={lostReason}
                  note={lostNote}
                  onReason={setLostReason}
                  onNote={setLostNote}
                />
              )}
              <div className="space-y-2">
                <Label htmlFor="fu-discussion">Discussion</Label>
                <Textarea
                  id="fu-discussion"
                  rows={3}
                  value={discussion}
                  placeholder="What was discussed on this call or visit"
                  onChange={(event) => setDiscussion(event.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Student Profile: the lead page's tabs, saved with the new lead. */}
          <Card>
            <CardHeader className="border-b">
              <SectionTitle icon={User}>Student Profile</SectionTitle>
              <p className="text-sm text-muted-foreground">
                Filled in by the counsellor. Not asked on the website.
              </p>
            </CardHeader>
            <CardContent className="pt-2">
              <ProfileFieldTabs
                data={profile}
                onChange={setProfile}
                experienceLevel={details.experienceLevel}
                prefix="np"
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardHeader className="border-b">
              <SectionTitle icon={UserCog}>Assignment</SectionTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="assignedTo">Assigned To</Label>
                <Input
                  id="assignedTo"
                  value={assignedTo}
                  placeholder="Counsellor or team member"
                  onChange={(event) => setAssignedTo(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Internal Notes</Label>
                <Textarea
                  id="notes"
                  rows={4}
                  value={notes}
                  placeholder="Not shown to the student"
                  onChange={(event) => setNotes(event.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Add Lead
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <p className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5 text-sm text-blue-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            Batches and WhatsApp messages are on the lead page once it&apos;s saved; you&apos;re taken there
            straight after.
          </p>
        </div>
      </div>
    </form>
  );
}
