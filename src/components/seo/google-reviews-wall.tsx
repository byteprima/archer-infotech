/**
 * Google review wall — renders the mirrored GBP reviews on /testimonials.
 *
 * Displays the real thing: reviewer name, their words, their stars, our
 * reply. This is the content AI engines can actually cite, which is the
 * point of mirroring the profile at all — a bare aggregate number is not
 * quotable, a review is.
 *
 * Attribution follows Google's requirements for displaying review
 * content: the author is credited with name and avatar, the listing is
 * linked so a reader can reach the source, dates are shown, and the page
 * states plainly that Google does not verify reviews. Those rules are
 * written for Places API consumers; they are applied here regardless of
 * which API sourced the row, because they are also just honest
 * presentation.
 *
 * Renders nothing when the mirror is empty — before the GBP sync is
 * approved and running, an empty wall would read as "no reviews" rather
 * than "not connected yet".
 */
import Link from "next/link";
import { Star, ExternalLink } from "lucide-react";

import type { GbpReview } from "@/db/schema";
import { siteConfig } from "@/data/site-config";

function relativeDate(value: Date | null): string | null {
  if (!value) return null;
  const days = Math.floor((Date.now() - value.getTime()) / 86_400_000);
  if (days < 1) return "today";
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

function initials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Review and reply text arrives with literal "<br>" tags (that is how the
 * Business Profile export encodes line breaks). Render them as line breaks
 * instead of showing the markup; the text is otherwise untouched.
 */
function clean(text: string): string {
  return text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Google "G" mark, drawn inline so the wall needs no image request. */
function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.94l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.95 10.95 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}

export function GoogleReviewsWall({
  reviews,
  totalReviewCount,
}: {
  reviews: GbpReview[];
  /**
   * Google's own total. Shown alongside the rendered count so a reader can
   * see that the wall is a window onto a larger set rather than the whole
   * of it — which is what makes displaying a subset honest.
   */
  totalReviewCount?: number;
}) {
  if (reviews.length === 0) return null;

  const withText = reviews.filter((r) => r.comment);

  return (
    <section aria-labelledby="google-reviews" className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
            In their own words
          </p>
          <h2 id="google-reviews" className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Reviews from our Google Business Profile
          </h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            Showing {withText.length} review
            {withText.length === 1 ? "" : "s"} with written feedback
            {typeof totalReviewCount === "number" && (
              <> out of {totalReviewCount} ratings on the profile</>
            )}
            , newest first. Reviews are published exactly as written — we
            don&apos;t edit, reorder by sentiment, or hide critical ones. Google
            doesn&apos;t verify reviews, though it removes fake content it
            identifies.
          </p>
        </div>
        <a
          href={siteConfig.googleMaps.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary/40 hover:shadow-sm transition-all"
        >
          <GoogleMark className="h-4 w-4" />
          Read them on Google
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
        </a>
      </div>

      {/* CSS columns rather than a grid: review lengths vary a lot, and a
          masonry flow avoids the tall empty cells a grid row produces. */}
      <ul className="columns-1 md:columns-2 lg:columns-3 gap-5 [&>li]:mb-5">
        {withText.map((r) => {
          const when = relativeDate(r.createTime);
          return (
            <li
              key={r.reviewId}
              className="break-inside-avoid rounded-2xl border bg-background p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                {/* Avatar is decorative next to the adjacent name, so it is
                    marked aria-hidden rather than repeating the name to a
                    screen reader. */}
                {r.reviewerPhotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.reviewerPhotoUrl}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
                  >
                    {initials(r.reviewerName)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">
                    {r.reviewerName ?? "Google user"}
                  </p>
                  {when && <p className="text-xs text-muted-foreground">{when}</p>}
                </div>
                <GoogleMark className="h-5 w-5 shrink-0" />
              </div>

              <span
                className="mt-3 flex items-center gap-0.5"
                aria-label={`${r.starRating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    aria-hidden="true"
                    className={`h-4 w-4 ${
                      i < r.starRating
                        ? "fill-secondary text-secondary"
                        : "text-muted-foreground/40"
                    }`}
                  />
                ))}
              </span>

              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere]">
                {clean(r.comment ?? "")}
              </p>

              {/* Replies are long; collapsed by default so the student's words
                  lead. Still in the HTML, so crawlers and readers can open it. */}
              {r.replyComment && (
                <details className="group mt-4 rounded-xl border-l-4 border-primary/40 bg-muted/50 px-4 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-primary [&::-webkit-details-marker]:hidden">
                    Archer Infotech replied
                    <span className="text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true">
                      ▾
                    </span>
                  </summary>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                    {clean(r.replyComment)}
                  </p>
                </details>
              )}
            </li>
          );
        })}
      </ul>

      <p className="text-sm text-muted-foreground">
        Want to add yours?{" "}
        <Link href="/review" className="font-semibold text-primary hover:underline">
          Leave a Google review
        </Link>{" "}
        — takes about a minute, and honest criticism is as useful to us as
        praise.
      </p>
    </section>
  );
}
