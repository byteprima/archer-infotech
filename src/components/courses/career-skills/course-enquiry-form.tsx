"use client";

/**
 * Course-specific enquiry for the Career & Employability Skills pages.
 *
 * Preselects the page's course; the visitor can switch to the companion or
 * both. The choice is kept across validation errors and retries. Success is
 * shown only after the server accepts the lead, and a submission in flight
 * cannot be sent twice. Analytics carry the course ID and nothing personal.
 */

import { useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitCareerSkillsEnquiry } from "@/lib/actions/career-skills-enquiry";
import { readUtmParams } from "@/lib/leads/utm";
import { captureAnalyticsEvent, getAnalyticsDistinctId } from "@/lib/posthog/client";

const SELECT =
  "h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-[invalid=true]:border-red-500";

const STATUSES = ["Student", "Fresher", "Working professional"] as const;
const MODES = [
  { value: "No preference", label: "No preference" },
  { value: "Classroom", label: "Classroom (Kothrud, Pune)" },
  { value: "Online", label: "Live online" },
] as const;

export interface EnquiryCourseOption {
  id: string;
  label: string;
}

export function CareerSkillsEnquiryForm({
  courseId,
  options,
  phone,
}: {
  courseId: string;
  options: EnquiryCourseOption[];
  phone: string;
}) {
  const [course, setCourse] = useState(courseId);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ reference?: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const started = useRef(false);
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current || done) return;
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const name = get("name");
    const phoneDigits = get("phone").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const email = get("email");
    const status = get("status");
    const mode = get("mode") || "No preference";
    const consent = fd.get("contactConsent") === "on";

    const next: Record<string, string> = {};
    if (name.length < 2) next.name = "Enter your name.";
    if (!/^\d{10}$/.test(phoneDigits)) next.phone = "Enter a 10-digit mobile number.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email, or leave it empty.";
    if (!status) next.status = "Select your current status.";
    if (!consent) next.contactConsent = "Please agree so that we can contact you.";
    setErrors(next);
    if (Object.keys(next).length) {
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }

    inFlight.current = true;
    setPending(true);
    setFormError(null);
    const utm = readUtmParams();
    try {
      const result = await submitCareerSkillsEnquiry({
        courseId: course,
        name,
        phone: phoneDigits,
        email,
        status: status as (typeof STATUSES)[number],
        mode: mode as (typeof MODES)[number]["value"],
        contactConsent: true,
        honeypot: get("website"),
        ...utm,
        currentPath: window.location.pathname,
        referrer: document.referrer || undefined,
        analyticsDistinctId: getAnalyticsDistinctId(),
      });
      if (!result.success) {
        const flat: Record<string, string> = {};
        for (const [k, v] of Object.entries(result.errors ?? {})) if (Array.isArray(v) && v[0]) flat[k] = v[0];
        setErrors(flat);
        setFormError(result.message || "Something went wrong. Please try again.");
        captureAnalyticsEvent("course_enquiry_failed", { course_id: course, reason: "rejected" });
        return;
      }
      captureAnalyticsEvent("course_enquiry_submitted", { course_id: course, location: "course_enquiry_form" });
      setDone({ reference: result.reference });
    } catch {
      setFormError(`We couldn't reach the server. Please try again, or call ${phone}.`);
      captureAnalyticsEvent("course_enquiry_failed", { course_id: course, reason: "network" });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="p-6 text-center md:p-10" role="status" aria-live="polite">
        <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-accent" aria-hidden="true" />
        <p className="text-xl font-bold">Thank you. Your enquiry has been received.</p>
        {done.reference && (
          <p className="mt-3 text-sm">
            Your reference: <span className="rounded-md bg-muted px-2 py-1 font-mono font-semibold">{done.reference}</span>
          </p>
        )}
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          A counsellor will contact you, usually within one working day, with fees and upcoming batch timings.
        </p>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`ce-${k}-error`} className="text-xs text-red-600">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: string) => ({
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `ce-${k}-error` : undefined,
  });

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="relative space-y-5 p-5 md:p-8"
      onFocus={() => {
        if (!started.current) {
          started.current = true;
          captureAnalyticsEvent("course_enquiry_started", { course_id: courseId });
        }
      }}
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="ce-course">Course</Label>
        <select id="ce-course" name="courseId" className={SELECT} value={course} onChange={(e) => setCourse(e.target.value)}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="ce-name">Full name *</Label>
          <Input id="ce-name" name="name" autoComplete="name" required {...aria("name")} />
          {err("name")}
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="ce-phone">Mobile number *</Label>
          <Input id="ce-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} required {...aria("phone")} />
          {err("phone")}
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="ce-email">Email (optional)</Label>
          <Input id="ce-email" name="email" type="email" autoComplete="email" {...aria("email")} />
          {err("email")}
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="ce-status">I am a *</Label>
          <select id="ce-status" name="status" className={SELECT} defaultValue="" {...aria("status")}>
            <option value="">Select…</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {err("status")}
        </div>
        <div className="min-w-0 space-y-1.5 sm:col-span-2">
          <Label htmlFor="ce-mode">Preferred mode</Label>
          <select id="ce-mode" name="mode" className={SELECT} defaultValue="No preference">
            {MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="contactConsent" className="mt-0.5 h-4 w-4 shrink-0 accent-primary" {...aria("contactConsent")} />
          <span>I agree that Archer Infotech may contact me by phone, WhatsApp or email about this enquiry. *</span>
        </label>
        {errors.contactConsent && (
          <p id="ce-contactConsent-error" className="pl-7 text-xs text-red-600">
            {errors.contactConsent}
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
        className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground shadow-md transition hover:bg-secondary/90 disabled:opacity-60"
      >
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? "Sending…" : "Enquire about fees and batches"}
      </button>
      <p className="text-center text-xs text-muted-foreground">
        No payment now. We use these details only to reply to this enquiry. See our{" "}
        <a href="/privacy-policy" className="underline">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
