import Link from "next/link";
import { CalendarDays, Check, Download, MapPin, X } from "lucide-react";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { CareerCodeFoundationRegisterForm } from "@/components/bootcamps/careercode-foundation-register-form";
import { CareerCodeTrackExplorer, type ExplorerTrack } from "@/components/bootcamps/careercode/careercode-track-explorer";
import { CareerCodeCertificates } from "@/components/bootcamps/careercode/careercode-certificates";
import { CareerCodeStyles } from "@/components/bootcamps/careercode/careercode-styles";
import { CareerCodeYearPicker } from "@/components/bootcamps/careercode/careercode-year-picker";
import { ReportDownloadForm } from "@/components/reports/report-download-form";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { FaqSection } from "@/components/seo/faq-section";
import { LastUpdated } from "@/components/seo/last-updated";
import type { Bootcamp } from "@/data/bootcamps";
import { FOUNDATION_FEE, FOUNDATION_MODE, foundationCourses } from "@/data/careercode-foundations";

/**
 * CareerCode bootcamp page, redesign of 2026-12-29.
 *
 * Brief: simpler and calmer (fewer blocks), glossier finish. About twenty
 * template sections become nine. The one bold element is the hero's glass
 * "which year are you in?" path; everything else is quiet white or cloud
 * bands with soft, lit panels.
 *
 * Content still comes from src/data/bootcamps.ts. Sections dropped from
 * the template (comparison table, "versus", tools grid, partner list) stay
 * in the data and can be restored. Type is Inter only: it is the preloaded
 * LCP font, so no second webfont.
 */

/** Track name → id used by the register form and analytics. */
const TRACK_IDS: Record<string, string> = {
  "Frontend Developer": "frontend",
  "Backend Developer": "backend",
  "Full Stack Developer": "full-stack",
  "Data Science and Analytics": "data-science",
  "AI and Machine Learning Engineer": "ai-ml",
  "Database Administrator": "database",
};

/** Which cited salary band belongs to which track (no band for the others). */
const SALARY_FOR_TRACK: Record<string, string> = {
  frontend: "React",
  "full-stack": "Full Stack",
  "data-science": "Data Analyst",
  "ai-ml": "ML Engineer",
};

interface NextBatch {
  startDate: Date | string;
  mode: string | null;
}

function ev(location: string, extra: Record<string, string> = {}) {
  return { bootcamp_slug: "careercode", location, ...extra };
}

function SectionTitle({ id, title, intro, onDark = false }: { id: string; title: string; intro?: string; onDark?: boolean }) {
  return (
    <div className="max-w-2xl">
      <h2
        id={id}
        className={`text-3xl font-bold tracking-[-0.025em] text-balance md:text-[2.4rem] md:leading-[1.1] ${onDark ? "text-white" : "text-[#0E2440]"}`}
      >
        {title}
      </h2>
      {intro && <p className={`mt-4 text-lg leading-8 ${onDark ? "text-white/75" : "text-slate-600"}`}>{intro}</p>}
    </div>
  );
}

export function CareerCodePage({
  bootcamp,
  nextBatch,
  lastReviewed,
}: {
  bootcamp: Bootcamp;
  nextBatch: NextBatch | null;
  lastReviewed: string;
}) {
  const salaryBands = bootcamp.careerOutcomes?.salaryBands ?? [];
  const tracks: ExplorerTrack[] = (bootcamp.tracks ?? []).map((t) => {
    const id = TRACK_IDS[t.name] ?? t.name.toLowerCase().replace(/\W+/g, "-");
    const key = SALARY_FOR_TRACK[id];
    return {
      id,
      name: t.name,
      subtitle: t.subtitle,
      roles: t.skills,
      modules: t.modules,
      salary: key ? salaryBands.find((b) => b.role.includes(key)) : undefined,
    };
  });
  const trackOptions = tracks.map((t) => ({
    value: `track-${t.id}`,
    label: `Specialisation track: ${t.name}`,
    shortName: `${t.name} track`,
  }));

  const detail = (label: string) => bootcamp.details.find((d) => d.label === label)?.value ?? "";
  const batchDate = nextBatch
    ? new Date(nextBatch.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : null;

  // The template's first "not for you" line sends final-year students away,
  // which contradicts the Foundational Track. The year picker covers them.
  const notFor = (bootcamp.notForYou ?? []).filter((s) => !s.startsWith("Final-year")).slice(0, 4);
  const fitFor = [
    "You are in any year of BE / BTech, BCA or BSc Computer Science, in any branch",
    "You want practical coding skills beyond what your college syllabus covers",
    "You want internships in second or third year, not only placements in final year",
    "You want a GitHub profile and projects that grow every semester",
  ];

  return (
    <div className="bg-white text-[#0E2440]">
      <CareerCodeStyles />

      {/* ─────────────── 1. Hero ─────────────── */}
      <header className="cc-hero relative overflow-hidden text-white">
        <div className="container relative mx-auto px-4 pb-16 pt-8 md:pb-24 md:pt-10">
          <Breadcrumbs variant="light" items={[{ name: "Bootcamps", href: "/bootcamps" }, { name: "CareerCode" }]} />

          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
            <div>
              <p className="text-base font-medium text-white/70">
                CareerCode bootcamp for engineering, BCA and BSc CS students
              </p>
              <h1 id="bootcamp-title" className="mt-4 text-[2.4rem] font-extrabold leading-[1.08] tracking-[-0.025em] sm:leading-[1.03] sm:tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.25rem]">
                Learn what your degree leaves out, one semester at a time
              </h1>
              <p className="mt-6 max-w-[58ch] text-lg leading-8 text-white/80">
                CareerCode runs alongside college from first year to final year. You learn one or two
                technologies a semester in your chosen track, build a project at every level, and reach
                placement season with a portfolio already on GitHub.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <TrackedAnchor
                  href="#register"
                  event="enquiry_start"
                  properties={ev("hero")}
                  className="cc-btn-gold inline-flex h-12 items-center justify-center rounded-xl px-6 font-semibold text-[#241500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E2440]"
                >
                  Book a free counselling session
                </TrackedAnchor>
                <a
                  href="#foundational-track"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 bg-white/[0.06] px-6 font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  See the courses
                </a>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4">
                {[
                  ["Pace", detail("Pace")],
                  ["Tracks", "6 specialisations"],
                  ["Mode", "Kothrud, Pune or online"],
                  ["Next batch", batchDate ?? "Weekday and weekend"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-sm text-white/55">{k}</dt>
                    <dd className="mt-1 text-[15px] font-semibold leading-snug">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <CareerCodeYearPicker />
          </div>
        </div>
      </header>

      {/* ─────────────── 2. Foundational Track ─────────────── */}
      <section id="foundational-track" aria-labelledby="ft-heading" className="scroll-mt-24 bg-[#F5F8FC] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionTitle
              id="ft-heading"
              title="Foundational Track"
              intro="Three-month courses for second, third and final-year students. Each one is mostly hands-on coding, ends with a capstone project on your GitHub, and has a full syllabus PDF."
            />
            <div className="cc-panel flex items-center gap-4 rounded-2xl px-5 py-3.5">
              <p className="text-3xl font-extrabold tracking-[-0.02em]">{FOUNDATION_FEE}</p>
              <p className="text-sm leading-5 text-slate-600">
                per course, {FOUNDATION_MODE.toLowerCase()} mode
                <br />
                classroom in Kothrud and live online
              </p>
            </div>
          </div>

          <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {foundationCourses.map((c) => {
              const page = `/bootcamps/careercode/${c.slug}`;
              return (
                <li key={c.slug} className="cc-panel flex flex-col rounded-[20px] p-6">
                  <h3 className="text-xl font-bold leading-snug tracking-[-0.015em]">
                    {c.published ? (
                      <Link href={page} className="hover:underline hover:underline-offset-4">
                        {c.shortName}
                      </Link>
                    ) : (
                      c.shortName
                    )}
                  </h3>
                  <p className="mt-2 text-[15px] leading-6 text-slate-600">{c.subtitle}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {c.highlights.slice(0, 5).map((h) => (
                      <li key={h} className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] text-slate-700">
                        {h}
                      </li>
                    ))}
                  </ul>
                  <p className="mb-5 mt-4 text-sm text-slate-500">For {c.branches.slice(0, 3).join(", ")}</p>
                  <div className="mt-auto flex items-baseline justify-between gap-3 rounded-xl bg-[#F5F8FC] px-4 py-3">
                    <span className="text-2xl font-extrabold tracking-[-0.02em]">{FOUNDATION_FEE}</span>
                    <span className="text-sm text-slate-600">3 months, {FOUNDATION_MODE.toLowerCase()}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                    {c.published ? (
                      <Link
                        href={page}
                        className="cc-btn-ink inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] focus-visible:ring-offset-2"
                      >
                        View course
                      </Link>
                    ) : (
                      <a
                        href="#register"
                        data-careercode-course={c.slug}
                        className="cc-btn-ink inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] focus-visible:ring-offset-2"
                      >
                        Register
                      </a>
                    )}
                    <TrackedAnchor
                      href={c.pdfUrl}
                      target="_blank"
                      rel="noopener"
                      event="syllabus_download"
                      properties={ev("foundation_card", { course_slug: c.slug })}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] underline-offset-4 hover:underline"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Syllabus PDF
                    </TrackedAnchor>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ─────────────── 3. Specialisation tracks ─────────────── */}
      <section id="curriculum" aria-labelledby="tracks-heading" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <SectionTitle
            id="tracks-heading"
            title="Six specialisation tracks"
            intro="You choose one track in a counselling session, based on the job you want. Each track runs semester by semester and ends in internship preparation."
          />
          <div className="mt-10">
            <CareerCodeTrackExplorer tracks={tracks} />
          </div>
        </div>
      </section>

      {/* ─────────────── 4. Career skills in every track ─────────────── */}
      <section aria-labelledby="skills-heading" className="bg-[#F5F8FC] py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionTitle
            id="skills-heading"
            title="Career skills in every track"
            intro="Companies test communication, aptitude and interviews as well as code. These are part of every track, whichever one you choose."
          />
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {bootcamp.commonModules.map((m) => (
              <li key={m.title} className="border-t border-slate-200 py-4">
                <p className="flex items-center gap-2 font-semibold">
                  <Check className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                  {m.title}
                </p>
                <p className="mt-1 pl-6 text-[15px] leading-6 text-slate-600">{m.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─────────────── 5. Is it right for you ─────────────── */}
      <section aria-labelledby="fit-heading" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <SectionTitle id="fit-heading" title="Is CareerCode right for you?" />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="cc-panel rounded-[20px] p-6 md:p-8">
              <h3 className="text-lg font-bold">It suits you if</h3>
              <ul className="mt-4 space-y-3">
                {fitFor.map((s) => (
                  <li key={s} className="flex gap-3 text-[15px] leading-6 text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 ring-1 ring-teal-200">
                      <Check className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[20px] border border-slate-200 bg-slate-50/60 p-6 md:p-8">
              <h3 className="text-lg font-bold">It is not the right fit if</h3>
              <ul className="mt-4 space-y-3">
                {notFor.map((s) => (
                  <li key={s} className="flex gap-3 text-[15px] leading-6 text-slate-600">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-slate-300">
                      <X className="h-3 w-3 text-slate-500" aria-hidden="true" />
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── 6. Portfolio ─────────────── */}
      <section id="projects" aria-labelledby="projects-heading" className="cc-hero scroll-mt-24 py-16 text-white md:py-24">
        <div className="container mx-auto px-4">
          <SectionTitle
            id="projects-heading"
            onDark
            title="A portfolio that grows every semester"
            intro="Every block ends with something you built, reviewed by a mentor who stays with you across semesters."
          />
          <ol className="mt-10 grid gap-5 lg:grid-cols-3">
            {bootcamp.projects?.map((p, i) => (
              <li key={p.title} className="cc-glass rounded-[20px] p-6">
                <p className="text-sm font-semibold text-[#F6C15A]">{["Every semester", "Every level", "Final year"][i]}</p>
                <h3 className="mt-2 text-xl font-bold leading-snug">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-6 text-white/75">{p.description}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {p.technologies.map((t) => (
                    <li key={t} className="rounded-md bg-white/10 px-2 py-0.5 text-[13px] text-white/85">
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          {bootcamp.placementSupport && (
            <p className="mt-8 max-w-[75ch] text-[15px] leading-7 text-white/65">
              CareerCode is training, not a placement programme, and there is no placement guarantee. Your
              placements run through your college. What changes is what you bring to them.
            </p>
          )}
        </div>
      </section>

      <CareerCodeCertificates />

      {/* ─────────────── 7. Fees, batches, syllabus PDF ─────────────── */}
      <section id="fees" aria-labelledby="fees-heading" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionTitle id="fees-heading" title="Fees and batches" />
            {bootcamp.fees && <p className="mt-4 leading-7 text-slate-600">{bootcamp.fees.note}</p>}
            <dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
              {[
                ["Designed for", detail("Designed For")],
                ["Batch timings", detail("Batch Timings")],
                ["Mode", detail("Mode")],
                ["Language", detail("Language")],
                ["Certificate", detail("Certification")],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[140px_minmax(0,1fr)] gap-4 py-3 text-[15px]">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            {bootcamp.fees?.paymentOptions && (
              <ul className="mt-6 space-y-2">
                {bootcamp.fees.paymentOptions.map((o) => (
                  <li key={o} className="flex gap-2.5 text-[15px] text-slate-700">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                    {o}
                  </li>
                ))}
              </ul>
            )}
            {batchDate && (
              <p className="mt-6 flex items-center gap-2 font-semibold">
                <CalendarDays className="h-4 w-4 text-[#B86A00]" aria-hidden="true" />
                Next batch starts {batchDate}
                {nextBatch?.mode ? ` (${nextBatch.mode === "online" ? "online" : "classroom"})` : ""}
              </p>
            )}
          </div>
          {bootcamp.syllabusDownload && (
            <div id="syllabus" className="cc-panel scroll-mt-24 self-start rounded-[20px] p-6 md:p-8">
              <h2 className="text-2xl font-bold tracking-[-0.02em]">Get the full syllabus</h2>
              <p className="mt-2 text-[15px] leading-6 text-slate-600">
                All six tracks semester by semester, plus the career skills modules, in one PDF.
              </p>
              <div className="mt-5">
                <ReportDownloadForm
                  reportSlug={bootcamp.syllabusDownload.slug}
                  pdfUrl={bootcamp.syllabusDownload.pdfUrl}
                  reportTitle={bootcamp.syllabusDownload.title}
                  nounLabel="syllabus"
                  bare
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─────────────── 8. Register ─────────────── */}
      <section id="register" aria-labelledby="register-heading" className="scroll-mt-24 bg-[#F5F8FC] py-16 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-16">
          <div>
            <SectionTitle
              id="register-heading"
              title="Register or book a counselling session"
              intro="Choose a foundation course or a specialisation track. A counsellor calls you, usually within one working day, with batch dates and the fee. Nothing is payable now."
            />
            <ul className="mt-8 space-y-3 text-[15px] text-slate-700">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#B86A00]" aria-hidden="true" />
                Classroom in Kothrud, Pune, or live online
              </li>
              <li className="flex items-center gap-2.5">
                <CalendarDays className="h-4 w-4 text-[#B86A00]" aria-hidden="true" />
                Weekday and weekend batches, planned around college hours
              </li>
            </ul>
          </div>
          <div className="cc-panel min-w-0 rounded-[20px]">
            <CareerCodeFoundationRegisterForm courseSlug="" extraOptions={trackOptions} />
          </div>
        </div>
      </section>

      {/* ─────────────── 9. FAQ ─────────────── */}
      <FaqSection heading="Questions students ask" items={bootcamp.faqs} withSchema={false} />

      {/* Related courses: kept as a slim link list for internal linking. */}
      {bootcamp.relatedCourses && bootcamp.relatedCourses.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-slate-200 py-12">
          <div className="container mx-auto px-4">
            <h2 id="related-heading" className="text-lg font-bold">
              Single-technology courses that pair with a track
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {bootcamp.relatedCourses.map((c) => (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    className="inline-flex rounded-full border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-[#1E3A5F] transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
            <LastUpdated iso={lastReviewed} className="mt-8 text-sm text-slate-500" />
          </div>
        </section>
      )}
    </div>
  );
}
