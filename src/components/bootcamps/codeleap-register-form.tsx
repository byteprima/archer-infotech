"use client";

/**
 * Register-interest form for CodeLeap 2027, shown on the page itself.
 *
 * It goes through submitLead like every other website enquiry, so a
 * registration lands in the Leads CRM with an ENQ reference, raises the
 * new-lead alert and joins the normal NEW → CONTACTED → … pipeline. No
 * parallel CRM and no schema change: the CodeLeap-specific answers (stream,
 * exam status, branch, track, variant, start, budget, contact channel, who
 * filled it in, guardian consent) are folded into `message` as labelled
 * lines, the same way the final-year internship form does it.
 *
 * Privacy: analytics events carry only the programme choices (track,
 * variant, mode), never name, phone or email. Nothing personal goes into the
 * URL. Marks and ID numbers are deliberately not asked for.
 *
 * Minors: most applicants are 17. When the student fills the form and says
 * they are under 18, a parent/guardian consent tick becomes required. The
 * DPDP Act 2023 obligations for children's data must be confirmed by the
 * owner before release; this is a safe default, not a legal sign-off.
 */

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitLead } from "@/lib/actions/leads";
import { readUtmParams } from "@/lib/leads/utm";
import { captureAnalyticsEvent, getAnalyticsDistinctId } from "@/lib/posthog/client";
import { trackMetaPixelEvent, newMetaEventId } from "@/lib/meta-pixel/client";
import { approvedElectives, approvedVariants, codeleap2027 as cl, formatInr } from "@/data/codeleap-2027";

/**
 * Clicking any element with this attribute preselects that track in the form.
 * Not exported: a constant imported from a "use client" module into a server
 * component arrives as a client reference, not a string, so the page writes
 * the attribute name out itself.
 */
const TRACK_ATTR = "data-codeleap-track";

const STREAMS = ["Science (PCM)", "Science (PCB)", "Science (PCMB)", "Commerce", "Arts", "Other"] as const;
const EXAM_STATUS = [
  "Appearing for HSC in 2027",
  "HSC done, waiting for CET / JEE results",
  "Admission process under way",
  "Other",
] as const;
const BRANCHES = [
  "BE / B.Tech: Computer / IT / AI",
  "BE / B.Tech: another branch",
  "BCA",
  "BCS / B.Sc Computer Science",
  "B.Sc IT",
  "Not decided yet",
] as const;
const START = [
  "As soon as HSC exams end",
  "After CET / JEE",
  "Tell me when dates are announced",
  "Not sure yet",
] as const;
const BUDGET = ["Up to ₹3,000", "₹3,000 to ₹8,000", "₹8,000 to ₹12,000", "Prefer to discuss"] as const;
const CHANNELS = ["WhatsApp", "Phone call", "Email"] as const;
const MODES = ["Classroom (Kothrud, Pune)", "Live online", "No preference"] as const;

const SELECT_CLASS =
  "h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-[invalid=true]:border-red-500";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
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
      className={SELECT_CLASS}
      {...(value !== undefined ? { value, onChange: (e) => onChange?.(e.target.value) } : { defaultValue: "" })}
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

function modeForVariant(variantId: string): string | null {
  const v = approvedVariants.find((x) => x.id === variantId);
  if (!v) return null;
  return v.mode === "Online" ? "Live online" : "Classroom (Kothrud, Pune)";
}

export function CodeLeapRegisterForm() {
  const [filledBy, setFilledBy] = useState<"student" | "parent">("student");
  const [under18, setUnder18] = useState(true);
  const [track, setTrack] = useState("");
  const [variant, setVariant] = useState("");
  const [mode, setMode] = useState("");
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const started = useRef(false);
  const succeeded = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  // "I'm interested in …" buttons elsewhere on the page preselect the track.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest?.(`[${TRACK_ATTR}]`);
      const id = el?.getAttribute(TRACK_ATTR);
      if (id && approvedElectives.some((x) => x.id === id)) setTrack(id);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const needsGuardian = filledBy === "student" && under18;
  const chosenVariant = approvedVariants.find((v) => v.id === variant);
  const variantOptions = [
    ...approvedVariants.map((v) => ({
      value: v.id,
      label: `${v.name} · ${v.hours}h / ${v.days} days · ${v.mode} · ${formatInr(v.feeInr)}`,
    })),
    { value: "help", label: "Help me choose" },
  ];
  const trackOptions = [
    ...approvedElectives.map((e) => ({ value: e.id, label: e.name })),
    { value: "unsure", label: "Not sure yet" },
  ];

  function onVariantChange(v: string) {
    setVariant(v);
    const m = modeForVariant(v);
    if (m) setMode(m);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || succeeded.current) return;
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) || "").trim();
    const name = get("name");
    const phone = get("phone").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const email = get("email");
    const channel = get("channel");
    const stream = get("stream");
    const examStatus = get("examStatus");
    const branch = get("branch");
    const start = get("start");
    const budget = get("budget");
    const consent = fd.get("consent") === "on";
    const guardian = fd.get("guardianConsent") === "on";

    const next: Record<string, string> = {};
    if (name.length < 2) next.name = "Enter the student's name.";
    if (!/^\d{10}$/.test(phone)) next.phone = "Enter a 10-digit mobile number.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email, or leave it empty.";
    if (channel === "Email" && !email) next.email = "Add an email, or pick another way to reach you.";
    if (!stream) next.stream = "Select the HSC stream.";
    if (!examStatus) next.examStatus = "Select where you are now.";
    if (!track) next.track = "Pick a track, or choose “Not sure yet”.";
    if (!consent) next.consent = "Please agree so that we can contact you.";
    if (needsGuardian && !guardian) next.guardianConsent = "A parent or guardian needs to agree for students under 18.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setPending(true);
    setFormError(null);
    const trackName = trackOptions.find((t) => t.value === track)?.label ?? "Not sure yet";
    const variantLabel = chosenVariant
      ? `${chosenVariant.name} (${chosenVariant.hours}h, ${chosenVariant.mode}, ${formatInr(chosenVariant.feeInr)})`
      : "Help me choose";
    const eventProps = { track, variant: variant || "help", mode: mode || "none" };
    const metaEventId = newMetaEventId();
    const { utmSource, utmMedium, utmCampaign, utmContent, utmTerm } = readUtmParams();

    const message = [
      `Register interest: CodeLeap ${cl.year}`,
      `Filled in by: ${filledBy === "student" ? "Student" : "Parent / guardian"}`,
      filledBy === "student" ? `Under 18: ${under18 ? "Yes" : "No"}` : null,
      needsGuardian ? "Parent / guardian consent: Yes" : null,
      `Preferred contact: ${channel || "Not specified"}`,
      `HSC stream: ${stream}`,
      `Exam status: ${examStatus}`,
      branch ? `Intended degree / branch: ${branch}` : null,
      `Track: ${trackName}`,
      `Variant: ${variantLabel}`,
      mode ? `Mode: ${mode}` : null,
      start ? `Start preference: ${start}` : null,
      budget ? `Budget: ${budget}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = await submitLead({
        name,
        email,
        phone,
        course: `CodeLeap Bootcamp ${cl.year}`,
        modePreference: mode.startsWith("Classroom") ? "Offline" : mode === "Live online" ? "Online" : "No preference",
        experienceLevel: "Fresher",
        message,
        honeypot: get("website"),
        source: "codeleap_2027",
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
          contentName: `CodeLeap ${cl.year}`,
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
        captureAnalyticsEvent("enquiry_submit_error", { ...eventProps, bootcamp_slug: "codeleap", reason: "rejected" });
        return;
      }
      if (!succeeded.current) {
        succeeded.current = true;
        captureAnalyticsEvent("enquiry_submit_success", { ...eventProps, bootcamp_slug: "codeleap" });
        trackMetaPixelEvent("Lead", { content_name: `CodeLeap ${cl.year}`, content_category: "Bootcamp" }, metaEventId);
      }
      setReference(result.reference ?? null);
      setDone(true);
    } catch {
      setFormError(`We couldn't reach the server. Please try again, or call / WhatsApp ${cl.contact.phone}.`);
      captureAnalyticsEvent("enquiry_submit_error", { ...eventProps, bootcamp_slug: "codeleap", reason: "network" });
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="p-6 text-center md:p-10" role="status" aria-live="polite">
        <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-accent" aria-hidden="true" />
        <p className="text-xl font-bold">Thank you. Your interest in CodeLeap {cl.year} is registered.</p>
        {reference && (
          <p className="mt-3 text-sm">
            Your reference: <span className="rounded-md bg-muted px-2 py-1 font-mono font-semibold">{reference}</span>
          </p>
        )}
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          A counsellor will contact you, usually within one working day, to help choose a track and variant. We will
          also tell you as soon as {cl.year} batch dates are confirmed. Nothing is payable now.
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
          captureAnalyticsEvent("enquiry_form_started", { bootcamp_slug: "codeleap" });
        }
      }}
      className="relative space-y-6 p-5 md:p-8"
      noValidate
      aria-describedby="cl-form-note"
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

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold">Who is filling this in?</legend>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["student", "I am the student"],
              ["parent", "I am a parent / guardian"],
            ] as const
          ).map(([v, l]) => (
            <label
              key={v}
              className={`flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50 ${
                filledBy === v ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
              }`}
            >
              <input
                type="radio"
                name="filledBy"
                value={v}
                checked={filledBy === v}
                onChange={() => setFilledBy(v)}
                className="accent-primary"
              />
              {l}
            </label>
          ))}
        </div>
        {filledBy === "student" && (
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="under18"
              checked={under18}
              onChange={(e) => setUnder18(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            I am under 18
          </label>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="cl-name" label="Student's full name *" error={errors.name}>
          <Input
            id="cl-name"
            name="name"
            autoComplete={filledBy === "student" ? "name" : "off"}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "cl-name-error" : undefined}
          />
        </Field>
        <Field id="cl-phone" label="Mobile number *" error={errors.phone}>
          <Input
            id="cl-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={14}
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "cl-phone-error" : undefined}
          />
        </Field>
        <Field id="cl-email" label="Email (optional)" error={errors.email}>
          <Input
            id="cl-email"
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "cl-email-error" : undefined}
          />
        </Field>
        <Field id="cl-channel" label="Best way to reach you">
          <Select id="cl-channel" name="channel" options={CHANNELS} placeholder="Any" />
        </Field>
        <Field id="cl-stream" label="HSC stream *" error={errors.stream}>
          <Select id="cl-stream" name="stream" options={STREAMS} error={errors.stream} />
        </Field>
        <Field id="cl-exam" label="Where are you now? *" error={errors.examStatus}>
          <Select id="cl-exam" name="examStatus" options={EXAM_STATUS} error={errors.examStatus} />
        </Field>
        <Field id="cl-branch" label="Intended degree / branch">
          <Select id="cl-branch" name="branch" options={BRANCHES} />
        </Field>
        <Field id="cl-track" label="Elective track *" error={errors.track}>
          <Select id="cl-track" name="track" options={trackOptions} value={track} onChange={setTrack} error={errors.track} />
        </Field>
        <Field id="cl-variant" label="Programme length">
          <Select
            id="cl-variant"
            name="variant"
            options={variantOptions}
            value={variant}
            onChange={onVariantChange}
            placeholder="Help me choose"
          />
        </Field>
        <Field id="cl-mode" label="Mode">
          <Select id="cl-mode" name="mode" options={MODES} value={mode} onChange={setMode} placeholder="No preference" />
        </Field>
        <Field id="cl-start" label="When would you like to start?">
          <Select id="cl-start" name="start" options={START} />
        </Field>
        <Field id="cl-budget" label="Budget (optional)">
          <Select id="cl-budget" name="budget" options={BUDGET} placeholder="Prefer not to say" />
        </Field>
      </div>

      {chosenVariant && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 px-4 py-3"
          aria-live="polite"
        >
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">You picked</p>
            <p className="text-sm font-medium">
              {chosenVariant.name} · {chosenVariant.hours} hours over {chosenVariant.days} days · {chosenVariant.mode}
            </p>
          </div>
          <p className="text-2xl font-bold tabular-nums">{formatInr(chosenVariant.feeInr)}</p>
        </div>
      )}

      <div className="space-y-3">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="consent"
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "cl-consent-error" : undefined}
          />
          <span>
            I agree that Archer Infotech may contact me by phone, WhatsApp or email about CodeLeap {cl.year}. *
          </span>
        </label>
        {errors.consent && (
          <p id="cl-consent-error" className="pl-7 text-xs text-red-600">
            {errors.consent}
          </p>
        )}
        {needsGuardian && (
          <>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                name="guardianConsent"
                className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                aria-invalid={Boolean(errors.guardianConsent)}
                aria-describedby={errors.guardianConsent ? "cl-guardian-error" : undefined}
              />
              <span>My parent or guardian knows about this enquiry and agrees to it. *</span>
            </label>
            {errors.guardianConsent && (
              <p id="cl-guardian-error" className="pl-7 text-xs text-red-600">
                {errors.guardianConsent}
              </p>
            )}
          </>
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
        {pending ? "Sending…" : "Register interest"}
      </button>

      <p id="cl-form-note" className="text-center text-xs text-muted-foreground">
        No payment now. We don&apos;t ask for marks or ID documents, and we use these details only to contact you about
        CodeLeap. See our{" "}
        <a href="/privacy-policy" className="underline">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
