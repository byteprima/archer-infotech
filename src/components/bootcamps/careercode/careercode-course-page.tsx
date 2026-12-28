import Link from "next/link";
import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Download,
  FolderGit2,
  GraduationCap,
  MapPin,
  Phone,
  IndianRupee,
  Signal,
} from "lucide-react";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { CareerCodeFoundationRegisterForm } from "@/components/bootcamps/careercode-foundation-register-form";
import { CareerCodeStyles } from "@/components/bootcamps/careercode/careercode-styles";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { FaqSection } from "@/components/seo/faq-section";
import { LastUpdated } from "@/components/seo/last-updated";
import {
  FOUNDATION_FEE,
  FOUNDATION_MODE,
  foundationCourses,
  type FoundationCourse,
  type FoundationCourseDetail,
} from "@/data/careercode-foundations";
import type { FoundationSyllabus, FoundationSyllabusModule } from "@/data/careercode-foundations-syllabi";
import { siteConfig } from "@/data/site-config";

/**
 * CareerCode Foundational Track course page (design 3, 2026-12-29).
 *
 * A conventional, professional course layout that matches the CareerCode
 * bootcamp page: lit-navy hero with a summary card, then a two-column body
 * with the content on the left and a sticky enrolment card on the right
 * (facts, register, syllabus PDF, on-this-page links). Full-width bands
 * for registration, FAQs and the other courses close the page.
 */

const ON_PAGE = [
  ["overview", "Overview"],
  ["syllabus", "Syllabus"],
  ["projects", "Projects"],
  ["format", "How classes run"],
  ["certificate", "Certificate"],
  ["register", "Register"],
  ["faqs", "FAQs"],
] as const;

function ev(location: string, slug: string) {
  return { bootcamp_slug: "careercode", course_slug: slug, location };
}

function stripPrefix(title: string) {
  return title.replace(/^(Phase|Unit) \d+\s*[–-]\s*/, "").replace(/^Module \d+\s*[–.-]\s*/, "");
}

function H2({ id, children, intro }: { id: string; children: React.ReactNode; intro?: string }) {
  return (
    <div className="mb-7">
      <h2 id={id} className="text-2xl font-bold tracking-[-0.02em] text-[#0E2440] md:text-[1.9rem]">
        {children}
      </h2>
      {intro && <p className="mt-2 text-[17px] leading-7 text-slate-600">{intro}</p>}
    </div>
  );
}

function ModuleRow({ module }: { module: FoundationSyllabusModule }) {
  const count = module.topics.length + module.sections.reduce((n, s) => n + s.items.length, 0);
  return (
    <details className="group border-t border-slate-100 first:border-t-0 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 outline-none hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E3A5F]">
        <BookOpen className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        <span className="flex-1 text-[15px] font-medium text-slate-800">{stripPrefix(module.title)}</span>
        <span className="hidden text-sm text-slate-500 sm:inline">{count} topics</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-5 pb-4 pl-12">
        {module.topics.length > 0 && (
          <ul className="list-disc space-y-1 pl-4 text-[15px] leading-6 text-slate-600 marker:text-slate-300 sm:columns-2 sm:gap-8">
            {module.topics.map((t) => (
              <li key={t} className="break-inside-avoid">{t}</li>
            ))}
          </ul>
        )}
        {module.sections.map((sec) => (
          <div key={sec.title} className="mt-3">
            <p className="text-sm font-semibold text-slate-800">{sec.title}</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-[15px] leading-6 text-slate-600 marker:text-slate-300 sm:columns-2 sm:gap-8">
              {sec.items.map((t) => (
                <li key={t} className="break-inside-avoid">{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

export function CareerCodeCoursePage({
  course,
  detail,
  syllabus,
  lastReviewed,
}: {
  course: FoundationCourse;
  detail: FoundationCourseDetail;
  syllabus: FoundationSyllabus;
  lastReviewed: string;
}) {
  const moduleCount = syllabus.units.reduce((n, u) => n + u.modules.length, 0);
  const others = foundationCourses.filter((c) => c.slug !== course.slug);
  const [titleMain, titleSub] = course.name.split(/:\s*/);
  const phone = siteConfig.contact.phone;

  const facts = [
    { icon: IndianRupee, label: "Course fee", value: FOUNDATION_FEE },
    { icon: Clock, label: "Duration", value: "3 months" },
    { icon: Signal, label: "Level", value: course.level },
    { icon: Code2, label: "Practice", value: detail.glance.practice },
    { icon: FolderGit2, label: "Projects", value: detail.glance.projects },
    { icon: MapPin, label: "Mode", value: `${FOUNDATION_MODE}: classroom in Kothrud and live online` },
    { icon: Award, label: "Certificate", value: "On meeting the criteria" },
  ];

  return (
    <div className="bg-white text-[#0E2440]">
      <CareerCodeStyles />

      {/* ─────────────── Hero ─────────────── */}
      <header className="cc-hero text-white">
        <div className="container mx-auto px-4 pb-14 pt-8 md:pb-20 md:pt-10">
          <Breadcrumbs
            variant="light"
            items={[
              { name: "Bootcamps", href: "/bootcamps" },
              { name: "CareerCode", href: "/bootcamps/careercode" },
              { name: course.shortName },
            ]}
          />

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-3 py-1 text-sm font-medium text-white/85">
                <GraduationCap className="h-4 w-4 text-[#F6C15A]" aria-hidden="true" />
                CareerCode Foundational Track
              </p>
              <h1 className="mt-5 text-[2.3rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.04]">
                {titleMain}
              </h1>
              <p className="mt-3 text-xl font-semibold text-white/80 sm:text-2xl">{titleSub}</p>
              <p className="mt-6 max-w-[60ch] text-[17px] leading-8 text-white/75">{course.tagline}</p>

              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Who this course is for">
                {["Second year", "Third year", "Final year"].map((y) => (
                  <li key={y} className="rounded-md bg-white/10 px-2.5 py-1 text-sm text-white/85">
                    {y}
                  </li>
                ))}
                {course.branches.slice(0, 3).map((b) => (
                  <li key={b} className="rounded-md border border-white/15 px-2.5 py-1 text-sm text-white/70">
                    {b}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <TrackedAnchor
                  href="#register"
                  event="enquiry_start"
                  properties={ev("hero", course.slug)}
                  className="cc-btn-gold inline-flex h-12 items-center justify-center rounded-xl px-6 font-semibold text-[#241500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E2440]"
                >
                  Register for the next batch
                </TrackedAnchor>
                <TrackedAnchor
href={course.pdfUrl}
                  target="_blank"
                  rel="noopener"
                  download
                  event="syllabus_download"
                  properties={ev("hero", course.slug)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/[0.06] px-6 font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download syllabus
                </TrackedAnchor>
              </div>
            </div>

            {/* Course at a glance */}
            <div className="cc-glass rounded-[22px] p-6">
              <h2 className="text-lg font-semibold">Course at a glance</h2>
              <dl className="mt-4 divide-y divide-white/10">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 py-3">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#F6C15A]" aria-hidden="true" />
                    <dt className="w-24 shrink-0 text-sm text-white/60">{label}</dt>
                    <dd className="text-[15px] font-semibold leading-snug">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </header>

      {/* ─────────────── Body: content + sticky enrolment card ─────────────── */}
      <div className="container mx-auto grid gap-12 px-4 py-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14 lg:py-20">
        <main className="min-w-0 space-y-16 md:space-y-20">
          {/* Overview */}
          <section id="overview" aria-labelledby="overview-heading" className="scroll-mt-28">
            <H2 id="overview-heading">About this course</H2>
            <div className="space-y-4 text-[17px] leading-8 text-slate-700">
              {detail.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="cc-panel mt-10 rounded-[20px] p-6 md:p-8">
              <h3 className="text-xl font-bold">What you will be able to do</h3>
              <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {detail.outcomes.map((o) => (
                  <li key={o} className="flex gap-3 text-[15px] leading-6 text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {detail.byYear.map((y) => (
                <div key={y.year} className="rounded-2xl border border-slate-200 p-5">
                  <p className="text-sm font-semibold text-[#B86A00]">{y.year}</p>
                  <h3 className="mt-1 font-bold leading-snug">{y.heading}</h3>
                  <p className="mt-2 text-[15px] leading-6 text-slate-600">{y.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl bg-[#F5F8FC] p-5 text-[15px] leading-6 text-slate-700">
              <span className="font-semibold text-[#0E2440]">Before you start: </span>
              {detail.prerequisites.join(". ")}.
            </div>
          </section>

          {/* Syllabus */}
          <section id="syllabus" aria-labelledby="syllabus-heading" className="scroll-mt-28">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <H2
                id="syllabus-heading"
                intro={`${syllabus.units.length} phases, ${moduleCount} modules. Open a phase to see its modules and topics.`}
              >
                Syllabus
              </H2>
              <TrackedAnchor
                href={course.pdfUrl}
                target="_blank"
                rel="noopener"
                download
                event="syllabus_download"
                properties={ev("syllabus_heading", course.slug)}
                className="mb-7 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] underline-offset-4 hover:underline"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download syllabus PDF
              </TrackedAnchor>
            </div>

            <div className="space-y-3">
              {syllabus.units.map((unit, i) => (
                <details
                  key={unit.title}
                  id={`phase-${i + 1}`}
                  open={i === 0}
                  className="group/unit cc-panel scroll-mt-28 overflow-hidden rounded-2xl [&>summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E3A5F]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0E2440] text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-snug">{stripPrefix(unit.title)}</span>
                      <span className="block text-sm text-slate-500">{unit.modules.length} modules</span>
                    </span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open/unit:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="border-t border-slate-200 bg-white">
                    {unit.modules.map((m) => (
                      <ModuleRow key={m.title} module={m} />
                    ))}
                    {unit.practicals.length > 0 && (
                      <div className="border-t border-slate-100 bg-amber-50/50 px-5 py-3 text-[15px] text-slate-700">
                        <span className="font-semibold">Practical work: </span>
                        {unit.practicals.join(" ")}
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>

            {/* A real program from the course */}
            <figure className="cc-hero mt-10 overflow-hidden rounded-[20px] text-white">
              <div>
                <pre className="overflow-x-auto bg-black/25 p-6 font-mono text-[13px] leading-6 text-slate-100">
                  <code>{detail.sampleProgram.code}</code>
                </pre>
                <figcaption className="p-6">
                  <p className="text-sm font-semibold text-[#F6C15A]">From the {detail.sampleProgram.phase.toLowerCase()} phase</p>
                  <p className="mt-1 text-lg font-bold leading-snug">{detail.sampleProgram.title}</p>
                  <ul className="mt-4 grid gap-3 text-[15px] leading-6 text-white/75 md:grid-cols-3">
                    {detail.sampleProgram.notes.map((n) => (
                      <li key={n} className="border-l-2 border-[#F6C15A]/70 pl-3">{n}</li>
                    ))}
                  </ul>
                </figcaption>
              </div>
            </figure>
          </section>

          {/* Projects */}
          <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-28">
            <H2 id="projects-heading" intro={detail.projectsIntro}>
              Projects
            </H2>
            <ol className="grid gap-4 md:grid-cols-3">
              {detail.miniProjects.map((p, i) => (
                <li key={p.title} className="cc-panel rounded-2xl p-5">
                  <p className="text-sm font-semibold text-[#B86A00]">Mini project {i + 1}</p>
                  <p className="mt-1 font-bold leading-snug">{p.title}</p>
                  <p className="mt-2 text-sm text-slate-600">{p.concepts}</p>
                </li>
              ))}
            </ol>

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-[15px]">
                  <caption className="bg-[#F5F8FC] px-5 py-3 text-left font-bold">{detail.capstones.length > 1 ? "Capstone options" : "Capstone project"}</caption>
                  <thead className="border-y border-slate-200 bg-slate-50 text-sm text-slate-500">
                    <tr>
                      <th scope="col" className="px-5 py-2 font-medium">Project</th>
                      <th scope="col" className="px-5 py-2 font-medium">Concepts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {detail.capstones.map((p) => (
                      <tr key={p.title}>
                        <td className="px-5 py-2.5 font-medium">{p.title}</td>
                        <td className="px-5 py-2.5 text-slate-600">{p.concepts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <h3 className="font-bold">What you submit for the capstone</h3>
                <ul className="mt-4 space-y-2.5">
                  {detail.capstoneDeliverables.map((d) => (
                    <li key={d} className="flex gap-2.5 text-[15px] text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Format */}
          <section id="format" aria-labelledby="format-heading" className="scroll-mt-28">
            <H2 id="format-heading">How classes run</H2>
            <dl className="overflow-hidden rounded-2xl border border-slate-200">
              {detail.classFormat.map((f, i) => (
                <div key={f.activity} className={`grid gap-1 px-5 py-3.5 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6 ${i % 2 ? "bg-slate-50/70" : "bg-white"}`}>
                  <dt className="font-semibold">{f.activity}</dt>
                  <dd className="text-[15px] text-slate-600">{f.detail}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-8 font-bold">Tools you will use</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {detail.tools.map((t) => (
                <li key={t} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-[0_1px_2px_rgba(14,36,64,0.05)]">
                  {t}
                </li>
              ))}
            </ul>
          </section>

          {/* Certificate + included */}
          <section id="certificate" aria-labelledby="certificate-heading" className="scroll-mt-28">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="cc-panel rounded-[20px] p-6">
                <Award className="h-7 w-7 text-[#B86A00]" aria-hidden="true" />
                <h2 id="certificate-heading" className="mt-3 text-xl font-bold">Certificate</h2>
                <p className="mt-1 text-[15px] text-slate-600">{detail.certificate.title}, issued by Archer Infotech, Pune.</p>
                <ul className="mt-4 space-y-2">
                  {detail.certificate.criteria.map((c) => (
                    <li key={c} className="flex gap-2.5 text-[15px] text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[20px] bg-[#F5F8FC] p-6">
                <h2 className="text-xl font-bold">What is included</h2>
                <ul className="mt-4 space-y-2">
                  {detail.included.map((d) => (
                    <li key={d} className="flex gap-2.5 text-[15px] text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Syllabus PDF */}
          <section id="syllabus-pdf" aria-labelledby="pdf-heading" className="scroll-mt-28">
            <div className="cc-panel flex flex-col gap-6 rounded-[20px] p-6 sm:flex-row sm:items-center md:p-8">
              <span className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-[#0E2440] text-xs font-bold tracking-wide text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_20px_-10px_rgba(14,36,64,0.8)]" aria-hidden="true">
                PDF
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="pdf-heading" className="text-2xl font-bold tracking-[-0.02em]">Download the syllabus</h2>
                <p className="mt-1.5 text-[15px] leading-6 text-slate-600">
                  Every phase, module, topic and practical assignment in one PDF, to share with your parents or
                  college. Free, no sign-up needed.
                </p>
              </div>
              <TrackedAnchor
                href={course.pdfUrl}
                target="_blank"
                rel="noopener"
                download
                event="syllabus_download"
                properties={ev("syllabus_card", course.slug)}
                className="cc-btn-ink inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-6 font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] focus-visible:ring-offset-2"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PDF
              </TrackedAnchor>
            </div>
          </section>
        </main>

        {/* Sticky enrolment card */}
        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Enrol">
          <div className="cc-panel overflow-hidden rounded-[20px]">
            <div className="cc-hero px-5 py-5 text-white">
              <p className="text-sm text-white/70">Course fee</p>
              <p className="mt-0.5 text-3xl font-extrabold tracking-[-0.02em]">{FOUNDATION_FEE}</p>
              <p className="mt-1 text-sm text-white/70">{FOUNDATION_MODE} mode, weekday evenings or weekends</p>
            </div>
            <div className="space-y-3 p-5">
              <TrackedAnchor
                href="#register"
                event="enquiry_start"
                properties={ev("sidebar", course.slug)}
                className="cc-btn-gold flex h-11 w-full items-center justify-center rounded-xl font-semibold text-[#241500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] focus-visible:ring-offset-2"
              >
                Register now
              </TrackedAnchor>
              <TrackedAnchor
                href={course.pdfUrl}
                target="_blank"
                rel="noopener"
                download
                event="syllabus_download"
                properties={ev("sidebar", course.slug)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white font-semibold text-[#1E3A5F] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download syllabus
              </TrackedAnchor>
              <TrackedAnchor
                href={`tel:${phone.replace(/\s/g, "")}`}
                event="phone_click"
                properties={ev("sidebar", course.slug)}
                className="flex items-center justify-center gap-2 pt-1 text-sm font-medium text-slate-600 hover:text-[#0E2440]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Talk to a counsellor: {phone}
              </TrackedAnchor>
            </div>
            <nav aria-label="On this page" className="hidden border-t border-slate-100 p-5 lg:block">
              <p className="text-sm font-semibold">On this page</p>
              <ul className="mt-2 space-y-0.5">
                {ON_PAGE.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="block rounded-md px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#0E2440]">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>
      </div>

      {/* ─────────────── Register ─────────────── */}
      <section id="register" aria-labelledby="register-heading" className="scroll-mt-24 bg-[#F5F8FC] py-16 md:py-20">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-16">
          <div>
            <h2 id="register-heading" className="text-3xl font-bold tracking-[-0.025em] md:text-[2.4rem] md:leading-[1.1]">
              Register for the next batch
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">It takes about a minute. Nothing is payable now.</p>
            <ol className="mt-8 space-y-5">
              {[
                ["A counsellor calls you", "Usually within one working day, with batch dates, timings and the fee."],
                ["You choose a batch", "Hybrid mode, classroom in Kothrud and live online, on weekday evenings or weekends."],
                ["You start the course", detail.firstClass],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0E2440] text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-semibold">{t}</span>
                    <span className="block text-[15px] text-slate-600">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-8 flex items-center gap-2 text-[15px] text-slate-600">
              <CalendarDays className="h-4 w-4 text-[#B86A00]" aria-hidden="true" />
              Batches are planned around college hours.
            </p>
          </div>
          <div className="cc-panel min-w-0 rounded-[20px]">
            <CareerCodeFoundationRegisterForm courseSlug={course.slug} />
          </div>
        </div>
      </section>

      {/* ─────────────── FAQ ─────────────── */}
      <FaqSection heading="Frequently asked questions" items={detail.faqs} />

      {/* ─────────────── Other courses ─────────────── */}
      <section aria-labelledby="other-heading" className="border-t border-slate-200 py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="other-heading" className="text-2xl font-bold tracking-[-0.02em]">
              Other Foundational Track courses
            </h2>
            <Link href="/bootcamps/careercode#foundational-track" className="text-sm font-semibold text-[#1E3A5F] underline underline-offset-4">
              View all on the CareerCode page
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {others.map((c) => (
              <li key={c.slug} className="cc-panel flex flex-col rounded-2xl p-5">
                <p className="font-bold leading-snug">{c.shortName}</p>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{c.subtitle}</p>
                <TrackedAnchor
                  href={c.pdfUrl}
                  target="_blank"
                  rel="noopener"
                  event="syllabus_download"
                  properties={ev("other_courses", c.slug)}
                  className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-[#1E3A5F] underline-offset-4 hover:underline"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Syllabus PDF
                </TrackedAnchor>
              </li>
            ))}
          </ul>
          <LastUpdated iso={lastReviewed} className="mt-8 text-sm text-slate-500" />
        </div>
      </section>
    </div>
  );
}
