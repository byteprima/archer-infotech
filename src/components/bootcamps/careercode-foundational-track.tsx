import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle, Clock, FileDown, GraduationCap, Layers } from "lucide-react";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { CareerCodeFoundationRegisterForm } from "@/components/bootcamps/careercode-foundation-register-form";
import { foundationCourses } from "@/data/careercode-foundations";

/**
 * "Foundational Track" block on the CareerCode page.
 *
 * Six foundation courses for second, third and final-year students, each
 * with a syllabus PDF. A course with its own detail page links to it; the
 * rest register through the form at the bottom of this block.
 *
 * The syllabus PDFs are linked directly rather than gated: a student
 * comparing six courses should not have to fill a form six times. The
 * gated download lives on each course's detail page.
 */

const TONES = ["#1F3A5F", "#0F766E", "#7A4AA0", "#B45309", "#B91C1C", "#1D4ED8"];

export function CareerCodeFoundationalTrack() {
  return (
    <section
      id="foundational-track"
      aria-labelledby="foundational-track-heading"
      className="scroll-mt-24 border-y bg-muted/30 py-16 md:py-20"
    >
      <div className="container mx-auto px-4">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-secondary">
              CareerCode · Foundational Track
            </p>
            <h2 id="foundational-track-heading" className="mt-3 text-3xl font-bold text-balance md:text-4xl">
              Foundational Track: the base every specialisation is built on
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
              For second, third and final-year engineering students. Each course runs for three months
              alongside college and is about 70% hands-on coding. It ends with a capstone project on
              your own GitHub profile. Pick the course that matches your branch and goals, read its full
              syllabus, then register.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2 list-none p-0 text-sm font-semibold" aria-label="Who the Foundational Track is for">
            {["Second year", "Third year", "Final year"].map((y) => (
              <li key={y} className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5">
                <GraduationCap className="h-4 w-4 text-secondary" aria-hidden="true" />
                {y}
              </li>
            ))}
          </ul>
        </div>

        <ul className="grid gap-6 list-none p-0 md:grid-cols-2 xl:grid-cols-3">
          {foundationCourses.map((course, i) => {
            const tone = TONES[i % TONES.length];
            const href = `/bootcamps/careercode/${course.slug}`;
            return (
              <li
                key={course.slug}
                style={{ ["--tone" as string]: tone }}
                className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-background shadow-sm transition-shadow hover:shadow-md"
              >
                <span aria-hidden="true" className="h-1.5 bg-[var(--tone)]" />
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--tone)]/10 text-sm font-bold text-[var(--tone)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {course.duration}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold leading-snug">
                    {course.published ? (
                      <Link href={href} className="hover:text-[var(--tone)]">
                        {course.name}
                      </Link>
                    ) : (
                      course.name
                    )}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{course.subtitle}</p>
                  <p className="mt-3 text-sm font-medium italic text-[var(--tone)]">{course.tagline}</p>

                  <ul className="mt-4 flex flex-wrap gap-1.5 list-none p-0" aria-label={`${course.shortName} topics`}>
                    {course.highlights.map((h) => (
                      <li key={h} className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                        {h}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                    <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="font-semibold text-foreground">Best for: </span>
                      {course.branches.join(" · ")}
                    </span>
                  </p>

                  <div className="mt-auto flex flex-wrap gap-2 pt-6">
                    {course.published ? (
                      <Link
                        href={href}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--tone)] px-4 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                      >
                        View course
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <TrackedAnchor
                        href="#foundation-register"
                        data-careercode-course={course.slug}
                        event="enquiry_start"
                        properties={{ bootcamp_slug: "careercode", course_slug: course.slug, location: "foundational_track_card" }}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--tone)] px-4 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                      >
                        Register
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </TrackedAnchor>
                    )}
                    <TrackedAnchor
                      href={course.pdfUrl}
                      event="syllabus_download"
                      properties={{ bootcamp_slug: "careercode", course_slug: course.slug, location: "foundational_track_card" }}
                      className="inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-semibold hover:bg-muted"
                      target="_blank"
                      rel="noopener"
                    >
                      <FileDown className="h-4 w-4" aria-hidden="true" />
                      Syllabus PDF
                    </TrackedAnchor>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div
          id="foundation-register"
          className="mt-12 grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-start"
        >
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-secondary">Register</p>
            <h3 className="mt-3 text-2xl font-bold md:text-3xl">Register for a foundation course</h3>
            <p className="mt-3 text-muted-foreground">
              Pick a course and tell us your year and branch. A counsellor will call you with the next
              batch dates, timings and fee.
            </p>
            <ul className="mt-5 space-y-3 list-none p-0 text-sm">
              {[
                "Takes about a minute. No payment now.",
                "Classroom batches at Kothrud, Pune, and live online.",
                "Weekday-evening and weekend batches, planned around college.",
                "You get an enquiry reference to quote when we call.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Not sure which course fits? Register anyway and pick the closest one. The counsellor will help you choose.
            </p>
          </div>
          <div className="min-w-0 overflow-hidden rounded-3xl border bg-background shadow-lg">
            <span aria-hidden="true" className="block h-1.5 bg-gradient-to-r from-primary via-secondary to-accent" />
            <CareerCodeFoundationRegisterForm courseSlug="" />
          </div>
        </div>
      </div>
    </section>
  );
}
