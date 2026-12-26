import Link from "next/link";
import {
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
          <div className="mt-10 grid overflow-hidden rounded-3xl border shadow-xl lg:grid-cols-[1.15fr_1fr]">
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

            {/* Right: what is inside, on the dark brand panel. */}
            <div className="relative overflow-hidden gradient-hero p-6 md:p-10 text-white">
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
              <span aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--cat,var(--secondary))] opacity-40 blur-3xl" />

              {/* A small stack-of-pages mark, purely decorative. */}
              <div aria-hidden="true" className="relative mb-8 h-28 w-24">
                <span className="absolute inset-0 rotate-[-8deg] rounded-lg bg-white/15" />
                <span className="absolute inset-0 rotate-[4deg] rounded-lg bg-white/25" />
                <span className="absolute inset-0 flex flex-col gap-1.5 rounded-lg bg-white p-3 shadow-2xl">
                  <span className="h-1.5 w-3/4 rounded bg-[var(--cat,var(--primary))]" />
                  <span className="h-1 w-full rounded bg-slate-200" />
                  <span className="h-1 w-5/6 rounded bg-slate-200" />
                  <span className="h-1 w-full rounded bg-slate-200" />
                  <span className="h-1 w-2/3 rounded bg-slate-200" />
                  <span className="mt-auto self-end rounded bg-secondary px-1.5 py-0.5 text-[9px] font-bold text-white">PDF</span>
                </span>
              </div>

              {rich.syllabusDownload.asideBlocks &&
                rich.syllabusDownload.asideBlocks.length > 0 && (
                  <div className="relative space-y-7">
                    {rich.syllabusDownload.asideBlocks.map((block, bi) => (
                      <div key={block.heading} className="space-y-3">
                        {/* h4, not h3 — the panel heading is the h3 and the
                            level must not be skipped. */}
                        <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary-bright">
                          {block.heading}
                        </h4>
                        {/* First block reads as prose, second as compact
                            chips — a job-title list does not want bullets. */}
                        {bi === 0 ? (
                          <ul className="space-y-3">
                            {block.items.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-sm text-white/85 leading-relaxed"
                              >
                                <CheckCircle className="h-4 w-4 text-secondary-bright shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {block.items.map((item) => (
                              <span
                                key={item}
                                className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white/90"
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
          <table className="w-full text-sm border rounded-lg overflow-hidden">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 font-semibold">Role</th>
                <th className="text-left p-3 font-semibold">Salary band</th>
                <th className="text-left p-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody>
              {rich.careerOutcomes.salaryBands.map((band, i) => (
                <tr key={i} className="border-t">
                  <td className="p-3">{band.role}</td>
                  <td className="p-3 font-medium">{band.band}</td>
                  <td className="p-3">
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

        <div className="grid md:grid-cols-2 gap-6 pt-4">
          <div>
            <h3 className="font-semibold mb-3">
              Pune companies hiring {courseName} professionals in 2026
            </h3>
            <div className="flex flex-wrap gap-2">
              {rich.careerOutcomes.hiringCompanies.map((company) => (
                <Badge key={company} variant="outline">
                  {company}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-3">Roles after this {courseName} course</h3>
            <div className="flex flex-wrap gap-2">
              {rich.careerOutcomes.rolesAfterCourse.map((role) => (
                <Badge key={role} variant="secondary">
                  {role}
                </Badge>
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
        <p className="text-muted-foreground">
          <strong className="text-foreground">Duration:</strong> {rich.modesAndDuration.duration}
        </p>
        <div className="grid md:grid-cols-3 gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Classroom
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm font-medium">{rich.modesAndDuration.classroom.location}</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {rich.modesAndDuration.classroom.timing.map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Monitor className="h-5 w-5 text-primary" />
                Online Live
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <ul className="space-y-1 text-sm text-muted-foreground">
                {rich.modesAndDuration.online.timing.map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
              {rich.modesAndDuration.online.tools && (
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground mb-1">Tools used:</p>
                  <div className="flex flex-wrap gap-1">
                    {rich.modesAndDuration.online.tools.map((tool) => (
                      <Badge key={tool} variant="outline" className="text-xs">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          {rich.modesAndDuration.weekend && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Weekend
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {rich.modesAndDuration.weekend.timing.map((t, i) => (
                    <li key={i}>• {t}</li>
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
        <Card className="bg-muted/30">
          <CardContent className="pt-6 space-y-3">
            <p className="text-muted-foreground">{rich.fees.note}</p>
            {rich.fees.range && (
              <p className="text-muted-foreground">{rich.fees.range}</p>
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
                <p className="text-sm font-medium mb-2">Payment options:</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {rich.fees.paymentOptions.map((opt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                      {opt}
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
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Placement process — week by week</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2 text-sm text-muted-foreground list-decimal pl-5">
                {rich.placementSupport.process.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Partner companies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {rich.placementSupport.partnerCompanies.map((company) => (
                  <Badge key={company} variant="outline">
                    {company}
                  </Badge>
                ))}
              </div>
              <Link
                href="/placements"
                className="inline-block mt-4 text-sm text-primary hover:underline"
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
          <table className="w-full text-sm border rounded-lg overflow-hidden">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 font-semibold">Factor</th>
                <th className="text-left p-3 font-semibold text-primary">Archer Infotech</th>
                <th className="text-left p-3 font-semibold">Typical Pune institute</th>
              </tr>
            </thead>
            <tbody>
              {rich.comparison.rows.map((row, i) => (
                <tr key={i} className="border-t">
                  <td className="p-3 font-medium">{row.feature}</td>
                  <td className="p-3 text-emerald-700">{row.archer}</td>
                  <td className="p-3 text-muted-foreground">{row.typical}</td>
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
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            {rich.versusAlternative.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      )}

      {/* Section 13 — Prerequisites & how to start */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold">
          What are the prerequisites, and how do you start?
        </h2>
        <div className="space-y-3 text-muted-foreground leading-relaxed">
          {rich.prerequisitesAndStart.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <ol className="space-y-2 list-decimal pl-6 pt-2">
          {rich.prerequisitesAndStart.suggestedSteps.map((step, i) => (
            <li key={i} className="text-sm text-muted-foreground">{step}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
