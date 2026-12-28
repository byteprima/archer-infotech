import Link from "next/link";
import { Building2, CalendarDays, Globe, GraduationCap, MapPin, MessageSquareQuote, Star, Users } from "lucide-react";
import { GitHubIcon, LinkedinIcon } from "@/components/common/social-icons";
import { WriteReviewDialog } from "@/components/seminars/write-review-dialog";
import type { Seminar } from "@/db/schema";
import type { PublicSeminarReview } from "@/lib/actions/seminar-reviews";
import { teamMembers } from "@/data/team";

const FORMAT_LABEL: Record<string, string> = {
  seminar: "Seminar",
  workshop: "Workshop",
  corporate_batch: "Corporate batch",
  guest_lecture: "Guest lecture",
  bootcamp: "Bootcamp",
};

const HOST_LABEL: Record<string, string> = {
  corporate: "Corporate",
  college: "College",
  public: "Public",
  online: "Online",
};

/** "2025-03" → "March 2025"; "2025-03-14" → "14 March 2025". */
function formatHeldOn(value: string | null): string | null {
  if (!value) return null;
  const parts = value.split("-");
  const d = new Date(parts.length === 2 ? `${value}-01` : value);
  if (Number.isNaN(d.getTime())) return value;
  return parts.length === 2
    ? d.toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function Stars({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`${size} ${n <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
        />
      ))}
    </span>
  );
}

function ReviewItem({ review }: { review: PublicSeminarReview }) {
  const links = [
    { href: review.linkedinUrl, label: "LinkedIn", Icon: LinkedinIcon },
    { href: review.githubUrl, label: "GitHub", Icon: GitHubIcon },
    { href: review.otherProfileUrl, label: "Profile", Icon: Globe },
  ].filter((l): l is { href: string; label: string; Icon: typeof Globe } => Boolean(l.href));
  const initials = review.reviewerName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <li className="rounded-xl bg-muted/50 p-4">
      <div className="mb-2 flex items-start gap-3">
        <span
          aria-hidden
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary"
        >
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{review.reviewerName}</p>
          {(review.reviewerRole || review.reviewerOrganisation) && (
            <p className="truncate text-xs text-muted-foreground">
              {[review.reviewerRole, review.reviewerOrganisation].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
        <Stars rating={review.rating} size="h-3.5 w-3.5" />
      </div>
      <p className="text-sm leading-relaxed text-foreground/85">{review.content}</p>
      {links.length > 0 && (
        <div className="mt-2.5 flex gap-1.5">
          {links.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="nofollow ugc noopener noreferrer"
              aria-label={`${review.reviewerName} on ${label}`}
              className="flex h-7 w-7 items-center justify-center rounded-full border bg-background text-muted-foreground transition hover:border-primary hover:text-primary"
            >
              <Icon className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      )}
    </li>
  );
}

function SessionCard({ session, reviews }: { session: Seminar; reviews: PublicSeminarReview[] }) {
  const trainer = teamMembers.find((t) => t.id === session.trainerId);
  const avg = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  const [first, ...rest] = reviews;
  const label = `${session.topic} — ${session.hostOrganisation}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-xl">
      <div className="border-b bg-gradient-to-br from-primary/[0.08] to-transparent p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-primary px-2.5 py-0.5 font-semibold text-primary-foreground">
            {HOST_LABEL[session.hostType] ?? session.hostType}
          </span>
          <span className="rounded-full border px-2.5 py-0.5 text-muted-foreground">
            {FORMAT_LABEL[session.format] ?? session.format}
            {session.duration ? ` · ${session.duration}` : ""}
          </span>
        </div>
        <h3 className="flex items-start gap-2 text-lg font-bold">
          <Building2 className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
          {session.hostOrganisation}
        </h3>
        <p className="mt-1 font-medium text-foreground/80">{session.topic}</p>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
          {session.heldOn && (
            <li className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden /> {formatHeldOn(session.heldOn)}
            </li>
          )}
          {session.city && (
            <li className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /> {session.city}
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {typeof session.attendees === "number" ? `~${session.attendees} attendees` : "Attendance not recorded"}
          </li>
          {trainer && (
            <li className="flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <Link href={`/trainers/${trainer.id}`} className="truncate text-primary hover:underline">
                {trainer.name}
              </Link>
            </li>
          )}
        </ul>

        {session.technologies && (
          <div className="flex flex-wrap gap-1.5">
            {session.technologies.split(",").map((t) => (
              <span key={t} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
                {t.trim()}
              </span>
            ))}
          </div>
        )}
        {session.summary && <p className="text-sm leading-relaxed text-muted-foreground">{session.summary}</p>}
        {session.outcome && (
          <p className="text-sm">
            <span className="font-semibold">What followed: </span>
            {session.outcome}
          </p>
        )}

        {/* Reviews */}
        <div className="mt-auto border-t pt-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            {reviews.length > 0 ? (
              <p className="flex items-center gap-2 text-sm">
                <Stars rating={avg} />
                <span className="font-semibold">{avg.toFixed(1)}</span>
                <span className="text-muted-foreground">
                  · {reviews.length} review{reviews.length === 1 ? "" : "s"}
                </span>
              </p>
            ) : (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MessageSquareQuote className="h-4 w-4" aria-hidden /> Attended? Be the first to review.
              </p>
            )}
            <WriteReviewDialog
              seminarId={session.id}
              sessionLabel={label}
              triggerClassName="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-primary-foreground"
            />
          </div>
          {first && (
            <ul className="space-y-2">
              <ReviewItem review={first} />
            </ul>
          )}
          {rest.length > 0 && (
            <details className="group mt-2">
              <summary className="cursor-pointer list-none text-sm font-medium text-primary hover:underline">
                <span className="group-open:hidden">Show {rest.length} more review{rest.length === 1 ? "" : "s"}</span>
                <span className="hidden group-open:inline">Show fewer</span>
              </summary>
              <ul className="mt-2 space-y-2">
                {rest.map((r) => (
                  <ReviewItem key={r.id} review={r} />
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    </article>
  );
}

/** Delivered sessions with attendee reviews — the record behind the claims. */
export function SessionsDelivered({
  sessions,
  reviews,
}: {
  sessions: Seminar[];
  reviews: Record<number, PublicSeminarReview[]>;
}) {
  if (sessions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
        Session records are being added. Ask us for references from recent engagements.
      </div>
    );
  }

  return (
    <>
      {/* ItemList, not Event: past sessions inside a client's office are not
          publicly bookable, so Event markup would assert something untrue.
          No Review / AggregateRating markup either: Google ignores
          self-hosted reviews of the site's own services. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Seminars and training sessions delivered by Archer Infotech",
            numberOfItems: sessions.length,
            itemListElement: sessions.map((s, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "CreativeWork",
                name: `${s.topic} — ${s.hostOrganisation}`,
                about: s.technologies || s.topic,
                ...(s.heldOn && { datePublished: s.heldOn }),
                ...(s.summary && { description: s.summary }),
              },
            })),
          }),
        }}
      />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {sessions.map((s) => (
          <SessionCard key={s.id} session={s} reviews={reviews[s.id] ?? []} />
        ))}
      </div>
    </>
  );
}
