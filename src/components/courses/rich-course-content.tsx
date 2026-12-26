import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ListChecks,
  Clock,
  FileDown,
  CheckCircle,
  XCircle,
  GraduationCap,
  Briefcase,
  TrendingUp,
  MapPin,
  Monitor,
  Calendar,
  IndianRupee,
  Trophy,
  Scale,
  Sparkles,
  Layers,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportDownloadForm } from "@/components/reports/report-download-form";
import type { CourseRichContent } from "@/data/course-content/types";

interface RichCourseContentProps {
  rich: CourseRichContent;
  /**
   * Short course name (e.g. "Java", "AWS", "MERN Stack") used to keep the
   * keyword-bearing H3s in sync with the actual course. Without this the
   * "companies hiring …" H3 would read "Java" on every page (P4-05).
   */
  courseName: string;
}

/**
 * Above-the-fold half (sections 1–3) of the long-form course detail
 * layout — Intro, Why Learn, Who Is This For. Rendered synchronously so
 * the hero + first ~10 KB of HTML ship in the initial streaming flush.
 * Crawler-visible like the rest.
 */
export function RichCourseContentAboveFold({
  rich,
  courseName,
}: Pick<RichCourseContentProps, "rich" | "courseName">) {
  return (
    <div className="space-y-12">
      {/* Section 1 — Intro paragraph (lives directly under the H1 in the hero) */}
      <section className="prose prose-slate max-w-none">
        <p className="text-lg leading-relaxed text-foreground">{rich.intro}</p>
      </section>

      {/* Optional course poster. Width-capped and centred rather than
          full-bleed: this artwork is portrait, and at container width it
          would push every section below it off the first two screens.
          Lazy-loaded with explicit dimensions so it can neither become the
          LCP element nor shift layout. */}
      {rich.posterImage && (
        <figure className="mx-auto max-w-lg">
          <picture>
            <source
              srcSet={rich.posterImage.src.replace(/\.webp$/, ".avif")}
              type="image/avif"
            />
            <img
              src={rich.posterImage.src}
              alt={rich.posterImage.alt}
              width={rich.posterImage.width}
              height={rich.posterImage.height}
              loading="lazy"
              decoding="async"
              className="w-full h-auto rounded-xl border bg-muted/20"
            />
          </picture>
          {rich.posterImage.caption && (
            <figcaption className="mt-2 text-sm text-muted-foreground text-center">
              {rich.posterImage.caption}
            </figcaption>
          )}
        </figure>
      )}

      {/* Section 2 — Why learn */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Sparkles className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          {rich.whyLearn.heading}
        </h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          {rich.whyLearn.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {rich.whyLearn.keyPoints && rich.whyLearn.keyPoints.length > 0 && (
          <ul className="grid sm:grid-cols-2 gap-3 mt-4 pt-4 border-t">
            {rich.whyLearn.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section 3 — Who is this for / NOT for */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold">
          Who should take this {courseName} course?
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-emerald-200 bg-emerald-50/40">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-emerald-700">
                <CheckCircle className="h-5 w-5" />
                For You If
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                {rich.whoIsThisFor.forYou.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="border-rose-200 bg-rose-50/40">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-rose-700">
                <XCircle className="h-5 w-5" />
                Not For You If
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                {rich.whoIsThisFor.notForYou.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

    </div>
  );
}

/**
 * Below-the-fold half (sections 4–13) of the course detail layout —
 * Curriculum, Capstone Projects, Career Outcomes, Modes & Duration,
 * Fees, Placement Support, Comparison, Versus Alternative, Prerequisites.
 *
 * Renders synchronously, in document order.
 *
 * This used to be `async` with a bare `await Promise.resolve()` purely to
 * force a Suspense streaming boundary, on the reasoning that it cut the
 * first response chunk from ~494 KB to ~30–40 KB and improved lab LCP.
 * That reasoning applies to dynamically server-rendered pages. These pages
 * are **SSG** (`● /courses/[category]/[slug]` in the build output) —
 * prerendered to a static HTML file at build time and served whole, so
 * there is no request-time streaming to optimise. The hero is already the
 * first bytes of that file either way, so it paints just as early without
 * the boundary.
 *
 * What the boundary did cost was document order. Measured on the built
 * Java Full Stack page: the Suspense fallback ("Loading course details…")
 * sat at 11.4% of the file, `<footer>` at 16.2%, and the actual curriculum
 * only at 20.3% — inside `<template>` chunks that require JavaScript to be
 * moved into place. Googlebot executes JS and handles that fine, but the
 * AI crawlers this site is explicitly optimising for (GPTBot, ClaudeBot,
 * PerplexityBot, CCBot) largely do not. To them the course body read as a
 * loading placeholder followed by a footer.
 *
 * If lab LCP regresses after this change, fix it by trimming the payload
 * rather than by hiding the body behind a boundary again.
 */
export function RichCourseContentBelowFold({
  rich,
  courseName,
}: RichCourseContentProps) {
  return (
    <div className="space-y-12">
      {/* Section 4 — Curriculum */}
      <section className="space-y-4 pt-8">
        <hr className="border-t border-border" />
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <GraduationCap className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          What does the {courseName} syllabus cover?
        </h2>

        {/* Optional visual roadmap. Lazy-loaded with explicit intrinsic
            dimensions: this sits below the fold and must never become the
            LCP element, and CLS on these pages is 0.00 in field data.
            Plain <img> with <picture> rather than next/image — the source is
            a static, already-optimised asset in /public, so the optimiser
            would add a round trip for no gain. */}
        {rich.roadmapImage && (
          <figure className="my-6">
            <picture>
              <source
                srcSet={rich.roadmapImage.src.replace(/\.webp$/, ".avif")}
                type="image/avif"
              />
              <img
                src={rich.roadmapImage.src}
                alt={rich.roadmapImage.alt}
                width={rich.roadmapImage.width}
                height={rich.roadmapImage.height}
                loading="lazy"
                decoding="async"
                className="w-full h-auto rounded-xl border bg-muted/20"
              />
            </picture>
            {(rich.roadmapImage.caption || rich.roadmapImage.fullSizeHref) && (
              <figcaption className="mt-2 text-sm text-muted-foreground">
                {rich.roadmapImage.caption}
                {rich.roadmapImage.fullSizeHref && (
                  <>
                    {" "}
                    <a
                      href={rich.roadmapImage.fullSizeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Open the full-size version
                    </a>{" "}
                    to read it comfortably on a phone.
                  </>
                )}
              </figcaption>
            )}
          </figure>
        )}

        <div className="space-y-5">
          {rich.curriculum.map((module, i) => (
            <Card
              key={i}
              className={
                module.highlight
                  ? "relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-sky-50 shadow-md ring-1 ring-emerald-100"
                  : "rounded-2xl border-l-4 border-l-[var(--cat,var(--primary))] shadow-sm"
              }
            >
              {module.highlight && (
                <>
                  <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-300/30 blur-3xl" />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#0f766e 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
                </>
              )}
              <CardHeader className="relative">
                {module.highlight && (
                  <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    AI module
                  </span>
                )}
                <div className="flex items-start gap-3">
                  <span
                    className={`flex items-center justify-center w-9 h-9 rounded-full text-sm font-semibold shrink-0 ${
                      module.highlight
                        ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30"
                        : "bg-[var(--cat,var(--primary))] text-white shadow-md"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-grow">
                    <CardTitle as="h3" className={module.highlight ? "text-xl font-bold text-foreground" : "text-lg"}>
                      {module.title}
                    </CardTitle>
                    {module.weekRange && (
                      <p className={`text-xs mt-1 ${module.highlight ? "text-emerald-700" : "text-muted-foreground"}`}>
                        {module.weekRange}
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="relative space-y-3">
                {/* Split on blank lines into real <p> elements rather than
                    one paragraph with line breaks in it. A long module
                    description is measured per-paragraph by readability
                    checks and reads as a wall of text to a person; both
                    care about the element, not the rendered line breaks. */}
                {module.description.split(/\n{2,}/).map((para, pi) => (
                  <p
                    key={pi}
                    className={`text-sm leading-relaxed ${module.highlight ? "text-foreground/75" : "text-muted-foreground"}`}
                  >
                    {para.trim()}
                  </p>
                ))}
                <div className="flex flex-wrap gap-2 pt-2">
                  {module.topics.map((topic, ti) => {
                    const highlightTopic =
                      module.highlight && ti === module.topics.length - 1;
                    return (
                      <Badge
                        key={topic}
                        variant="outline"
                        className={
                          highlightTopic
                            ? "text-xs border-transparent bg-gradient-to-r from-emerald-500 to-teal-500 font-semibold text-white shadow-sm"
                            : module.highlight
                              ? "text-xs border-emerald-200 bg-white/80 text-emerald-900"
                              : "text-xs border-[var(--cat,var(--primary))]/25 bg-[var(--cat,var(--primary))]/[0.06]"
                        }
                      >
                        {topic}
                      </Badge>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Optional gated syllabus PDF. Reuses the report lead-capture flow
            with its own source tag so admin can segment these leads.
            The PDF is noindex (next.config.ts) — it duplicates this page by
            design, and this page is the canonical, indexable copy. */}
        {/* Tinted with --secondary (the amber the site uses for action)
            rather than --muted: muted is oklch(0.96) against an oklch(0.99)
            background, which is invisible at this size. */}
        {rich.syllabusDownload && (
          <div className="mt-10 grid overflow-hidden rounded-3xl border bg-background shadow-sm lg:grid-cols-[1.15fr_1fr]">
            {/* Left: the form on white. */}
            <div className="space-y-6 bg-background p-6 md:p-10">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--cat,var(--primary))] text-white shadow-md">
                  <FileDown className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                    Free download
                  </p>
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight">
                    Download the full syllabus as a PDF
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {rich.syllabusDownload.blurb}
                  </p>
                </div>
              </div>
              {/* `bare` — this container already supplies the card, so the
                  form must not draw a second one inside it. */}
              <ReportDownloadForm
                reportSlug={rich.syllabusDownload.slug}
                pdfUrl={rich.syllabusDownload.pdfUrl}
                reportTitle={rich.syllabusDownload.title}
                nounLabel="syllabus"
                bare
              />
            </div>

            {/* Right: what is inside, on a plain light panel. No texture,
                glow or layered page shapes behind it. */}
            <div className="border-t lg:border-t-0 lg:border-l bg-muted/40 p-6 md:p-10">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-12 w-10 items-end justify-end rounded-md border bg-background p-1 shadow-sm" aria-hidden="true">
                  <span className="rounded bg-secondary px-1 text-[9px] font-bold text-white">PDF</span>
                </span>
                <p className="text-sm font-semibold text-foreground">What you get</p>
              </div>

              {rich.syllabusDownload.asideBlocks &&
                rich.syllabusDownload.asideBlocks.length > 0 && (
                  <div className="space-y-7">
                    {rich.syllabusDownload.asideBlocks.map((block, bi) => (
                      <div key={block.heading} className="space-y-3">
                        {/* h4, not h3 — the panel heading is the h3 and the
                            level must not be skipped. */}
                        <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                          {block.heading}
                        </h4>
                        {/* First block reads as prose, second as compact
                            chips — a job-title list does not want bullets. */}
                        {bi === 0 ? (
                          <ul className="space-y-3">
                            {block.items.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed"
                              >
                                <CheckCircle className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {block.items.map((item) => (
                              <span
                                key={item}
                                className="rounded-full border bg-background px-3 py-1 text-xs text-foreground/80"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>
        )}
      </section>

      {/* Section 5 — Capstone projects */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Briefcase className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          What projects will you build?
        </h2>
        <div className="space-y-5">
          {rich.projects.map((project, i) => (
            <Card
              key={i}
              className="relative overflow-hidden rounded-2xl border-l-4 border-l-[var(--cat,var(--primary))] bg-background shadow-sm transition-shadow hover:shadow-lg"
            >
              <CardHeader>
                <CardTitle as="h3" className="flex items-center gap-3 text-lg">
                  <span className="inline-flex h-8 shrink-0 items-center rounded-full bg-[var(--cat,var(--primary))]/10 px-3 text-xs font-bold uppercase tracking-wider text-[var(--cat,var(--primary))]">
                    Project {i + 1}
                  </span>
                  <span className="sr-only">: </span>
                  {project.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {project.technologies.map((tech) => (
                    <Badge
                      key={tech}
                      variant="outline"
                      className="text-xs border-transparent bg-[var(--cat,var(--primary))] text-white"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Section 7 — Career outcomes & salaries */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <TrendingUp className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          What jobs and salaries follow this course in Pune?
        </h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          {rich.careerOutcomes.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="overflow-x-auto pt-4">
          <table className="w-full text-sm overflow-hidden rounded-2xl border shadow-sm">
            <thead className="bg-[var(--cat,var(--primary))] text-white">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Role</th>
                <th className="text-left px-4 py-3 font-semibold">Salary band</th>
                <th className="text-left px-4 py-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody className="bg-background">
              {rich.careerOutcomes.salaryBands.map((band, i) => (
                <tr key={i} className="border-t even:bg-muted/40 transition-colors hover:bg-[var(--cat,var(--primary))]/[0.05]">
                  <td className="px-4 py-3">{band.role}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-secondary/10 px-2.5 py-1 font-bold text-secondary tabular-nums">
                      {band.band}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={band.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {band.source.label}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid md:grid-cols-2 gap-5 pt-4">
          <div className="relative overflow-hidden rounded-2xl border bg-background p-5 shadow-sm">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" aria-hidden="true" />
              Pune companies hiring {courseName} professionals in 2026
            </h3>
            <div className="flex flex-wrap gap-2">
              {rich.careerOutcomes.hiringCompanies.map((company) => (
                <span key={company} className="rounded-lg border bg-muted/40 px-2.5 py-1 text-xs font-medium">
                  {company}
                </span>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-2xl border bg-background p-5 shadow-sm">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-secondary" />
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-secondary" aria-hidden="true" />
              Roles after this {courseName} course
            </h3>
            <div className="flex flex-wrap gap-2">
              {rich.careerOutcomes.rolesAfterCourse.map((role) => (
                <span key={role} className="rounded-lg bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-secondary">
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 8 — Modes & duration */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Calendar className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          How long is the course, and what batch options are there?
        </h2>
        <p className="flex items-start gap-3 rounded-xl border-l-4 border-l-[var(--cat,var(--primary))] bg-[var(--cat,var(--primary))]/[0.05] px-4 py-3 text-muted-foreground">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cat,var(--primary))]" aria-hidden="true" />
          <span><strong className="text-foreground">Duration:</strong> {rich.modesAndDuration.duration}</span>
        </p>
        <div className="grid md:grid-cols-3 gap-5">
          <Card className="relative overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-lg">
            <CardHeader>
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
              <CardTitle className="text-base font-bold flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                Classroom
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm font-medium">{rich.modesAndDuration.classroom.location}</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {rich.modesAndDuration.classroom.timing.map((t, i) => (
                  <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />{t}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="relative overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-lg">
            <CardHeader>
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-accent" />
              <CardTitle className="text-base font-bold flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent">
                  <Monitor className="h-5 w-5" aria-hidden="true" />
                </span>
                Online Live
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <ul className="space-y-1 text-sm text-muted-foreground">
                {rich.modesAndDuration.online.timing.map((t, i) => (
                  <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />{t}</li>
                ))}
              </ul>
              {rich.modesAndDuration.online.tools && (
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground mb-1">Tools used:</p>
                  <div className="flex flex-wrap gap-1">
                    {rich.modesAndDuration.online.tools.map((tool) => (
                      <Badge key={tool} variant="outline" className="text-xs border-accent/30 bg-accent/10 text-accent">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          {rich.modesAndDuration.weekend && (
            <Card className="relative overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-lg">
              <CardHeader>
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-secondary" />
                  <CardTitle className="text-base font-bold flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                      <Calendar className="h-5 w-5" aria-hidden="true" />
                    </span>
                    Weekend
                  </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {rich.modesAndDuration.weekend.timing.map((t, i) => (
                    <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" aria-hidden="true" />{t}</li>
                  ))}
                </ul>
                {rich.modesAndDuration.weekend.durationNote && (
                  <p className="text-xs text-muted-foreground pt-2 border-t">
                    {rich.modesAndDuration.weekend.durationNote}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
        {rich.modesAndDuration.batchPolicy && (
          <p className="text-sm text-muted-foreground italic pt-2">
            {rich.modesAndDuration.batchPolicy}
          </p>
        )}
      </section>

      {/* Section 9 — Fees */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <IndianRupee className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          What are the {courseName} course fees in Pune?
        </h2>
        <Card className="relative overflow-hidden rounded-2xl border-l-4 border-l-secondary bg-gradient-to-br from-secondary/[0.07] to-background shadow-sm">
          <CardContent className="pt-6 space-y-3">
            <p className="text-foreground/85">{rich.fees.note}</p>
            {rich.fees.range && (
              <p className="rounded-xl bg-background/80 px-4 py-3 font-medium text-foreground ring-1 ring-secondary/20">
                {rich.fees.range}
              </p>
            )}
            {rich.fees.sourceCitation && (
              <p className="text-xs text-muted-foreground">
                Market range source:{" "}
                <a
                  href={rich.fees.sourceCitation.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {rich.fees.sourceCitation.label}
                </a>
              </p>
            )}
            {rich.fees.paymentOptions && rich.fees.paymentOptions.length > 0 && (
              <div className="pt-3 border-t">
                <p className="text-sm font-semibold mb-3">Payment options:</p>
                <ul className="grid gap-3 sm:grid-cols-3 text-sm">
                  {rich.fees.paymentOptions.map((opt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 rounded-xl border bg-background p-3 shadow-sm"
                    >
                      <CheckCircle className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                      <span className="text-foreground/80">{opt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Section 10 — Placement support */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Trophy className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          What placement support do you get?
        </h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          {rich.placementSupport.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6 pt-3">
          <Card className="relative overflow-hidden rounded-2xl shadow-sm">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[var(--cat,var(--primary))]" />
            <CardHeader>
              <CardTitle className="text-base font-bold">Placement process — week by week</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative space-y-3 text-sm text-muted-foreground list-none p-0">
                <span aria-hidden="true" className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-[var(--cat,var(--primary))]/20" />
                {rich.placementSupport.process.map((step, i) => (
                  <li key={i} className="relative flex items-start gap-3">
                    <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--cat,var(--primary))] text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
          <Card className="relative overflow-hidden rounded-2xl shadow-sm">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-accent" />
            <CardHeader>
              <CardTitle className="text-base font-bold">Partner companies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {rich.placementSupport.partnerCompanies.map((company) => (
                  <span key={company} className="rounded-lg border border-accent/25 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                    {company}
                  </span>
                ))}
              </div>
              <Link
                href="/placements"
                className="inline-flex mt-5 items-center gap-1 rounded-lg border px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-muted"
              >
                See recent placement records →
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section 11 — Comparison table */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Scale className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          How does Archer Infotech compare with other institutes?
        </h2>
        {rich.comparison.intro && (
          <p className="text-muted-foreground">{rich.comparison.intro}</p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm overflow-hidden rounded-2xl border shadow-sm">
            <thead>
              <tr>
                <th className="text-left px-4 py-3 font-semibold bg-muted">Factor</th>
                <th className="text-left px-4 py-3 font-semibold bg-emerald-600 text-white">Archer Infotech</th>
                <th className="text-left px-4 py-3 font-semibold bg-muted text-muted-foreground">Typical Pune institute</th>
              </tr>
            </thead>
            <tbody className="bg-background">
              {rich.comparison.rows.map((row, i) => (
                <tr key={i} className="border-t">
                  <td className="px-4 py-3 font-medium">{row.feature}</td>
                  <td className="px-4 py-3 bg-emerald-50/70 text-emerald-800">
                    <span className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      {row.archer}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{row.typical}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rich.comparison.closing && (
          <p className="text-sm text-muted-foreground italic">{rich.comparison.closing}</p>
        )}
      </section>

      {/* Section 12 — Versus alternative */}
      {rich.versusAlternative && (
        <section className="space-y-4">
          <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
            <Layers className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
            {rich.versusAlternative.heading}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {rich.versusAlternative.paragraphs.map((p, i) => {
              // Paragraphs open with a label ("Volume answer: …"); lift it
              // into a small heading when present.
              const m = p.match(/^([^:]{3,30}):\s*(.*)$/s);
              const tone = ["bg-primary", "bg-accent", "bg-secondary"][i % 3];
              return (
                <div key={i} className="relative overflow-hidden rounded-2xl border bg-background p-5 pt-6 shadow-sm">
                  <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${tone}`} />
                  {m ? (
                    <>
                      <p className="mb-2 text-sm font-bold text-foreground">{m[1]}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{m[2].charAt(0).toUpperCase() + m[2].slice(1)}</p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground leading-relaxed">{p}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 13 — Prerequisites & how to start */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <ListChecks className="h-11 w-11 shrink-0 rounded-xl bg-[var(--cat,var(--primary))] p-2.5 text-white shadow-md" aria-hidden="true" />
          What are the prerequisites, and how do you start?
        </h2>
        <div className="space-y-3 text-muted-foreground leading-relaxed">
          {rich.prerequisitesAndStart.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <ol className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-5 list-none p-0">
          {rich.prerequisitesAndStart.suggestedSteps.map((step, i, all) => {
            // Navy → teal → amber → violet → green, repeating.
            const tones = [
              { bar: "bg-primary", badge: "bg-primary", text: "text-primary", tint: "from-primary/[0.06]" },
              { bar: "bg-accent", badge: "bg-accent", text: "text-accent", tint: "from-accent/[0.07]" },
              { bar: "bg-secondary", badge: "bg-secondary", text: "text-secondary", tint: "from-secondary/[0.07]" },
              { bar: "bg-[#7A4AA0]", badge: "bg-[#7A4AA0]", text: "text-[#7A4AA0]", tint: "from-[#7A4AA0]/[0.07]" },
              { bar: "bg-emerald-600", badge: "bg-emerald-600", text: "text-emerald-700", tint: "from-emerald-600/[0.07]" },
            ];
            const t = tones[i % tones.length]!;
            const last = i === all.length - 1;
            return (
              <li
                key={i}
                className={`group relative flex flex-col gap-3 overflow-visible rounded-2xl border bg-gradient-to-b ${t.tint} to-background p-5 pt-6 shadow-sm transition-all duration-300 hover:shadow-lg motion-safe:hover:-translate-y-0.5`}
              >
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 rounded-t-2xl ${t.bar}`} />
                <span className="flex items-center gap-2">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${t.badge} text-sm font-bold text-white shadow-md`}>
                    {i + 1}
                  </span>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${t.text}`}>
                    {last ? "Day one" : `Step ${i + 1}`}
                  </span>
                </span>
                <span className="text-sm text-foreground/80 leading-snug">{step}</span>
                {/* Arrow to the next step, desktop row only. */}
                {!last && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-3.5 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm lg:flex"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
