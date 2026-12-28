import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, FolderGit2, Globe, Quote, Star } from "lucide-react";
import { GitHubIcon, InstagramIcon, LinkedinIcon } from "@/components/common/social-icons";
import { SyllabusDownloadLink } from "@/components/internships/syllabus-download-link";
import { FYI_PATH, FYI_TRACKS } from "@/data/final-year-internship";
import {
  INTERN_TRACK_LABELS,
  internMonth,
  visibleInterns,
  type CohortIntern,
} from "@/data/internship-cohort";

const SYLLABUS_PREVIEW = 6;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

function Avatar({ intern }: { intern: CohortIntern }) {
  if (intern.photo) {
    return (
      <Image
        src={intern.photo}
        alt={intern.name}
        width={64}
        height={64}
        className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-background"
      />
    );
  }
  return (
    <div
      aria-hidden
      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-lg font-semibold text-primary-foreground ring-2 ring-background"
    >
      {initials(intern.name)}
    </div>
  );
}

function SocialLinks({ intern }: { intern: CohortIntern }) {
  const items = [
    { key: "linkedin", href: intern.links.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
    { key: "github", href: intern.links.github, label: "GitHub", Icon: GitHubIcon },
    { key: "instagram", href: intern.links.instagram, label: "Instagram", Icon: InstagramIcon },
    { key: "portfolio", href: intern.links.portfolio, label: "Portfolio", Icon: Globe },
  ].filter((item) => item.href);

  if (items.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5">
      {items.map(({ key, href, label, Icon }) => {
        const cls =
          "flex h-9 w-9 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground";
        // Sample profiles have no real accounts to link to.
        if (intern.sample || href === "#") {
          return (
            <span key={key} className={cls} title={`${label} link goes here`} aria-label={`${label} (sample)`}>
              <Icon className="h-4 w-4" />
            </span>
          );
        }
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className={cls}
            aria-label={`${intern.name} on ${label}`}
          >
            <Icon className="h-4 w-4" />
          </a>
        );
      })}
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`h-4 w-4 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
        />
      ))}
    </div>
  );
}

function InternCard({ intern }: { intern: CohortIntern }) {
  const month = internMonth(intern);
  const pct = Math.round((month / intern.totalMonths) * 100);
  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-card text-card-foreground shadow-xl transition hover:-translate-y-0.5">
      {intern.sample && (
        <span className="absolute right-3 top-3 z-10 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
          Sample profile
        </span>
      )}

      {/* Who */}
      <div className={`flex items-center gap-4 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5 ${intern.sample ? "pt-9" : ""}`}>
        <Avatar intern={intern} />
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold">{intern.name}</h3>
          <p className="text-sm text-muted-foreground">{intern.degree}</p>
          <p className="truncate text-sm text-muted-foreground">{intern.college}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* Track + progress */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-primary">{INTERN_TRACK_LABELS[intern.track]}</span>
            <span className="shrink-0 text-muted-foreground">
              Month {month} of {intern.totalMonths}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-secondary" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* What they are building */}
        <div className="rounded-xl border bg-muted/30 p-3.5">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <FolderGit2 className="h-3.5 w-3.5" aria-hidden /> Building
          </p>
          <p className="font-semibold">{intern.project.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{intern.project.summary}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {intern.project.stack.map((tech) => (
              <span key={tech} className="rounded-md bg-background px-2 py-0.5 text-xs font-medium ring-1 ring-border">
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* In their words */}
        <figure className="flex-1">
          <Quote className="mb-1 h-5 w-5 text-primary/40" aria-hidden />
          <blockquote className="text-sm leading-relaxed text-foreground/85">{intern.feedback.quote}</blockquote>
        </figure>

        <div className="flex items-center justify-between border-t pt-4">
          <Stars rating={intern.feedback.rating} />
          <SocialLinks intern={intern} />
        </div>
      </div>
    </article>
  );
}

/** "Meet the current batch": interns, what they study, and what they say. */
export function CurrentInternsSection() {
  const interns = visibleInterns();
  // No consented profiles yet: hide the section rather than show an empty wall.
  if (interns.length === 0) return null;

  const tracks = [FYI_TRACKS.java, FYI_TRACKS.python];

  return (
    <section id="current-interns" className="relative scroll-mt-28 overflow-hidden bg-[oklch(0.2_0.05_258)] py-16 text-white md:scroll-mt-40 md:py-24">
      <div aria-hidden className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-secondary/20 blur-3xl" />
      <div className="container relative mx-auto px-4">
        <div className="mb-10 max-w-3xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">Current batch</p>
          <h2 className="mb-3 text-3xl font-bold tracking-tight md:text-4xl">Meet our current interns</h2>
          <p className="text-white/70 md:text-lg">
            Who is interning with us right now, the project each one is building, and what they say about
            the course in their own words.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {interns.map((intern) => (
            <InternCard key={intern.id} intern={intern} />
          ))}
        </div>

        {/* What they are studying */}
        <div className="mt-14">
          <div className="mb-6 flex flex-col gap-1">
            <h3 className="flex items-center gap-2 text-2xl font-bold">
              <BookOpen className="h-6 w-6 text-secondary" aria-hidden /> What they are studying
            </h3>
            <p className="text-sm text-white/65">
              The subject syllabus for the 6-month final-year internship tracks.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {tracks.map((track) => (
              <div key={track.id} className="flex flex-col rounded-2xl border border-white/10 bg-card p-6 text-card-foreground shadow-xl">
                <h4 className="text-lg font-semibold">{track.label}</h4>
                <p className="mb-3 text-sm text-muted-foreground">{track.tagline}</p>
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {track.chips.map((chip) => (
                    <span key={chip} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {chip}
                    </span>
                  ))}
                </div>
                <ol className="mb-4 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
                  {track.modules.slice(0, SYLLABUS_PREVIEW).map((mod, i) => (
                    <li key={mod.title} className="flex gap-2">
                      <span className="w-5 shrink-0 text-right font-medium text-muted-foreground">{i + 1}.</span>
                      <span>{mod.title}</span>
                    </li>
                  ))}
                </ol>
                <p className="mb-5 text-sm text-muted-foreground">
                  + {track.modules.length - SYLLABUS_PREVIEW} more subjects, ending with a capstone project and
                  career preparation.
                </p>
                <div className="mt-auto flex flex-wrap gap-3">
                  <SyllabusDownloadLink
                    href={track.syllabusPdf.url}
                    track={track.id}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Download syllabus (PDF, {track.syllabusPdf.pages} pages)
                  </SyllabusDownloadLink>
                  <Link
                    href={`${FYI_PATH}#syllabus`}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    Full syllabus <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
