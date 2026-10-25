"use client";

/**
 * The Lead Details card: what the enquirer gave at the time of enquiry.
 *
 * Reads as a clean summary by default and switches to a form on Edit, so the
 * page is easy to scan on a call but a wrong number or a misspelt name can
 * still be corrected in place.
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  Hash,
  Layers,
  Loader2,
  Mail,
  MessageSquareText,
  MonitorSmartphone,
  Pencil,
  Phone,
  Save,
  Signpost,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CoursePickerField } from "@/components/admin/course-picker-field";
import { CallQrButton } from "@/components/admin/call-qr-button";
import { updateLeadEnquiry, type LeadEnquiryData } from "@/lib/actions/admin-leads";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import { LEAD_SOURCE_OPTIONS } from "@/lib/leads/lifecycle";
import { sourceLabel } from "@/lib/leads/source-label";
import {
  MODE_PREFERENCE_OPTIONS,
  MODE_PREFERENCE_LABELS,
} from "@/components/forms/mode-preference-field";
import type { Lead } from "@/db/schema";

const SELECT =
  "h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

function initialData(lead: Lead): LeadEnquiryData {
  return {
    name: lead.name,
    email: lead.email || "",
    phone: lead.phone,
    courseInterest: lead.courseInterest || "",
    experienceLevel: (lead.experienceLevel as LeadEnquiryData["experienceLevel"]) || "",
    modePreference: lead.modePreference || "",
    source: lead.source || "",
    message: lead.message || "",
  };
}

function Field({
  icon: Icon,
  label,
  children,
  wide = false,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`flex gap-3 ${wide ? "sm:col-span-2 lg:col-span-3" : ""}`}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium text-foreground">
          {children || <span className="font-normal text-muted-foreground">Not provided</span>}
        </dd>
      </div>
    </div>
  );
}

export function LeadDetailsCard({
  lead,
  enquiryDate,
  courseGroup,
  aside,
}: {
  lead: Lead;
  /** Formatted on the server so the timezone matches the rest of the admin. */
  enquiryDate: string;
  courseGroup: string;
  /** Shown beside the details (the Profile Link). */
  aside?: React.ReactNode;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [formData, setFormData] = useState<LeadEnquiryData>(() => initialData(lead));
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const set =
    (key: keyof LeadEnquiryData) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setFormData((current) => ({ ...current, [key]: event.target.value }));

  const cancel = () => {
    setFormData(initialData(lead));
    setErrors({});
    setEditing(false);
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateLeadEnquiry(lead.id, formData);
      if (result.success) {
        toast.success(result.message);
        setErrors({});
        setEditing(false);
        router.refresh();
      } else {
        setErrors(result.errors ?? {});
        toast.error(result.message);
      }
    });
  };

  const sourceOptions = Array.from(
    new Set([...(lead.source ? [lead.source] : []), ...LEAD_SOURCE_OPTIONS]),
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          <CardTitle>Lead Details</CardTitle>
        </div>
        {!editing && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="mr-1.5 h-3.5 w-3.5" />
            Edit
          </Button>
        )}
      </CardHeader>

      <CardContent className={`pt-2 ${aside ? "grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]" : ""}`}>
        <div className="min-w-0">
          {editing ? (
            <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ld-name">Name</Label>
                <Input id="ld-name" value={formData.name} onChange={set("name")} />
                {errors.name && <p className="text-sm text-red-500">{errors.name[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-phone">Contact Number</Label>
                <Input id="ld-phone" value={formData.phone} onChange={set("phone")} />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-email">Email</Label>
                <Input id="ld-email" type="email" value={formData.email} onChange={set("email")} />
                {errors.email && <p className="text-sm text-red-500">{errors.email[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-source">Source</Label>
                <select id="ld-source" className={SELECT} value={formData.source} onChange={set("source")}>
                  <option value="">Not recorded</option>
                  {sourceOptions.map((option) => (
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
                  value={formData.experienceLevel}
                  onChange={set("experienceLevel")}
                >
                  <option value="">Not recorded</option>
                  {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ld-mode">Mode</Label>
                <select id="ld-mode" className={SELECT} value={formData.modePreference} onChange={set("modePreference")}>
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
                  value={formData.courseInterest || ""}
                  onChange={(courseInterest) => setFormData((current) => ({ ...current, courseInterest }))}
                  customHint="Anything the caller asked about that isn't in the catalogue."
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="ld-message">Message</Label>
                <Textarea id="ld-message" rows={4} value={formData.message} onChange={set("message")} />
              </div>
              <div className="flex gap-2 md:col-span-2">
                <Button type="submit" disabled={pending}>
                  {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Changes
                </Button>
                <Button type="button" variant="ghost" onClick={cancel} disabled={pending}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              <Field icon={Hash} label="Enquiry No.">
                <span className="font-mono">{lead.enquiryNumber ?? `#${lead.id}`}</span>
              </Field>
              <Field icon={CalendarDays} label="Enquiry Date">
                {enquiryDate}
              </Field>
              <Field icon={Signpost} label="Source">
                {sourceLabel(lead.source)}
              </Field>
              <Field icon={User} label="Name">
                {lead.name}
              </Field>
              <Field icon={Phone} label="Contact Number">
                {lead.phone && (
                  <span className="flex items-center gap-2">
                    <a href={`tel:${lead.phone}`} className="tabular-nums hover:underline">
                      {lead.phone}
                    </a>
                    <CallQrButton phone={lead.phone} name={lead.name} />
                  </span>
                )}
              </Field>
              <Field icon={Mail} label="Email">
                {lead.email && (
                  <a href={`mailto:${lead.email}`} className="break-all hover:underline">
                    {lead.email}
                  </a>
                )}
              </Field>
              <Field icon={BookOpen} label="Course Interested In">
                {lead.courseInterest}
              </Field>
              <Field icon={Layers} label="Course Group">
                {courseGroup}
              </Field>
              <Field icon={Briefcase} label="Experience">
                {lead.experienceLevel}
              </Field>
              <Field icon={MonitorSmartphone} label="Mode">
                {lead.modePreference && (MODE_PREFERENCE_LABELS[lead.modePreference] ?? lead.modePreference)}
              </Field>
              <Field icon={MessageSquareText} label="Message" wide>
                {lead.message && (
                  <p className="whitespace-pre-wrap rounded-lg bg-muted/50 px-3 py-2 font-normal">{lead.message}</p>
                )}
              </Field>
            </dl>
          )}
        </div>
        {aside}
      </CardContent>
    </Card>
  );
}
