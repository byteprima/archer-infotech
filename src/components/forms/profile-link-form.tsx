"use client";

/**
 * The student's own profile form, behind a personal link (/p/[token]).
 *
 * The same fields as the Student Profile on the admin lead page, as three
 * stacked sections that read well on a phone. The Work section appears only
 * for experienced candidates. Submitting again before the link expires
 * updates what was sent.
 */

import { useState, useTransition } from "react";
import { Briefcase, CheckCircle2, GraduationCap, Loader2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitLeadProfile } from "@/lib/actions/lead-profile-invites";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import {
  CURRENT_STATUS_OPTIONS,
  EXPECTED_JOINING_OPTIONS,
  PREFERRED_TIMING_OPTIONS,
} from "@/lib/leads/lifecycle";
import type { ProfileFields } from "@/lib/leads/profile-fields";
import { MODE_PREFERENCE_OPTIONS, MODE_PREFERENCE_LABELS } from "@/components/forms/mode-preference-field";

export type ProfileLinkInitial = Record<keyof ProfileFields, string> & {
  experienceLevel: string;
  modePreference: string;
};

type Key = keyof ProfileLinkInitial;

const SELECT =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:text-sm";

function Section({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: typeof UserRound;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-background p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function ProfileLinkForm({ token, initial }: { token: string; initial: ProfileLinkInitial }) {
  const [data, setData] = useState<ProfileLinkInitial>(initial);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const set = (key: Key) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setData((current) => ({ ...current, [key]: event.target.value }));

  const text = (key: Key, label: string, props: React.ComponentProps<typeof Input> = {}, list?: readonly string[]) => (
    <div className="space-y-1.5">
      <Label htmlFor={`pl-${key}`}>{label}</Label>
      <Input
        id={`pl-${key}`}
        value={data[key]}
        onChange={set(key)}
        list={list ? `pl-${key}-options` : undefined}
        className="h-10 text-base sm:text-sm"
        {...props}
      />
      {list && (
        <datalist id={`pl-${key}-options`}>
          {list.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      )}
    </div>
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!consent) {
      setError("Please tick the consent box to continue.");
      return;
    }
    startTransition(async () => {
      const { experienceLevel, passingYear, ...rest } = data;
      const result = await submitLeadProfile(token, {
        ...rest,
        passingYear: passingYear === "" ? "" : Number(passingYear),
        experienceLevel: experienceLevel as (typeof EXPERIENCE_LEVEL_OPTIONS)[number] | "",
        consent: true,
      });
      if (result.success) {
        setDone(result.message);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setError(result.message);
      }
    });
  };

  if (done) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
        <p className="mt-3 font-semibold text-green-900">{done}</p>
        <button
          type="button"
          onClick={() => setDone(null)}
          className="mt-4 text-sm font-medium text-green-800 underline"
        >
          Change something
        </button>
      </div>
    );
  }

  const experienced = data.experienceLevel === "Experienced";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Section icon={UserRound} title="About you">
        <div className="space-y-1.5">
          <Label htmlFor="pl-experienceLevel">Are you a fresher or experienced?</Label>
          <select id="pl-experienceLevel" className={SELECT} value={data.experienceLevel} onChange={set("experienceLevel")}>
            <option value="">Select</option>
            {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pl-modePreference">How would you like to study?</Label>
          <select id="pl-modePreference" className={SELECT} value={data.modePreference} onChange={set("modePreference")}>
            <option value="">Select</option>
            {MODE_PREFERENCE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {MODE_PREFERENCE_LABELS[option] ?? option}
              </option>
            ))}
          </select>
        </div>
        {text("dateOfBirth", "Date of birth", { type: "date" })}
        <div className="space-y-1.5">
          <Label htmlFor="pl-gender">Gender</Label>
          <select id="pl-gender" className={SELECT} value={data.gender} onChange={set("gender")}>
            <option value="">Prefer not to say</option>
            {["Male", "Female", "Other"].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        {text("city", "City", { placeholder: "Pune" })}
        {text("altPhone", "Alternate phone (optional)", { inputMode: "tel" })}
        {text("preferredTiming", "Preferred class timing", { placeholder: "Evening / Weekend" }, PREFERRED_TIMING_OPTIONS)}
        {text("expectedJoining", "When can you join?", { placeholder: "Within 1 month" }, EXPECTED_JOINING_OPTIONS)}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pl-address">Current address</Label>
          <Textarea id="pl-address" rows={2} value={data.address} onChange={set("address")} className="text-base sm:text-sm" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pl-permanentAddress">Permanent address (if different)</Label>
          <Textarea
            id="pl-permanentAddress"
            rows={2}
            value={data.permanentAddress}
            onChange={set("permanentAddress")}
            className="text-base sm:text-sm"
          />
        </div>
      </Section>

      <Section icon={GraduationCap} title="Education">
        {text("qualification", "Highest qualification", { placeholder: "B.E. / B.Sc. / MCA" })}
        {text("specialisation", "Branch / specialisation", { placeholder: "Computer Science" })}
        {text("college", "College / university")}
        {text("passingYear", "Passing year", { type: "number", inputMode: "numeric", min: 1950, max: 2100, placeholder: "2025" })}
        {text("percentage", "Percentage / CGPA", { placeholder: "72% or 8.1 CGPA" })}
        {text("currentStatus", "Current status", { placeholder: "Student / Fresher / Working" }, CURRENT_STATUS_OPTIONS)}
      </Section>

      {experienced && (
        <Section icon={Briefcase} title="Work experience">
          {text("totalExperience", "Total experience", { placeholder: "3 years" })}
          {text("currentCompany", "Current company")}
          {text("designation", "Designation / role", { placeholder: "Software Engineer" })}
          {text("currentCtc", "Current CTC", { placeholder: "6 LPA" })}
          {text("noticePeriod", "Notice period", { placeholder: "30 days" })}
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="pl-skills">Skills / technologies</Label>
            <Textarea
              id="pl-skills"
              rows={2}
              value={data.skills}
              placeholder="Java, Spring Boot, SQL"
              onChange={set("skills")}
              className="text-base sm:text-sm"
            />
          </div>
        </Section>
      )}

      <label className="flex items-start gap-3 rounded-xl border bg-background p-4 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
        />
        <span>
          I agree that Archer Infotech may store these details and use them to guide me about courses,
          batches and placements. See our{" "}
          <a href="/privacy-policy" className="font-medium text-primary underline" target="_blank">
            Privacy Policy
          </a>
          .
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={pending}>
        {pending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
        Save my details
      </Button>
    </form>
  );
}
