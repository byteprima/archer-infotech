"use client";

/**
 * The lead's profile in three tabs — Personal, Academic, Professional — with
 * one Save for all of them, so switching tabs never loses what was typed.
 *
 * Filled in by the counsellor during the call; none of this is asked on the
 * website. The Professional tab is for experienced / working-professional
 * leads, and says so when the lead is recorded as a fresher.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, GraduationCap, IdCard, Info, Loader2, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateLeadProfile, type LeadProfileData } from "@/lib/actions/admin-leads";
import {
  CURRENT_STATUS_OPTIONS,
  EXPECTED_JOINING_OPTIONS,
  PREFERRED_TIMING_OPTIONS,
} from "@/lib/leads/lifecycle";
import type { Lead } from "@/db/schema";

const SELECT =
  "h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const GENDER_OPTIONS = ["Male", "Female", "Other"] as const;

type Key = keyof LeadProfileData;

function TextField({
  id,
  prefix = "lp",
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  list,
}: {
  id: Key;
  /** Keeps element ids unique if two profile forms are ever on one page. */
  prefix?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  list?: readonly string[];
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={`${prefix}-${id}`}>{label}</Label>
      <Input
        id={`${prefix}-${id}`}
        type={type}
        value={value}
        placeholder={placeholder}
        list={list ? `${prefix}-${id}-options` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {list && (
        <datalist id={`${prefix}-${id}-options`}>
          {list.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      )}
    </div>
  );
}

/** The profile as stored, or all-blank for a lead that doesn't exist yet. */
export function initialProfileData(lead?: Lead): LeadProfileData {
  if (!lead) {
    return {
      altPhone: "", dateOfBirth: "", gender: "", city: "", address: "", permanentAddress: "",
      preferredTiming: "", expectedJoining: "", qualification: "", specialisation: "", college: "",
      passingYear: "", percentage: "", currentStatus: "", totalExperience: "", currentCompany: "",
      designation: "", currentCtc: "", noticePeriod: "", skills: "",
    };
  }
  return {
    altPhone: lead.altPhone || "",
    dateOfBirth: lead.dateOfBirth || "",
    gender: lead.gender || "",
    city: lead.city || "",
    address: lead.address || "",
    permanentAddress: lead.permanentAddress || "",
    preferredTiming: lead.preferredTiming || "",
    expectedJoining: lead.expectedJoining || "",
    qualification: lead.qualification || "",
    specialisation: lead.specialisation || "",
    college: lead.college || "",
    passingYear: lead.passingYear ?? "",
    percentage: lead.percentage || "",
    currentStatus: lead.currentStatus || "",
    totalExperience: lead.totalExperience || "",
    currentCompany: lead.currentCompany || "",
    designation: lead.designation || "",
    currentCtc: lead.currentCtc || "",
    noticePeriod: lead.noticePeriod || "",
    skills: lead.skills || "",
  };
}

export function LeadProfileTabs({ lead }: { lead: Lead }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<LeadProfileData>(() => initialProfileData(lead));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await updateLeadProfile(lead.id, {
        ...data,
        passingYear: data.passingYear === "" ? "" : Number(data.passingYear),
      });
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        const first = Object.values(result.errors ?? {})[0]?.[0];
        toast.error(first ?? result.message);
      }
    } catch {
      toast.error("Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center gap-2">
            <IdCard className="h-5 w-5 text-primary" />
            <CardTitle>Student Profile</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Filled in by the counsellor. Not asked on the website.
          </p>
        </CardHeader>
        <CardContent className="pt-2">
          <ProfileFieldTabs data={data} onChange={setData} experienceLevel={lead.experienceLevel} />

          <div className="mt-6 border-t pt-4">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

/**
 * The Personal / Academic / Professional tabs on their own: the lead page
 * wraps them with a Save, the Add Lead form submits them with the new lead.
 */
export function ProfileFieldTabs({
  data,
  onChange,
  experienceLevel,
  prefix = "lp",
}: {
  data: LeadProfileData;
  onChange: (update: (current: LeadProfileData) => LeadProfileData) => void;
  experienceLevel: string | null | undefined;
  prefix?: string;
}) {
  const isExperienced = experienceLevel === "Experienced";
  const value = (key: Key) => String(data[key] ?? "");
  const update = (key: Key) => (next: string) => onChange((current) => ({ ...current, [key]: next }));
  const field = (key: Key, label: string, extra: Partial<Parameters<typeof TextField>[0]> = {}) => (
    <TextField id={key} prefix={prefix} label={label} value={value(key)} onChange={update(key)} {...extra} />
  );

  return (
    <Tabs defaultValue={isExperienced ? "professional" : "personal"} className="gap-5">
      <TabsList className="h-10 w-full sm:w-fit">
        <TabsTrigger value="personal" className="px-4">
          <UserRound />
          Personal
        </TabsTrigger>
        <TabsTrigger value="academic" className="px-4">
          <GraduationCap />
          Academic
        </TabsTrigger>
        <TabsTrigger value="professional" className="px-4">
          <Briefcase />
          Professional
        </TabsTrigger>
      </TabsList>

      <TabsContent value="personal" className="grid gap-4 md:grid-cols-2">
        {field("altPhone", "Alternate phone")}
        {field("dateOfBirth", "Date of birth", { type: "date" })}
        <div className="space-y-2">
          <Label htmlFor={`${prefix}-gender`}>Gender</Label>
          <select
            id={`${prefix}-gender`}
            className={SELECT}
            value={value("gender")}
            onChange={(event) => update("gender")(event.target.value)}
          >
            <option value="">Not recorded</option>
            {GENDER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        {field("city", "City", { placeholder: "Pune" })}
        {field("preferredTiming", "Preferred timing", {
          placeholder: "Weekend / Evening after 7pm",
          list: PREFERRED_TIMING_OPTIONS,
        })}
        {field("expectedJoining", "Expected joining", {
          placeholder: "Next month / After exams",
          list: EXPECTED_JOINING_OPTIONS,
        })}
        <fieldset className="space-y-3 md:col-span-2">
          <legend className="mb-2 text-sm font-medium">Address</legend>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`${prefix}-address`} className="text-muted-foreground">
                Current
              </Label>
              <Textarea
                id={`${prefix}-address`}
                rows={3}
                value={value("address")}
                placeholder="Where the student lives now"
                onChange={(event) => update("address")(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${prefix}-permanentAddress`} className="text-muted-foreground">
                Permanent
              </Label>
              <Textarea
                id={`${prefix}-permanentAddress`}
                rows={3}
                value={value("permanentAddress")}
                placeholder="Home town address"
                onChange={(event) => update("permanentAddress")(event.target.value)}
              />
            </div>
          </div>
        </fieldset>
      </TabsContent>

      <TabsContent value="academic" className="grid gap-4 md:grid-cols-2">
        {field("qualification", "Highest qualification", { placeholder: "B.E. / B.Sc. / MCA" })}
        {field("specialisation", "Branch / specialisation", { placeholder: "Computer Science" })}
        {field("college", "College / university")}
        {field("passingYear", "Passing year", { type: "number", placeholder: "2025" })}
        {field("percentage", "Percentage / CGPA", { placeholder: "72% or 8.1 CGPA" })}
        {field("currentStatus", "Current status", {
          placeholder: "Final year student / Fresher / Working",
          list: CURRENT_STATUS_OPTIONS,
        })}
      </TabsContent>

      <TabsContent value="professional" className="space-y-4">
        {!isExperienced && (
          <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            For experienced / working professionals.{" "}
            {experienceLevel
              ? `This lead is recorded as ${experienceLevel}.`
              : "Experience is not recorded for this lead yet."}
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {field("totalExperience", "Total experience", { placeholder: "3 years" })}
          {field("currentCompany", "Current company")}
          {field("designation", "Designation / role", { placeholder: "Software Engineer" })}
          {field("currentCtc", "Current CTC", { placeholder: "6 LPA" })}
          {field("noticePeriod", "Notice period", { placeholder: "30 days" })}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor={`${prefix}-skills`}>Skills / technologies</Label>
            <Textarea
              id={`${prefix}-skills`}
              rows={2}
              value={value("skills")}
              placeholder="Java, Spring Boot, SQL"
              onChange={(event) => update("skills")(event.target.value)}
            />
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
