"use client";

/**
 * Application form for /final-year-internship, shown on the page itself (not
 * a popup) because applying is the page's whole job.
 *
 * It goes through submitLead like every other enquiry, so an application
 * lands in the Leads CRM, raises the new-lead phone alert and appears in
 * Today's follow-ups. The track goes into `course` as the catalogue title so
 * the funnel's course grouping works; college, degree and passing year are
 * folded into `message` as labelled lines, the same way the internship popup
 * does it, because the leads table has no columns for them.
 */

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitLead } from "@/lib/actions/leads";
import { readUtmParams } from "@/lib/leads/utm";
import { captureAnalyticsEvent, getAnalyticsDistinctId } from "@/lib/posthog/client";
import { trackMetaPixelEvent, newMetaEventId } from "@/lib/meta-pixel/client";
import {
  FYI_BATCH_YEAR,
  FYI_MODES,
  FYI_PROGRAM,
  FYI_TRACKS,
  formatInr,
  type FyiModeId,
  type FyiTrackId,
} from "@/data/final-year-internship";

const DEGREES = ["BE / B.Tech", "BCA", "MCA", "B.Sc (CS / IT)", "M.Sc (CS / IT)", "Other"] as const;
const PASSING_YEARS = [FYI_BATCH_YEAR - 1, FYI_BATCH_YEAR, FYI_BATCH_YEAR + 1].map(String);

const SELECT_CLASS = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function Choice({
  name,
  value,
  checked,
  onChange,
  title,
  detail,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  detail: string;
}) {
  return (
    <label
      className={`flex cursor-pointer flex-col rounded-xl border-2 p-3 transition-colors ${
        checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
      }`}
    >
      <span className="flex items-center gap-2">
        <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="accent-primary" />
        <span className="font-medium">{title}</span>
      </span>
      <span className="mt-1 pl-6 text-xs text-muted-foreground">{detail}</span>
    </label>
  );
}

export function FinalYearApplyForm() {
  const [track, setTrack] = useState<FyiTrackId>("java");
  const [mode, setMode] = useState<FyiModeId>("online");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [started, setStarted] = useState(false);

  const selectedTrack = FYI_TRACKS[track];
  const selectedMode = FYI_MODES[mode];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const email = String(fd.get("email") || "").trim();
    const college = String(fd.get("college") || "").trim();
    const degree = String(fd.get("degree") || "").trim();
    const passingYear = String(fd.get("passingYear") || "").trim();

    const next: Record<string, string> = {};
    if (name.length < 2) next.name = "Enter your name.";
    if (!/^\d{10}$/.test(phone)) next.phone = "Enter a 10-digit mobile number.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email, or leave it empty.";
    if (!degree) next.degree = "Select your degree.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    setFormError(null);
    const metaEventId = newMetaEventId();
    const { utmSource, utmMedium, utmCampaign, utmContent, utmTerm } = readUtmParams();
    try {
      const message = [
        `Application: ${FYI_PROGRAM.brand} (Final Year Internship, ${FYI_PROGRAM.duration})`,
        `Track: ${selectedTrack.name}`,
        `Mode: ${selectedMode.label} (${formatInr(selectedMode.fee)})`,
        `Degree: ${degree}`,
        college ? `College: ${college}` : null,
        passingYear ? `Passing year: ${passingYear}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const result = await submitLead({
        name,
        email,
        phone,
        course: selectedTrack.leadCourse,
        modePreference: selectedMode.leadMode,
        experienceLevel: "Fresher",
        message,
        honeypot: String(fd.get("website") || ""),
        source: "final_year_internship",
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        analyticsDistinctId: getAnalyticsDistinctId(),
        currentPath: window.location.pathname,
        referrer: document.referrer || undefined,
        meta: {
          eventId: metaEventId,
          eventName: "Lead",
          contentName: "Final Year Internship",
          contentCategory: selectedTrack.leadCourse,
          sourceUrl: window.location.href,
        },
      });

      if (!result.success) {
        setFormError(result.message || "Something went wrong. Please try again.");
        if (result.errors) {
          const flat: Record<string, string> = {};
          for (const [k, v] of Object.entries(result.errors)) if (Array.isArray(v) && v[0]) flat[k] = v[0];
          setErrors(flat);
        }
        captureAnalyticsEvent("final_year_internship_apply_failed", { track, mode });
        return;
      }
      captureAnalyticsEvent("final_year_internship_applied", {
        track,
        mode,
        degree,
        has_email: Boolean(email),
      });
      trackMetaPixelEvent(
        "Lead",
        { content_name: "Final Year Internship", content_category: selectedTrack.leadCourse },
        metaEventId,
      );
      setDone(true);
    } catch {
      setFormError("We couldn't reach the server. Please call or WhatsApp +91 9850 678451.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="p-6 text-center" role="status">
        <p className="text-xl font-semibold">Thank you, your application is in.</p>
        <p className="mt-2 text-muted-foreground">
          A counsellor will call you, usually the same working day, to confirm your batch and fee for{" "}
          {selectedTrack.short} ({selectedMode.label}). If your college has an internship format, keep it handy for
          that call.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onFocus={() => {
        if (!started) {
          setStarted(true);
          captureAnalyticsEvent("final_year_internship_form_started", {});
        }
      }}
      className="space-y-5 p-5 md:p-6"
      noValidate
    >
      {/* Honeypot: hidden from people, filled by bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium">Specialisation (both AI-assisted)</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(FYI_TRACKS) as FyiTrackId[]).map((id) => (
            <Choice
              key={id}
              name="track"
              value={id}
              checked={track === id}
              onChange={() => setTrack(id)}
              title={`${FYI_TRACKS[id].short} + GenAI`}
              detail={FYI_TRACKS[id].stackLine}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium">Training mode</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(FYI_MODES) as FyiModeId[]).map((id) => (
            <Choice
              key={id}
              name="mode"
              value={id}
              checked={mode === id}
              onChange={() => setMode(id)}
              title={`${FYI_MODES[id].label} · ${formatInr(FYI_MODES[id].fee)}`}
              detail={id === "online" ? "Live classes from anywhere in India" : "At our Kothrud, Pune centre"}
            />
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="fyi-name">Full name *</Label>
          <Input id="fyi-name" name="name" autoComplete="name" required aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fyi-phone">Mobile (WhatsApp) *</Label>
          <Input
            id="fyi-phone"
            name="phone"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={14}
            required
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fyi-email">Email</Label>
          <Input id="fyi-email" name="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fyi-college">College / university</Label>
          <Input id="fyi-college" name="college" autoComplete="organization" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fyi-degree">Degree *</Label>
          <select id="fyi-degree" name="degree" className={SELECT_CLASS} defaultValue="" required aria-invalid={Boolean(errors.degree)}>
            <option value="">Select…</option>
            {DEGREES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {errors.degree && <p className="text-xs text-red-600">{errors.degree}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fyi-year">Passing year</Label>
          <select id="fyi-year" name="passingYear" className={SELECT_CLASS} defaultValue={String(FYI_BATCH_YEAR)}>
            {PASSING_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 px-4 py-3" aria-live="polite">
        <div>
          <p className="text-xs text-muted-foreground">Program fee</p>
          <p className="text-sm font-medium">
            {selectedTrack.short} + GenAI · {selectedMode.label}
          </p>
        </div>
        <p className="text-2xl font-bold tabular-nums">{formatInr(selectedMode.fee)}</p>
      </div>

      {formError && (
        <p className="text-sm text-red-600" role="alert">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground shadow-md transition hover:-translate-y-0.5 hover:bg-secondary/90 disabled:translate-y-0 disabled:opacity-60"
      >
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {pending ? "Sending…" : "Apply now"}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        No payment now. We use your details only to contact you about this program. See our{" "}
        <a href="/privacy-policy" className="underline">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
