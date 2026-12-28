"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Globe, Loader2, PenLine, Star } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { GitHubIcon, LinkedinIcon } from "@/components/common/social-icons";
import { submitSeminarReview } from "@/lib/actions/seminar-reviews";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

const field =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

function FieldError({ errors, name }: { errors?: Record<string, string[]>; name: string }) {
  const msg = errors?.[name]?.[0];
  return msg ? <p className="mt-1 text-xs text-destructive">{msg}</p> : null;
}

/** "Write a review" for one delivered session. Reviews wait for admin approval. */
export function WriteReviewDialog({
  seminarId,
  sessionLabel,
  triggerClassName,
}: {
  seminarId: number;
  sessionLabel: string;
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [errors, setErrors] = useState<Record<string, string[]>>();
  const [message, setMessage] = useState<string>();
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("rating", String(rating));
    start(async () => {
      const result = await submitSeminarReview(fd);
      setErrors(result.errors);
      setMessage(result.message);
      if (result.success) {
        setDone(true);
        captureAnalyticsEvent("seminar_review_submitted", { seminar_id: seminarId, rating });
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next && done) {
          setDone(false);
          setRating(0);
          setErrors(undefined);
          setMessage(undefined);
        }
      }}
    >
      <DialogTrigger className={triggerClassName}>
        <PenLine className="h-4 w-4" aria-hidden /> Write a review
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {done ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-600" aria-hidden />
            <DialogTitle className="mb-2 text-xl">Thank you!</DialogTitle>
            <DialogDescription>{message}</DialogDescription>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Review this session</DialogTitle>
              <DialogDescription>{sessionLabel}</DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4" noValidate>
              <input type="hidden" name="seminarId" value={seminarId} />
              {/* Honeypot: hidden from people, filled by bots. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

              <div>
                <p className="mb-1.5 text-sm font-medium">Your rating *</p>
                <div className="flex gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={rating === n}
                      aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      onClick={() => setRating(n)}
                      onMouseEnter={() => setHover(n)}
                      className="rounded p-0.5 transition hover:scale-110"
                    >
                      <Star
                        className={`h-8 w-8 ${n <= (hover || rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                        aria-hidden
                      />
                    </button>
                  ))}
                </div>
                <FieldError errors={errors} name="rating" />
              </div>

              <div>
                <label htmlFor={`rv-content-${seminarId}`} className="mb-1.5 block text-sm font-medium">
                  Your review *
                </label>
                <textarea
                  id={`rv-content-${seminarId}`}
                  name="content"
                  rows={4}
                  maxLength={1500}
                  placeholder="What did you learn? How was the trainer? What did you use afterwards?"
                  className={`${field} h-auto py-2`}
                />
                <FieldError errors={errors} name="content" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium" htmlFor={`rv-name-${seminarId}`}>
                    Name *
                  </label>
                  <input id={`rv-name-${seminarId}`} name="reviewerName" className={field} autoComplete="name" />
                  <FieldError errors={errors} name="reviewerName" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium" htmlFor={`rv-email-${seminarId}`}>
                    Email * <span className="font-normal text-muted-foreground">(not shown)</span>
                  </label>
                  <input id={`rv-email-${seminarId}`} name="email" type="email" className={field} autoComplete="email" />
                  <FieldError errors={errors} name="email" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium" htmlFor={`rv-role-${seminarId}`}>
                    Role
                  </label>
                  <input
                    id={`rv-role-${seminarId}`}
                    name="reviewerRole"
                    placeholder="e.g. Software Engineer"
                    className={field}
                    autoComplete="organization-title"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium" htmlFor={`rv-org-${seminarId}`}>
                    Company / college
                  </label>
                  <input id={`rv-org-${seminarId}`} name="reviewerOrganisation" className={field} autoComplete="organization" />
                </div>
              </div>

              <fieldset className="space-y-2 rounded-xl border bg-muted/30 p-3">
                <legend className="px-1 text-sm font-medium">Your profiles (optional, shown with your review)</legend>
                {[
                  { name: "linkedinUrl", Icon: LinkedinIcon, placeholder: "linkedin.com/in/your-name" },
                  { name: "githubUrl", Icon: GitHubIcon, placeholder: "github.com/your-name" },
                  { name: "otherProfileUrl", Icon: Globe, placeholder: "Portfolio, X, Instagram or any other profile" },
                ].map(({ name, Icon, placeholder }) => (
                  <div key={name}>
                    <div className="relative">
                      <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input name={name} inputMode="url" placeholder={placeholder} className={`${field} pl-9`} aria-label={placeholder} />
                    </div>
                    <FieldError errors={errors} name={name} />
                  </div>
                ))}
              </fieldset>

              <label className="flex gap-2.5 text-sm text-muted-foreground">
                <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 shrink-0 accent-primary" />
                <span>
                  I attended this session, and I agree that my review, name, role and profile links may be shown on
                  archerinfotech.in once approved.
                </span>
              </label>
              <FieldError errors={errors} name="consent" />

              {message && !done && <p className="text-sm text-destructive">{message}</p>}

              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
              >
                {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                Submit review
              </button>
              <p className="text-center text-xs text-muted-foreground">Reviews appear after a quick check by our team.</p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
