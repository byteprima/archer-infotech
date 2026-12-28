"use client";

/**
 * Registration form for a CareerCode Foundational Track course.
 *
 * Same route into the Leads CRM as every other website enquiry: submitLead,
 * an ENQ reference, the new-lead alert and the normal pipeline. No schema
 * change. The course-specific answers (year, branch, college, mode, batch
 * preference, contact channel) are folded into `message` as labelled lines,
 * the way the CodeLeap and final-year internship forms do it.
 *
 * Privacy: analytics events carry only programme choices (course, year,
 * mode), never name, phone, email or college. Nothing personal goes into the
 * URL. Marks and ID numbers are not asked for.
 *
 * Audience: second, third and final-year engineering students, so 18+ in
 * practice. Unlike CodeLeap there is no guardian-consent step.
 */

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitLead } from "@/lib/actions/leads";
import { readUtmParams } from "@/lib/leads/utm";
import { captureAnalyticsEvent, getAnalyticsDistinctId } from "@/lib/posthog/client";
import { trackMetaPixelEvent, newMetaEventId } from "@/lib/meta-pixel/client";
import { FOUNDATION_FEE, FOUNDATION_MODE, FOUNDATION_YEARS, foundationCourses } from "@/data/careercode-foundations";
import { siteConfig } from "@/data/site-config";

const BRANCHES = [
  "Computer Engineering / CSE",
  "Information Technology",
  "AI & Data Science",
  "AI & Machine Learning",
  "E&TC / Electronics",
  "Another engineering branch",
  "BCA / B.Sc Computer Science",
] as const;
const MODES = ["Classroom (Kothrud, Pune)", "Live online", "No preference"] as const;
const BATCHES = ["Weekday evenings", "Weekends", "Either is fine"] as const;
const CHANNELS = ["WhatsApp", "Phone call", "Email"] as const;

/**
 * Clicking any element with this attribute preselects that course in the
 * form (the "Register" buttons on the Foundational Track cards). Written out
 * by the server component too, so it stays a plain string there.
 */
const COURSE_ATTR = "data-careercode-course";

const SELECT_CLASS =
  "h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-[invalid=true]:border-red-500";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function Select({
  id,
  name,
  options,
  error,
  value,
  onChange,
  placeholder = "Select…",
}: {
  id: string;
  name: string;
  options: readonly string[] | { value: string; label: string }[];
  error?: string;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
}) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <select
      id={id}
      name={name}
      {...(value !== undefined ? { value, onChange: (e) => onChange?.(e.target.value) } : { defaultValue: "" })}
      className={SELECT_CLASS}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <option value="">{placeholder}</option>
      {opts.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export interface ExtraCourseOption {
  value: string;
  label: string;
  shortName: string;
}

export function CareerCodeFoundationRegisterForm({
  courseSlug,
  extraOptions = [],
}: {
  courseSlug: string;
  /** More choices after the six foundation courses, e.g. the specialisation tracks. */
  extraOptions?: ExtraCourseOption[];
}) {
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const started = useRef(false);
  const succeeded = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [course, setCourse] = useState(courseSlug);

  const allOptions: ExtraCourseOption[] = [
    ...foundationCourses.map((c) => ({ value: c.slug, label: c.name, shortName: c.shortName })),
    ...extraOptions,
  ];
  const courseOptions = allOptions.map(({ value, label }) => ({ value, label }));
  const allSlugs = allOptions.map((o) => o.value).join("|");
  // Foundation courses run in hybrid mode only, at one fixed fee.
  const isFoundation = !course || foundationCourses.some((c) => c.slug === course);

  // "Register" buttons on the course cards preselect their course.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest?.(`[${COURSE_ATTR}]`);
      const slug = el?.getAttribute(COURSE_ATTR);
      if (slug && allSlugs.split("|").includes(slug)) setCourse(slug);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [allSlugs]);


  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || succeeded.current) return;
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) || "").trim();
    const name = get("name");
    const phone = get("phone").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const email = get("email");
    const year = get("year");
    const branch = get("branch");
    const college = get("college");
    const mode = get("mode");
    const batch = get("batch");
    const channel = get("channel");
    const consent = fd.get("consent") === "on";

    const next: Record<string, string> = {};
    if (name.length < 2) next.name = "Enter your full name.";
    if (!/^\d{10}$/.test(phone)) next.phone = "Enter a 10-digit mobile number.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email, or leave it empty.";
    if (channel === "Email" && !email) next.email = "Add an email, or pick another way to reach you.";
    if (!course) next.course = "Pick a course.";
    if (!year) next.year = "Select your current year.";
    if (!branch) next.branch = "Select your branch.";
    if (!consent) next.consent = "Please agree so that we can contact you.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setPending(true);
    setFormError(null);
    const chosen = allOptions.find((c) => c.value === course);
    const courseName = chosen?.label ?? course;
    const eventProps = { course_slug: course, year, mode: mode || "none" };
    const metaEventId = newMetaEventId();
    const { utmSource, utmMedium, utmCampaign, utmContent, utmTerm } = readUtmParams();

    const message = [
      `Register: CareerCode — ${courseName}`,
      `Current year: ${year}`,
      `Branch: ${branch}`,
      college ? `College: ${college}` : null,
      mode ? `Mode: ${mode}` : null,
      batch ? `Batch preference: ${batch}` : null,
      `Preferred contact: ${channel || "Not specified"}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = await submitLead({
        name,
        email,
        phone,
        course: `CareerCode — ${chosen?.shortName ?? course}`,
        modePreference: mode === FOUNDATION_MODE ? "Hybrid" : mode.startsWith("Classroom") ? "Offline" : mode === "Live online" ? "Online" : "No preference",
        experienceLevel: "Fresher",
        message,
        honeypot: get("website"),
        source: "careercode_foundations",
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
          contentName: `CareerCode — ${chosen?.shortName ?? course}`,
          contentCategory: "Bootcamp",
          sourceUrl: window.location.origin + window.location.pathname,
        },
      });

      if (!result.success) {
        setFormError(result.message === "Validation failed" ? "Please check the highlighted fields." : result.message);
        if (result.errors) {
          const flat: Record<string, string> = {};
          for (const [k, v] of Object.entries(result.errors)) if (Array.isArray(v) && v[0]) flat[k] = v[0];
          setErrors(flat);
        }
        captureAnalyticsEvent("enquiry_submit_error", { ...eventProps, bootcamp_slug: "careercode", reason: "rejected" });
        return;
      }
      if (!succeeded.current) {
        succeeded.current = true;
        captureAnalyticsEvent("enquiry_submit_success", { ...eventProps, bootcamp_slug: "careercode" });
        trackMetaPixelEvent(
          "Lead",
          { content_name: `CareerCode — ${chosen?.shortName ?? course}`, content_category: "Bootcamp" },
          metaEventId
        );
      }
      setReference(result.reference ?? null);
      setDone(true);
    } catch {
      setFormError(`We couldn't reach the server. Please try again, or call / WhatsApp ${siteConfig.contact.phone}.`);
      captureAnalyticsEvent("enquiry_submit_error", { ...eventProps, bootcamp_slug: "careercode", reason: "network" });
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="p-6 text-center md:p-10" role="status" aria-live="polite">
        <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-accent" aria-hidden="true" />
        <p className="text-xl font-bold">Thank you. Your registration is received.</p>
        {reference && (
          <p className="mt-3 text-sm">
            Your reference:{" "}
            <span className="rounded-md bg-muted px-2 py-1 font-mono font-semibold">{reference}</span>
          </p>
        )}
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          A counsellor will contact you, usually within one working day, with the next batch dates, timings and fee.
          Nothing is payable now.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onFocus={() => {
        if (!started.current) {
          started.current = true;
          captureAnalyticsEvent("enquiry_form_started", { bootcamp_slug: "careercode", course_slug: courseSlug });
        }
      }}
      className="relative space-y-5 p-5 md:p-8"
      noValidate
      aria-describedby="ccf-form-note"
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

      <Field id="ccf-course" label="Course *" error={errors.course}>
        <Select
          id="ccf-course"
          name="course"
          options={courseOptions}
          value={course}
          onChange={setCourse}
          error={errors.course}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ccf-name" label="Full name *" error={errors.name}>
          <Input
            id="ccf-name"
            name="name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "ccf-name-error" : undefined}
          />
        </Field>
        <Field id="ccf-phone" label="Mobile number *" error={errors.phone}>
          <Input
            id="ccf-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="10-digit number"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "ccf-phone-error" : undefined}
          />
        </Field>
        <Field id="ccf-email" label="Email" error={errors.email}>
          <Input
            id="ccf-email"
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "ccf-email-error" : undefined}
          />
        </Field>
        <Field id="ccf-year" label="Current year *" error={errors.year}>
          <Select id="ccf-year" name="year" options={FOUNDATION_YEARS} error={errors.year} />
        </Field>
        <Field id="ccf-branch" label="Branch *" error={errors.branch}>
          <Select id="ccf-branch" name="branch" options={BRANCHES} error={errors.branch} />
        </Field>
        <Field id="ccf-college" label="College">
          <Input id="ccf-college" name="college" autoComplete="organization" placeholder="Optional" />
        </Field>
        {isFoundation ? (
          <Field id="ccf-mode" label="Mode and fee">
            <input type="hidden" name="mode" value={FOUNDATION_MODE} />
            <p id="ccf-mode" className="flex h-10 items-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 text-sm text-slate-700">
              {FOUNDATION_MODE} (classroom and online), {FOUNDATION_FEE}
            </p>
          </Field>
        ) : (
          <Field id="ccf-mode" label="Mode">
            <Select id="ccf-mode" name="mode" options={MODES} />
          </Field>
        )}
        <Field id="ccf-batch" label="Batch preference">
          <Select id="ccf-batch" name="batch" options={BATCHES} />
        </Field>
        <Field id="ccf-channel" label="Best way to reach you">
          <Select id="ccf-channel" name="channel" options={CHANNELS} />
        </Field>
      </div>

      <div className="space-y-2">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="consent"
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "ccf-consent-error" : undefined}
          />
          <span>I agree that Archer Infotech may contact me by phone, WhatsApp or email about this course. *</span>
        </label>
        {errors.consent && (
          <p id="ccf-consent-error" className="pl-7 text-xs text-red-600">
            {errors.consent}
          </p>
        )}
      </div>

      {formError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground shadow-md transition hover:bg-secondary/90 disabled:opacity-60 motion-safe:hover:-translate-y-0.5"
      >
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? "Sending…" : "Register now"}
      </button>

      <p id="ccf-form-note" className="text-center text-xs text-muted-foreground">
        No payment now. We use these details only to contact you about this course. See our{" "}
        <a href="/privacy-policy" className="underline">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
