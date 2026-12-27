/**
 * Course page for the two Career & Employability Skills courses.
 *
 * Server-rendered from src/data/career-skills.ts, so the full syllabus,
 * sample lesson text and FAQs are in the initial HTML. Only the two sample
 * activities and the enquiry form are client components.
 *
 * Empty-data rules (from the brief): no fee, batch, trainer, testimonial or
 * rating sections unless real data exists. Without a confirmed batch the
 * page says "Enquire about fees and upcoming batches" and links to the form.
 */

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Target,
  Users,
} from "lucide-react";
import type { Batch } from "@/db/schema";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { PageEvent } from "@/components/analytics/page-event";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { LastUpdated } from "@/components/seo/last-updated";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { SectionHeading } from "@/components/page/section-heading";
import { StatBand, type Stat } from "@/components/page/stat-band";
import {
  CAREER_SKILLS_CATEGORY,
  aptitudeSample,
  careerSkillsCourses,
  englishSample,
  moduleLabel,
  totalHours,
  type CareerSkillsCourse,
} from "@/data/career-skills";
import { getCourse } from "@/data/courses";
import { siteConfig } from "@/data/site-config";
import { getTrainersForCourse } from "@/data/team";
import { AptitudeSample } from "./aptitude-sample";
import { EnglishSample } from "./english-sample";
import { CareerSkillsEnquiryForm } from "./course-enquiry-form";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://archerinfotech.in";
const TONE: Record<CareerSkillsCourse["id"], string> = {
  "aptitude-reasoning": "#2F6690",
  "english-communication": "#12776E",
};

const phoneHref = `tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`;
const whatsappHref = `https://wa.me/${siteConfig.contact.phone.replace(/\D/g, "")}`;

function coursePath(c: CareerSkillsCourse) {
  return `/courses/${CAREER_SKILLS_CATEGORY.slug}/${c.slug}`;
}

/* ───────────── JSON-LD: truthful Course only ─────────────
   No offers/price (none confirmed), no rating, and a CourseInstance only
   when a real upcoming batch exists. Google retired Course info rich
   results in Sept 2025; this markup is for entity clarity, not a promised
   rich result. */
function CareerSkillsCourseJsonLd({
  course,
  lastReviewed,
  batch,
}: {
  course: CareerSkillsCourse;
  lastReviewed: string;
  batch: Batch | null;
}) {
  const url = `${baseUrl}${coursePath(course)}`;
  const hours = totalHours(course);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${url}#course`,
    name: course.title,
    description: course.overview,
    url,
    provider: { "@id": `${baseUrl}/#organization` },
    inLanguage: "en-IN",
    about: CAREER_SKILLS_CATEGORY.name,
    educationalLevel: course.levelLabel,
    timeRequired: `PT${hours}H`,
    teaches: course.outcomes,
    coursePrerequisites: course.prerequisites,
    dateModified: lastReviewed,
    audience: { "@type": "EducationalAudience", educationalRole: "student" },
    syllabusSections: course.modules.map((m) => ({
      "@type": "Syllabus",
      position: m.position,
      name: m.title,
      timeRequired: `PT${m.hours}H`,
      description: m.topics.join(" "),
    })),
    ...(batch && {
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: batch.mode === "online" ? "Online" : "Onsite",
        startDate: new Date(batch.startDate).toISOString().slice(0, 10),
        courseWorkload: `PT${hours}H`,
        ...(batch.mode !== "online" && {
          location: { "@type": "Place", name: siteConfig.name, address: siteConfig.contact.address.city },
        }),
      },
    }),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

/* ───────────── Hero visuals (derived from data, decorative) ───────────── */

function ModuleHoursChart({ course }: { course: CareerSkillsCourse }) {
  const max = Math.max(...course.modules.map((m) => m.hours));
  return (
    <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">Guided hours per module</p>
      <div className="mt-5 flex h-40 items-end gap-1.5" aria-hidden="true">
        {course.modules.map((m) => (
          <div key={m.position} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] font-semibold tabular-nums text-white/70">{m.hours}</span>
            <span
              className="w-full rounded-t-md bg-gradient-to-t from-secondary to-secondary-bright"
              style={{ height: `${(m.hours / max) * 120}px` }}
            />
            <span className="text-[10px] tabular-nums text-white/50">{String(m.position).padStart(2, "0")}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-white/75">
        {totalHours(course)} hours across {course.modules.length} modules. The longest is {moduleLabel(9)}, data
        interpretation.
      </p>
    </div>
  );
}

function RubricChart({ course }: { course: CareerSkillsCourse }) {
  return (
    <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">What the trainer assesses</p>
      <ul className="mt-5 space-y-3 list-none p-0">
        {course.assessment.rows.map((r) => (
          <li key={r.component}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 text-white/85">{r.component}</span>
              <span className="shrink-0 font-semibold tabular-nums">{r.weight}%</span>
            </div>
            <span className="mt-1 block h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <span className="block h-full rounded-full bg-gradient-to-r from-secondary to-secondary-bright" style={{ width: `${r.weight * 4}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-white/75">Spoken clarity carries the most weight. Every skill is rated on a published four-point scale.</p>
    </div>
  );
}

/* ───────────── Syllabus module (native disclosure) ───────────── */

function ModuleItem({ m }: { m: CareerSkillsCourse["modules"][number] }) {
  return (
    <li className="min-w-0">
      <details id={`module-${String(m.position).padStart(2, "0")}`} className="group min-w-0 scroll-mt-28 rounded-2xl border bg-background shadow-sm open:shadow-md">
        <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 md:p-5 [&::-webkit-details-marker]:hidden">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--tone)]/10 text-sm font-bold tabular-nums text-[var(--tone)]">
            {String(m.position).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{moduleLabel(m.position)}</span>
            <h3 className="font-semibold leading-snug">{m.title}</h3>
          </span>
          <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold tabular-nums">{m.hours} h</span>
          <span aria-hidden="true" className="shrink-0 text-muted-foreground transition-transform group-open:rotate-90">
            <ArrowRight className="h-4 w-4" />
          </span>
        </summary>
        <div className="border-t px-4 pb-5 pt-4 md:px-5">
          {m.split ? (
            <ul className="space-y-2 list-none p-0 text-sm">
              {m.split.map((s) => (
                <li key={s.detail} className="flex gap-3">
                  <span className="w-24 shrink-0 font-semibold tabular-nums text-[var(--tone)]">{s.label}</span>
                  <span className="min-w-0">{s.detail}</span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="space-y-2 list-none p-0 text-sm">
              {m.topics.map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                  <span className="min-w-0">{t}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 rounded-xl bg-[var(--tone)]/[0.06] p-3 text-sm">
            <span className="font-semibold text-[var(--tone)]">Practice task: </span>
            {m.practice}
          </p>
        </div>
      </details>
    </li>
  );
}

/* ───────────── Page ───────────── */

export function CareerSkillsCoursePage({
  course,
  lastReviewed,
  nextBatch,
}: {
  course: CareerSkillsCourse;
  lastReviewed: string;
  nextBatch: Batch | null;
}) {
  const hours = totalHours(course);
  const companion = careerSkillsCourses[course.companion];
  const isApt = course.id === "aptitude-reasoning";
  const path = coursePath(course);
  const tone = { ["--tone" as string]: TONE[course.id] } as React.CSSProperties;
  const trainers = getTrainersForCourse(course.slug);
  const related = course.relatedSlugs.map((s) => getCourse(s)).filter((c) => Boolean(c));
  const ev = (location: string) => ({ course_id: course.id, location });
  const batchDate = nextBatch
    ? new Date(nextBatch.startDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : null;

  const stats: Stat[] = [
    { value: `${hours}`, label: "Guided hours", icon: Clock, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
    { value: `${course.modules.length}`, label: "Modules, each with a practice task", icon: Layers, tone: "bg-secondary/15 text-secondary", bar: "bg-secondary" },
    { value: `${course.assessment.rows.length}`, label: isApt ? "Assessed components" : "Skills on the rubric", icon: ClipboardCheck, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
    { value: "0", label: "Programming needed", icon: GraduationCap, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
  ];

  const onThisPage = [
    { href: "#who", label: "Who it's for" },
    { href: "#sample", label: isApt ? "Sample question" : "Sample task" },
    { href: "#syllabus", label: "Syllabus" },
    { href: "#assessment", label: "Assessment" },
    { href: "#batches", label: "Fees & batches" },
    { href: "#faqs", label: "FAQs" },
    { href: "#enquiry", label: "Enquire" },
  ];

  const facts: { label: string; value: string }[] = [
    { label: "Duration", value: `${hours} guided hours` },
    { label: "Modules", value: `${course.modules.length}` },
    { label: "Level", value: course.levelLabel },
    { label: "Sample timetable", value: `${course.sampleTimetable} (illustrative)` },
    { label: "Before you start", value: course.prerequisites[0] },
    { label: "Programming", value: "Not required" },
    { label: "Delivery", value: nextBatch ? (nextBatch.mode === "online" ? "Live online" : "Classroom, Kothrud") : "Confirmed at enquiry" },
  ];

  return (
    <div style={tone}>
      <PageEvent event="course_page_viewed" properties={{ course_id: course.id, category_slug: CAREER_SKILLS_CATEGORY.slug, course_slug: course.slug }} />
      <CareerSkillsCourseJsonLd course={course} lastReviewed={lastReviewed} batch={nextBatch} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Courses", url: "/courses" },
          { name: CAREER_SKILLS_CATEGORY.name, url: `/courses/${CAREER_SKILLS_CATEGORY.slug}` },
          { name: course.title, url: path },
        ]}
      />

      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden gradient-hero pb-16 pt-6 text-white md:pb-20">
        <HeroBackdrop glow />
        <div className="relative container mx-auto px-4">
          <Breadcrumbs
            variant="light"
            items={[
              { name: "Courses", href: "/courses" },
              { name: CAREER_SKILLS_CATEGORY.name, href: `/courses/${CAREER_SKILLS_CATEGORY.slug}` },
              { name: course.shortTitle, href: path },
            ]}
          />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
            <div className="min-w-0">
              <p className="mb-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-secondary-bright">
                {course.kicker}
              </p>
              <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-5xl">{course.h1}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{course.hero}</p>
              <ul className="mt-6 flex flex-wrap gap-2 list-none p-0 text-sm">
                {[`${hours} guided hours`, `${course.modules.length} modules`, course.prerequisites[0], "No programming needed"].map((f) => (
                  <li key={f} className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1">
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <TrackedLink href="#enquiry" className={heroPrimaryButton} event="course_enquiry_clicked" properties={ev("hero")}>
                  Enquire about this course
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TrackedLink>
                <TrackedLink href="#sample" className={heroSecondaryButton} event="course_sample_opened" properties={ev("hero")}>
                  {isApt ? "Try a sample question" : "Try a communication task"}
                </TrackedLink>
                <TrackedLink href="#syllabus" className={heroSecondaryButton} event="syllabus_view" properties={ev("hero")}>
                  View syllabus
                </TrackedLink>
              </div>
              <LastUpdated iso={lastReviewed} label="Curriculum last reviewed" className="mt-6 text-sm text-white/60" />
            </div>
            <div className="min-w-0">{isApt ? <ModuleHoursChart course={course} /> : <RubricChart course={course} />}</div>
          </div>
        </div>
      </section>

      {/* ───────────── Facts ───────────── */}
      <div className="relative z-10 container mx-auto -mt-8 px-4">
        <StatBand label={`${course.title} in numbers`} stats={stats} />
      </div>

      {/* On-page navigation: plain links, so readers and browser agents can jump. */}
      <nav aria-label="On this page" className="sticky top-16 z-20 mt-8 border-y md:top-[101px] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <ul className="container mx-auto flex gap-1 overflow-x-auto px-4 py-2 list-none text-sm [scrollbar-width:none]">
          {onThisPage.map((l) => (
            <li key={l.href} className="shrink-0">
              <a href={l.href} className="inline-flex h-9 items-center rounded-full px-3 font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container mx-auto px-4 pt-12">
        <DefinitiveAnswer eyebrow={`${course.title}, in short`} variant="feature">
          {isApt
            ? `${course.title} at Archer Infotech, Kothrud Pune, is a ${hours}-hour course in ${course.modules.length} modules covering arithmetic, percentages and ratios, commercial maths, time and work, speed and distance, algebra and geometry, probability, data interpretation, puzzles, critical reasoning and non-verbal reasoning, ending with timed placement-test strategy. It needs only whole-number arithmetic and no programming. English verbal ability is taught separately in the ${companion.title} course.`
            : `${course.title} at Archer Infotech, Kothrud Pune, is an ${hours}-hour course in ${course.modules.length} modules covering practical grammar, vocabulary, pronunciation and conversation, then business email, meetings, IT project communication, group discussions, presentations, placement verbal ability and mock interviews. Learners need to read short English sentences and answer simple questions with support. Progress is assessed on a published six-skill rubric, and no official CEFR level is awarded.`}
        </DefinitiveAnswer>
      </div>

      {/* ───────────── Facts table + Who ───────────── */}
      <section id="who" aria-labelledby="who-heading" className="scroll-mt-32 md:scroll-mt-44 py-16 md:py-20">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[1fr_1.3fr]">
          <div className="min-w-0">
            <SectionHeading id="facts-heading" eyebrow="Course facts" title="At a glance" />
            <dl className="divide-y overflow-hidden rounded-2xl border bg-background shadow-sm">
              {facts.map((f) => (
                <div key={f.label} className="grid grid-cols-[9rem_1fr] gap-3 px-5 py-3 text-sm">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd className="min-w-0 font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="min-w-0">
            <SectionHeading id="who-heading" eyebrow="Who should join" title="Is this course right for you?" />
            <ul className="grid gap-4 sm:grid-cols-2 list-none p-0">
              {course.audience.map((a) => (
                <li key={a.title} className="rounded-2xl border bg-background p-5 shadow-sm">
                  <Users className="mb-3 h-5 w-5 text-[var(--tone)]" aria-hidden="true" />
                  <h3 className="font-semibold">{a.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{a.detail}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-2xl border-l-4 border-secondary bg-secondary/[0.06] p-4 text-sm">
              <span className="font-semibold">Not covered here: </span>
              {course.notFor}{" "}
              <Link href={coursePath(companion)} className="font-semibold text-primary underline-offset-2 hover:underline">
                See {companion.shortTitle}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* ───────────── Outcomes ───────────── */}
      <section aria-labelledby="outcomes-heading" className="border-y bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading id="outcomes-heading" eyebrow="Learning outcomes" title="What you will be able to do" intro="By the end of the course, learners should be able to:" center />
          <ol className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2 list-none p-0">
            {course.outcomes.map((o, i) => (
              <li key={o} className="flex gap-4 rounded-2xl border bg-background p-5 shadow-sm">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tone)] text-sm font-bold text-white">{i + 1}</span>
                <span className="min-w-0 pt-1.5">{o}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── Sample lesson ───────────── */}
      <section id="sample" aria-labelledby="sample-heading" className="scroll-mt-32 md:scroll-mt-44 py-16 md:py-20">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[1fr_1.5fr]">
          <div className="min-w-0">
            <SectionHeading
              id="sample-heading"
              eyebrow="Sample lesson"
              title={isApt ? "Try a placement-style question" : "Try a workplace writing task"}
              intro={
                isApt
                  ? "This question is from Module 02. It looks easy, and the most common wrong answer shows why the course teaches you to find the reference quantity before you calculate."
                  : "This task is the kind of message Modules 08 to 10 practise: describing a problem honestly, explaining what is uncertain and committing to a precise next step."
              }
            />
            <ul className="space-y-2 list-none p-0 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                No sign-up. Nothing you enter here is sent or stored.
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                {isApt ? "Takes about a minute." : "Takes about five minutes."}
              </li>
            </ul>
          </div>
          <div className="min-w-0 rounded-3xl border bg-background p-5 shadow-lg md:p-8">
            {isApt ? (
              <AptitudeSample
                question={aptitudeSample.question}
                options={aptitudeSample.options}
                correct={aptitudeSample.correct}
                solution={aptitudeSample.solution}
                trap={aptitudeSample.trap}
                extension={aptitudeSample.extension}
              />
            ) : (
              <EnglishSample
                situation={englishSample.situation}
                task={englishSample.task}
                checklist={englishSample.checklist}
                modelResponse={englishSample.modelResponse}
                speakingExtension={englishSample.speakingExtension}
              />
            )}
          </div>
        </div>
      </section>

      {/* ───────────── Syllabus ───────────── */}
      <section id="syllabus" aria-labelledby="syllabus-heading" className="scroll-mt-32 md:scroll-mt-44 border-y bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              id="syllabus-heading"
              eyebrow="Detailed syllabus"
              title={`${course.modules.length} modules, ${hours} guided hours`}
              intro="Open any module to see its topics and practice task. Every module moves from a worked example to independent practice, then feedback."
            />
            <TrackedAnchor
              href={`${path}/syllabus.md`}
              download
              event="syllabus_download"
              properties={ev("syllabus")}
              className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl border bg-background px-4 text-sm font-semibold shadow-sm hover:bg-muted md:self-auto"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download syllabus (Markdown, .md)
            </TrackedAnchor>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
            <ol className="grid min-w-0 gap-3 list-none p-0">
              {course.modules.map((m) => (
                <ModuleItem key={m.position} m={m} />
              ))}
            </ol>
            <aside className="min-w-0 lg:sticky lg:top-32 lg:self-start">
              <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
                <table className="w-full text-sm">
                  <caption className="px-4 pt-4 text-left font-semibold">Hours by module</caption>
                  <thead>
                    <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                      <th scope="col" className="px-4 py-2">Module</th>
                      <th scope="col" className="px-4 py-2 text-right">Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {course.modules.map((m) => (
                      <tr key={m.position} className="border-b last:border-0">
                        <td className="px-4 py-1.5">
                          <a href={`#module-${String(m.position).padStart(2, "0")}`} className="hover:text-primary hover:underline">
                            {String(m.position).padStart(2, "0")} · {m.title}
                          </a>
                        </td>
                        <td className="px-4 py-1.5 text-right tabular-nums">{m.hours}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t font-semibold">
                      <th scope="row" className="px-4 py-2 text-left">Total</th>
                      <td className="px-4 py-2 text-right tabular-nums">{hours}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ───────────── Teaching and assessment ───────────── */}
      <section id="assessment" aria-labelledby="assessment-heading" className="scroll-mt-32 md:scroll-mt-44 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading id="assessment-heading" eyebrow="Teaching and evaluation" title={course.assessment.heading} center />
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <div className="min-w-0 space-y-6">
              <div className="rounded-2xl border bg-background p-6 shadow-sm">
                <h3 className="flex items-center gap-2 font-semibold">
                  <CalendarDays className="h-5 w-5 text-[var(--tone)]" aria-hidden="true" />
                  How a session runs
                </h3>
                <ol className="mt-4 flex flex-wrap items-center gap-2 list-none p-0 text-sm font-medium">
                  {course.sessionFlow.map((s, i) => (
                    <li key={s} className="flex items-center gap-2">
                      <span className="rounded-full bg-[var(--tone)]/10 px-3 py-1 text-[var(--tone)]">{s}</span>
                      {i < course.sessionFlow.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />}
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-sm text-muted-foreground">
                  Example timetable: {course.sampleTimetable}. This is illustrative; actual batch timings are confirmed when you enquire.
                  {isApt ? " Optional home practice is extra." : " Independent reading and rehearsal are extra."}
                </p>
              </div>
              <div className="rounded-2xl border bg-background p-6 shadow-sm">
                <h3 className="flex items-center gap-2 font-semibold">
                  <BookOpen className="h-5 w-5 text-[var(--tone)]" aria-hidden="true" />
                  Your portfolio
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">What you finish the course with:</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 list-none p-0 text-sm">
                  {course.portfolio.map((p) => (
                    <li key={p} className="flex items-start gap-2">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="min-w-0">
              <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
                <table className="w-full min-w-[30rem] text-sm">
                  <caption className="sr-only">{course.assessment.heading}: weights</caption>
                  <thead className="bg-muted/60">
                    <tr className="text-left">
                      <th scope="col" className="px-4 py-3">{course.assessment.columnLabel}</th>
                      <th scope="col" className="px-4 py-3 text-right">Weight</th>
                      <th scope="col" className="px-4 py-3">{course.assessment.evidenceLabel}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {course.assessment.rows.map((r) => (
                      <tr key={r.component} className="border-t align-top">
                        <th scope="row" className="px-4 py-3 text-left font-medium">{r.component}</th>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{r.weight}%</td>
                        <td className="px-4 py-3 text-muted-foreground">{r.evidence}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t bg-muted/40 font-semibold">
                      <th scope="row" className="px-4 py-3 text-left">Total</th>
                      <td className="px-4 py-3 text-right tabular-nums">{course.assessment.rows.reduce((s, r) => s + r.weight, 0)}%</td>
                      <td className="px-4 py-3 font-normal text-muted-foreground">{course.assessment.footnote}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <ul className="mt-5 space-y-2 list-none p-0 text-sm">
                {course.assessment.notes.map((n) => (
                  <li key={n} className="flex items-start gap-2">
                    <ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                    <span className="min-w-0">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Fees, batches, delivery ───────────── */}
      <section id="batches" aria-labelledby="batches-heading" className="scroll-mt-32 md:scroll-mt-44 border-y bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading id="batches-heading" eyebrow="Practical arrangements" title="Fees, batches and delivery" center />
          <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
            <div className="rounded-2xl border bg-background p-6 shadow-sm">
              <CalendarDays className="mb-3 h-6 w-6 text-[var(--tone)]" aria-hidden="true" />
              <h3 className="font-semibold">Next batch</h3>
              {nextBatch && batchDate ? (
                <p className="mt-2 text-sm">
                  Starts <strong>{batchDate}</strong>, {nextBatch.timing},{" "}
                  {nextBatch.mode === "online" ? "live online" : "at the Kothrud centre"}.
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No batch dates are published yet.{" "}
                  <a href="#enquiry" className="font-semibold text-primary hover:underline">
                    Enquire about fees and upcoming batches
                  </a>
                  .
                </p>
              )}
            </div>
            <div className="rounded-2xl border bg-background p-6 shadow-sm">
              <GraduationCap className="mb-3 h-6 w-6 text-[var(--tone)]" aria-hidden="true" />
              <h3 className="font-semibold">Fees</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Confirmed by a counsellor, so what you are told is current.{" "}
                <a href="#enquiry" className="font-semibold text-primary hover:underline">
                  Ask about fees
                </a>{" "}
                or call{" "}
                <a href={phoneHref} className="font-semibold text-primary hover:underline">
                  {siteConfig.contact.phone}
                </a>
                .
              </p>
            </div>
            <div className="rounded-2xl border bg-background p-6 shadow-sm">
              <ClipboardCheck className="mb-3 h-6 w-6 text-[var(--tone)]" aria-hidden="true" />
              <h3 className="font-semibold">Completing the course</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {isApt
                  ? "Complete the final mixed assessment and submit your portfolio, including baseline and final scorecards."
                  : "Submit the revised portfolio. Your final rubric total is issued once evidence for every skill has been collected."}
              </p>
            </div>
          </div>

          {trainers.length > 0 && (
            <div className="mx-auto mt-8 max-w-5xl rounded-2xl border bg-background p-6 shadow-sm">
              <h3 className="font-semibold">Trainers</h3>
              <ul className="mt-3 flex flex-wrap gap-3 list-none p-0">
                {trainers.map((t) => (
                  <li key={t.id}>
                    <Link href={`/trainers/${t.id}`} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-muted">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ───────────── FAQs ───────────── */}
      <FaqSection heading={`${course.shortTitle} course: frequently asked questions`} intro="Straight answers about level, content, assessment and what this course does not promise." items={course.faqs} />

      {/* ───────────── References + disclaimer ───────────── */}
      <section aria-labelledby="refs-heading" className="pb-4">
        <div className="container mx-auto max-w-4xl px-4">
          <h2 id="refs-heading" className="text-lg font-bold">Curriculum background</h2>
          <p className="mt-2 text-sm text-muted-foreground">{course.referencesNote}</p>
          <ul className="mt-3 space-y-2 list-none p-0 text-sm">
            {course.references.map((r) => (
              <li key={r.href}>
                <a href={r.href} rel="noopener noreferrer" target="_blank" className="font-medium text-primary hover:underline">
                  {r.label}
                </a>
                <span className="text-muted-foreground"> — {r.note}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl bg-muted p-4 text-sm">{course.disclaimer}</p>
        </div>
      </section>

      {/* ───────────── Related learning ───────────── */}
      <section id="related" aria-labelledby="related-heading" className="scroll-mt-32 md:scroll-mt-44 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading id="related-heading" eyebrow="Related learning" title="Pair it with" center />
          <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
            <Link
              href={coursePath(companion)}
              className="group relative overflow-hidden rounded-3xl border bg-background p-6 shadow-sm transition-shadow hover:shadow-lg md:p-8"
              style={{ ["--tone2" as string]: TONE[companion.id] } as React.CSSProperties}
            >
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-[var(--tone2)]" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--tone2)]">Companion course</p>
              <h3 className="mt-2 text-2xl font-bold">{companion.title}</h3>
              <p className="mt-2 text-muted-foreground">{companion.cardLine}.</p>
              <p className="mt-3 text-sm">
                {isApt
                  ? "Placement tests also have a verbal section, and the rounds after the test are spoken. This course covers both."
                  : "Placement tests also have numerical and logical sections. This course covers them with timed practice."}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 font-semibold text-[var(--tone2)]">
                {totalHours(companion)} hours · {companion.modules.length} modules
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
            <div className="min-w-0 space-y-4">
              <div className="rounded-3xl border bg-background p-6 shadow-sm">
                <p className="text-sm font-semibold">Technical courses students often take alongside</p>
                <ul className="mt-3 space-y-2 list-none p-0">
                  {related.map((c) => (
                    <li key={c!.slug}>
                      <Link href={`/courses/${c!.categorySlug}/${c!.slug}`} className="group flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium hover:bg-muted">
                        <span className="min-w-0">{c!.title}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="rounded-2xl bg-muted p-4 text-sm">
                Joining the{" "}
                <Link href="/bootcamps/techready" className="font-semibold text-primary hover:underline">
                  TechReady bootcamp
                </Link>
                ? It has its own communication, soft-skills and mock-interview modules. This standalone course is separate and is not required for TechReady.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Enquiry ───────────── */}
      <section id="enquiry" aria-labelledby="enquiry-heading" className="relative scroll-mt-32 md:scroll-mt-44 overflow-hidden gradient-hero py-16 text-white md:py-20">
        <HeroBackdrop />
        <div className="relative container mx-auto grid items-start gap-10 px-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="min-w-0">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-secondary-bright md:text-sm">Enquire</p>
            <h2 id="enquiry-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
              Enquire about fees and upcoming batches
            </h2>
            <p className="mt-4 max-w-xl text-lg text-white/80">
              Tell us a little about yourself and a counsellor will call back with fees, batch timings and whether the course fits your goal.
            </p>
            <ul className="mt-8 grid gap-3 list-none p-0">
              {[
                { icon: Phone, label: "Call", value: siteConfig.contact.phone, href: phoneHref, event: "phone_click" },
                { icon: MessageCircle, label: "WhatsApp", value: "Message a counsellor", href: whatsappHref, event: "whatsapp_click", external: true },
                { icon: Mail, label: "Email", value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}`, event: "email_click" },
              ].map((c) => (
                <li key={c.label}>
                  <TrackedAnchor
                    href={c.href}
                    event={c.event}
                    properties={ev("enquiry")}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.08] p-4 transition-colors hover:bg-white/[0.14]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                      <c.icon className="h-5 w-5 text-secondary-bright" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs text-white/60">{c.label}</span>
                      <span className="block font-semibold">{c.value}</span>
                    </span>
                  </TrackedAnchor>
                </li>
              ))}
              <li className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.08] p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <MapPin className="h-5 w-5 text-secondary-bright" aria-hidden="true" />
                </span>
                <span className="min-w-0 text-sm text-white/80">
                  {siteConfig.contact.address.line1}, {siteConfig.contact.address.line2}, {siteConfig.contact.address.city}
                </span>
              </li>
            </ul>
          </div>
          <div className="min-w-0 overflow-hidden rounded-3xl bg-background text-foreground shadow-2xl">
            <span aria-hidden="true" className="block h-1.5 bg-gradient-to-r from-primary via-secondary to-accent" />
            <CareerSkillsEnquiryForm
              courseId={course.id}
              phone={siteConfig.contact.phone}
              options={[
                { id: course.id, label: course.title },
                { id: companion.id, label: companion.title },
                { id: "both", label: "Both courses" },
              ]}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
