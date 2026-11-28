"use client";

/**
 * P5-17 — Newsletter signup form.
 *
 * Email plus an optional WhatsApp number, saved to the newsletter list
 * (`subscribeNewsletter`), not to leads: wanting the monthly email is not a
 * course enquiry, so it must not inflate lead counts or reach a counsellor.
 * The placement key says where on the site they signed up.
 */
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeNewsletter } from "@/lib/actions/newsletter";
import { trackMetaPixelEvent, newMetaEventId } from "@/lib/meta-pixel/client";

interface NewsletterSignupFormProps {
  /** Stable placement key for analytics, e.g. "footer" / "blog-inline" / "homepage". */
  placement: string;
  /** Compact (footer) or banner (inline/homepage) visual treatment. */
  variant?: "compact" | "banner";
  /** Optional override of the headline copy. */
  headline?: string;
  /** Optional override of the subhead copy. */
  subhead?: string;
}

export function NewsletterSignupForm({
  placement,
  variant = "compact",
  headline = "Pune IT careers — monthly briefing",
  subhead = "One email a month with the most actionable Pune IT hiring + salary updates. Free, unsubscribe anytime.",
}: NewsletterSignupFormProps) {
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setErrorMsg(null);
    startTransition(async () => {
      const email = String(formData.get("email") ?? "").trim();
      if (!email || !email.includes("@")) {
        setErrorMsg("Please enter a valid email address.");
        return;
      }
      // Shared dedup id for the browser pixel + server Conversions API event.
      const metaEventId = newMetaEventId();
      const whatsapp = String(formData.get("whatsapp") ?? "").trim();
      const result = await subscribeNewsletter({
        email,
        whatsapp,
        placement,
        honeypot: String(formData.get("company") ?? ""),
        currentPath: window.location.pathname,
        meta: {
          eventId: metaEventId,
          eventName: "Subscribe",
          contentName: `Newsletter: ${placement}`,
          sourceUrl: window.location.href,
        },
      });
      if (result.success) {
        trackMetaPixelEvent(
          "Subscribe",
          { content_name: `Newsletter: ${placement}` },
          metaEventId,
        );
        setSuccess(true);
      } else {
        setErrorMsg(result.message || "Something went wrong. Please try again.");
      }
    });
  }

  if (success) {
    if (variant === "banner") {
      return (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-6 text-center">
          <h3 className="font-semibold text-primary mb-1">
            ✓ You&apos;re subscribed.
          </h3>
          <p className="text-sm text-muted-foreground">
            We&apos;ll email you the next briefing. Check your inbox for a
            confirmation in a minute.
          </p>
        </div>
      );
    }
    return (
      <p className="text-sm text-secondary-bright font-medium">
        ✓ Subscribed. We&apos;ll email you the next briefing.
      </p>
    );
  }

  if (variant === "banner") {
    return (
      <div className="rounded-xl border bg-card p-6 md:p-8">
        <h3 className="font-semibold text-lg mb-1">{headline}</h3>
        <p className="text-sm text-muted-foreground mb-4">{subhead}</p>
        <form
          action={handleSubmit}
          className="flex flex-col sm:flex-row gap-2"
          noValidate
        >
          <Input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            disabled={isPending}
            className="flex-grow"
            aria-label="Email address for newsletter subscription"
          />
          <Input
            type="tel"
            name="whatsapp"
            inputMode="tel"
            autoComplete="tel"
            placeholder="WhatsApp no. (optional)"
            disabled={isPending}
            className="sm:w-52"
            aria-label="WhatsApp number (optional)"
          />
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <Button type="submit" disabled={isPending} className="sm:w-auto">
            {isPending ? "Subscribing…" : "Subscribe (free)"}
          </Button>
        </form>
        {errorMsg && (
          <p className="text-xs text-destructive mt-2" role="alert">
            {errorMsg}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          One email per month. No spam. Unsubscribe anytime.
        </p>
      </div>
    );
  }

  // Compact (footer-friendly) variant.
  return (
    <form
      action={handleSubmit}
      className="flex flex-col gap-2"
      noValidate
    >
      <Input
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        disabled={isPending}
        aria-label="Email address for newsletter subscription"
        className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
      />
      <Input
        type="tel"
        name="whatsapp"
        inputMode="tel"
        autoComplete="tel"
        placeholder="WhatsApp no. (optional)"
        disabled={isPending}
        aria-label="WhatsApp number (optional)"
        className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
      />
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <Button
        type="submit"
        disabled={isPending}
        size="sm"
        className="bg-secondary hover:bg-secondary/90"
      >
        {isPending ? "Subscribing…" : "Subscribe"}
      </Button>
      {errorMsg && (
        <p className="text-xs text-secondary-bright" role="alert">
          {errorMsg}
        </p>
      )}
    </form>
  );
}
