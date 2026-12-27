import type React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarClock,
  CheckCircle,
  ChevronDown,
  Clock,
  Code2,
  Compass,
  FolderGit2,
  GraduationCap,
  Heart,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  MessagesSquare,
  MonitorSmartphone,
  Phone,
  School,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Users,
} from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { LastUpdated } from "@/components/seo/last-updated";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { SectionHeading } from "@/components/page/section-heading";
import { StatBand, type Stat } from "@/components/page/stat-band";
import { getTrainersForCourse } from "@/data/team";
import { CodeLeapRegisterForm } from "@/components/bootcamps/codeleap-register-form";
import { siteConfig } from "@/data/site-config";
import {
  approvedElectives,
  approvedVariants,
  codeleap2027 as cl,
  formatInr,
} from "@/data/codeleap-2027";

/** Sets a colour for a subtree; use as `bg-[var(--tone)]`. */
function toneVar(tone: string): React.CSSProperties {
  return { "--tone": tone } as React.CSSProperties;
}

const phoneHref = `tel:${cl.contact.phone.replace(/\s+/g, "")}`;
const whatsappHref = `https://wa.me/${siteConfig.contact.whatsapp.replace("+", "")}?text=${encodeURIComponent(
  "Hi, I'd like to know more about CodeLeap 2027.",
)}`;
/** Until the dedicated CodeLeap form ships, interest goes to the site-wide enquiry form. */
const registerHref = "#register";

const ev = (location: string, extra: Record<string, string> = {}) => ({
  bootcamp_slug: "codeleap",
  location,
  ...extra,
});

const cheapest = Math.min(...approvedVariants.map((v) => v.feeInr));
const flagship = approvedVariants.find((v) => v.flagship);

export function CodeLeap2027Page({ lastReviewed }: { lastReviewed: string }) {
  const trainers = getTrainersForCourse("codeleap-bootcamp");
  const { totals } = cl;

  const stats: Stat[] = [
    { value: String(totals.hours), label: "Instructional hours (Complete)", icon: Clock, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
    { value: String(totals.commonHours), label: "Hours of common foundation", icon: Layers, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
    { value: String(approvedElectives.length), label: "Elective tracks to choose from", icon: Compass, tone: "bg-[#7A4AA0]/10 text-[#7A4AA0]", bar: "bg-[#7A4AA0]" },
    { value: formatInr(cheapest), label: `Variants from (${approvedVariants.length} options)`, icon: Target, tone: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
  ];

  const segments = [
    { label: "Common foundation", hours: totals.commonHours, cls: "bg-white" },
    { label: "Elective track", hours: totals.electiveHours, cls: "bg-secondary-bright" },
    { label: "Project & assessment", hours: totals.projectHours, cls: "bg-accent" },
  ];

  return (
    <>
      {/* ───────────────────────── Hero ───────────────────────── */}
      <section className="relative overflow-hidden gradient-hero text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 pt-8 pb-24 md:pt-10 md:pb-32">
          <Breadcrumbs
            variant="light"
            items={[{ name: "Bootcamps", href: "/bootcamps" }, { name: "CodeLeap 2027" }]}
          />
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/90 md:text-sm">
                <Sparkles className="h-3.5 w-3.5 text-secondary-bright" aria-hidden="true" />
                {cl.positioning.eyebrow}
              </p>
              <ul className="mb-5 flex flex-wrap gap-2 list-none p-0" aria-label="Who CodeLeap is for">
                {cl.positioning.stages.map((s) => (
                  <li key={s} className="rounded-md bg-secondary/20 px-2.5 py-1 text-xs font-semibold text-secondary-bright">
                    {s}
                  </li>
                ))}
              </ul>
              <h1 className="mb-5 text-4xl font-bold leading-[1.08] tracking-tight text-balance md:text-5xl lg:text-[3.4rem]">
                {cl.positioning.headline}
                <span className="mt-3 block text-xl font-semibold leading-snug text-white/75 md:text-2xl">
                  CodeLeap 2027 — coding &amp; AI foundation after 12th in Pune
                </span>
              </h1>
              <p className="mb-2 text-lg font-semibold text-secondary-bright">{cl.positioning.tagline}</p>
              <p className="max-w-2xl text-lg leading-relaxed text-white/80">{cl.positioning.intro}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <TrackedLink href={registerHref} className={heroPrimaryButton} event="enquiry_start" properties={ev("codeleap_hero")}>
                  Register interest
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TrackedLink>
                <TrackedAnchor href="#curriculum" className={heroSecondaryButton} event="syllabus_view" properties={ev("codeleap_hero")}>
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  View syllabus
                </TrackedAnchor>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
                  Kothrud, Pune · and live online
                </span>
                <span className="hidden h-4 w-px bg-white/25 sm:inline" aria-hidden="true" />
                <LastUpdated iso={lastReviewed} className="text-xs text-white/60 md:text-sm [&_time]:text-white/90" />
              </div>
            </div>

            {/* Programme-at-a-glance card. The same facts are in the stat
                band and curriculum below, so it is decorative for AT. */}
            <div className="relative hidden w-full max-w-md justify-self-end lg:block" aria-hidden="true">
              <span className="absolute -inset-6 rounded-[2rem] bg-secondary/15 blur-3xl" />
              <span className="absolute -right-5 -top-5 h-24 w-24 rounded-2xl border-2 border-dashed border-white/20" />
              <span className="absolute -bottom-8 -left-8 h-16 w-16 rounded-full bg-secondary/80" />
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.08] p-6 shadow-2xl backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/60">{flagship?.name ?? "Complete"} programme</p>
                <p className="mt-1 text-4xl font-bold">
                  {totals.hours} <span className="text-lg font-semibold text-white/70">hours · ~{totals.days} days</span>
                </p>
                <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-white/10">
                  {segments.map((s) => (
                    <span key={s.label} className={s.cls} style={{ width: `${(s.hours / totals.hours) * 100}%` }} />
                  ))}
                </div>
                <ul className="mt-4 space-y-2 list-none p-0 text-sm">
                  {segments.map((s) => (
                    <li key={s.label} className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${s.cls}`} />
                      <span className="flex-1 text-white/80">{s.label}</span>
                      <span className="font-semibold">{s.hours}h</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-5">
                  {approvedElectives.map((e) => (
                    <span key={e.id} style={toneVar(e.tone)} className="rounded-xl bg-[var(--tone)] px-2 py-2 text-center text-[11px] font-semibold leading-tight shadow-md ring-1 ring-white/20">
                      {e.short}
                    </span>
                  ))}
                </div>
              </div>
              <div className="absolute -left-10 top-[58%] flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-primary shadow-xl">
                <Target className="h-4 w-4 text-secondary" />
                From {formatInr(cheapest)}
              </div>
              <div className="absolute -bottom-5 right-6 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-primary shadow-xl">
                <FolderGit2 className="h-4 w-4 text-accent" />
                Ends with a project demo
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatBand label="CodeLeap 2027 in numbers" stats={stats} />

      {/* ─────────── Factual programme summary (answer-first) ─────────── */}
      <div className="pt-6">
        <DefinitiveAnswer eyebrow="CodeLeap 2027 in short" variant="feature">
          CodeLeap 2027 is a pre-college foundation programme by Archer
          Infotech, Kothrud, Pune, for students after HSC, MHT-CET or JEE and
          before engineering or graduation. The Complete programme is 120
          instructional hours over about 60 days: a 60-hour common foundation
          (computer fundamentals, computational thinking, maths for computing,
          web, AI, developer tools, communication and career guidance), a
          48-hour elective in C/C++ and DSA, Python and AI, or Web and
          Application Development, and 12 hours of project work and
          assessment. Six variants run from {formatInr(cheapest)} (Explorer, 12
          hours) to {formatInr(11999)} (Complete, 120 hours), with a live
          online Complete at {formatInr(7999)}. No prior coding is needed, and
          the programme does not promise admission, marks or a job.
        </DefinitiveAnswer>
      </div>

      {/* ───────────────── Benefits: students & parents ───────────────── */}
      <section aria-labelledby="benefits-heading" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="benefits-heading"
            eyebrow="Why spend the gap on this"
            title={<>Useful for students. <span className="text-primary">Clear for parents.</span></>}
            intro="The months between HSC results and the first day of college are the only stretch with no syllabus. CodeLeap turns them into a calm, structured head start."
            center
          />
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              {
                who: "For students",
                icon: GraduationCap,
                tone: "#3F5C86",
                items: [
                  ["Walk into first year ahead", "Programming, logic and maths-for-computing basics that first-semester subjects assume."],
                  ["A project you can show", "One real project, built and committed to your own GitHub profile."],
                  ["AI used properly", "How to learn with AI assistants without letting them think for you."],
                  ["Confidence to speak up", "Ten hours of communication practice, ending with you presenting your project."],
                ],
              },
              {
                who: "For parents",
                icon: Heart,
                tone: "#12776E",
                items: [
                  ["Fees published up front", `Every variant and its fee is listed on this page, from ${formatInr(cheapest)}.`],
                  ["A real campus you can visit", "Meet the mentors at our Kothrud centre before you enrol, and attend the final project demo."],
                  ["Honest about outcomes", "We do not promise admission, marks or jobs. We promise a solid, well-taught foundation."],
                  ["Help choosing a branch", "Career guidance on engineering branches and IT degrees, with real information."],
                ],
              },
            ].map((col) => (
              <div key={col.who} style={toneVar(col.tone)} className="relative overflow-hidden rounded-3xl border bg-background p-6 shadow-sm md:p-8">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[var(--tone)]" />
                <h3 className="mb-6 flex items-center gap-3 text-xl font-bold">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--tone)] text-white">
                    <col.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {col.who}
                </h3>
                <ul className="grid gap-4 list-none p-0 sm:grid-cols-2">
                  {col.items.map(([t, d]) => (
                    <li key={t} className="rounded-2xl bg-[var(--tone)]/[0.06] p-4">
                      <p className="flex items-start gap-2 font-semibold">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                        {t}
                      </p>
                      <p className="mt-1.5 pl-6 text-sm leading-relaxed text-muted-foreground">{d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── Audience ───────────────────────── */}
      <section aria-labelledby="audience-heading" className="border-y bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading id="audience-heading" eyebrow="Who it is for" title="Built for the post-HSC gap" center />
          <ul className="grid gap-5 list-none p-0 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: School, title: "HSC Science students", text: "Finished 12th and waiting for results or admission rounds." },
              { icon: Target, title: "Engineering aspirants", text: "Appearing for or done with MHT-CET or JEE, heading into B.E. or B.Tech." },
              { icon: BookOpen, title: "BCA, BCS, BSc CS / IT aspirants", text: "Starting a computing degree and wanting the basics in place first." },
              { icon: Sparkles, title: "Complete beginners", text: "Never written code and want to find out whether computing suits you." },
            ].map((a) => (
              <li key={a.title} className="group rounded-2xl border bg-background p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <a.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mb-1.5 font-bold">{a.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{a.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-sm text-muted-foreground">No prior coding experience needed.</p>
        </div>
      </section>

      {/* ───────────────────────── Timeline ───────────────────────── */}
      <section aria-labelledby="timeline-heading" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="timeline-heading"
            eyebrow="Where it fits"
            title="From HSC to your first day of college"
            intro="Exam and admission dates change every year, so pick a variant that fits the window you actually have."
            center
          />
          <ol className="relative grid gap-6 list-none p-0 md:grid-cols-5">
            <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-6 hidden h-0.5 bg-gradient-to-r from-primary/30 via-secondary to-accent/40 md:block" />
            {[
              { t: "HSC exams", d: "Finish your board exams." },
              { t: "MHT-CET / JEE", d: "Entrance exams, if you are taking them." },
              { t: "CodeLeap", d: "From 7 days to 60 days, around your schedule.", hl: true },
              { t: "Admission rounds", d: "Results, CAP rounds and college admission." },
              { t: "College begins", d: "Start first year already ahead." },
            ].map((s, i) => (
              <li key={s.t} className="relative text-center">
                <span className={`relative z-10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-background text-sm font-bold shadow-md ${s.hl ? "bg-secondary text-secondary-foreground" : "bg-primary text-white"}`}>
                  {i + 1}
                </span>
                <h3 className={`font-bold ${s.hl ? "text-secondary" : ""}`}>{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-8 max-w-2xl rounded-xl border border-dashed bg-muted/30 px-4 py-3 text-center text-sm text-muted-foreground">
            <CalendarClock className="mr-1.5 inline h-4 w-4 align-[-2px]" aria-hidden="true" />
            {cl.batchDates.note} Register your interest and we will contact you when they are confirmed.
          </p>
        </div>
      </section>

      {/* ─────────────────────── Track comparison ─────────────────────── */}
      <section id="tracks" aria-labelledby="tracks-heading" className="scroll-mt-24 border-y bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="tracks-heading"
            eyebrow="Choose one elective"
            title={`Three tracks, ${cl.totals.electiveHours} hours each`}
            intro="Everyone takes the same 60-hour foundation. Your elective is where you go deeper."
            center
          />
          <ul className="grid gap-6 list-none p-0 lg:grid-cols-3">
            {approvedElectives.map((e) => (
              <li key={e.id} style={toneVar(e.tone)} className="flex flex-col overflow-hidden rounded-3xl border bg-background shadow-sm transition-shadow hover:shadow-xl">
                <div className="relative overflow-hidden bg-[var(--tone)] p-6 text-white">
                  <HeroBackdrop glow={false} />
                  <span aria-hidden="true" className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                  <div className="relative">
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{e.hours} hours</span>
                    <h3 className="mt-4 text-2xl font-bold">{e.name}</h3>
                    <p className="mt-1 text-sm text-white/80">{e.summary}</p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="mb-4 rounded-xl bg-[var(--tone)]/[0.07] p-3 text-sm">
                    <span className="font-semibold text-[var(--tone)]">Best for: </span>
                    {e.bestFor}
                  </p>
                  <ul className="mb-6 space-y-2 list-none p-0 text-sm">
                    {e.topics.slice(0, 4).map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <TrackedLink
                    href={registerHref}
                    event="track_select"
                    properties={ev("codeleap_tracks", { track: e.id })}
                    data-codeleap-track={e.id}
                    className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--tone)] px-4 font-semibold text-white shadow-md transition-opacity hover:opacity-90"
                  >
                    I&apos;m interested in {e.short}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TrackedLink>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────────────────── Curriculum ───────────────────────── */}
      <section id="curriculum" aria-labelledby="curriculum-heading" className="scroll-mt-24 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="curriculum-heading"
            eyebrow="Syllabus"
            title={`The full ${cl.totals.hours}-hour curriculum`}
            intro="Open any module to see what it covers. Hours are instructional hours in the Complete programme; shorter variants cover a subset."
            center
          />
          <div className="mx-auto grid max-w-5xl gap-10">
            <CurriculumGroup n={1} title="Common foundation" hours={cl.totals.commonHours} tone="#1F3A5F" note="Taken by every student.">
              {cl.commonModules.map((m, i) => (
                <Module key={m.title} index={i + 1} title={m.title} hours={m.hours} summary={m.summary} topics={m.topics} />
              ))}
            </CurriculumGroup>
            <CurriculumGroup n={2} title="Elective track" hours={cl.totals.electiveHours} tone="#7A4AA0" note="Choose one.">
              {approvedElectives.map((e) => (
                <Module key={e.id} title={e.name} hours={e.hours} summary={e.summary} topics={e.topics} tone={e.tone} />
              ))}
            </CurriculumGroup>
            <CurriculumGroup n={3} title="Project and assessment" hours={cl.totals.projectHours} tone="#12776E" note="Build, present and get feedback.">
              <ol className="grid gap-3 list-none p-0 sm:grid-cols-2">
                {cl.projectPhase.map((p, i) => (
                  <li key={p.title} className="flex gap-3 rounded-2xl border bg-background p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-sm font-bold text-accent">{i + 1}</span>
                    <span>
                      <span className="flex items-center gap-2 font-semibold">
                        {p.title}
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">{p.hours}h</span>
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">{p.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </CurriculumGroup>
          </div>
        </div>
      </section>

      {/* ───────────────────────── Variants ───────────────────────── */}
      <section id="variants" aria-labelledby="variants-heading" className="scroll-mt-24 border-y bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="variants-heading"
            eyebrow="Programme options and fees"
            title="Pick the length that fits your gap"
            intro="Shorter variants are subsets of the full curriculum, not a compressed version of all of it. A counsellor will confirm exactly which modules your variant includes."
            center
          />
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <caption className="sr-only">CodeLeap 2027 programme variants with hours, duration, mode and fee</caption>
              <thead>
                <tr className="bg-muted/50 text-left">
                  <th scope="col" className="p-4 font-semibold">Variant</th>
                  <th scope="col" className="p-4 font-semibold">Hours</th>
                  <th scope="col" className="p-4 font-semibold">Duration</th>
                  <th scope="col" className="p-4 font-semibold">Mode</th>
                  <th scope="col" className="p-4 font-semibold">What it covers</th>
                  <th scope="col" className="p-4 text-right font-semibold">Fee</th>
                </tr>
              </thead>
              <tbody>
                {approvedVariants.map((v) => (
                  <tr key={v.id} className={`border-t ${v.flagship ? "bg-secondary/[0.07]" : ""}`}>
                    <th scope="row" className="p-4 text-left">
                      <span className="flex flex-wrap items-center gap-2 font-bold">
                        {v.name}
                        {v.flagship && (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-secondary-foreground">
                            <Star className="h-3 w-3" aria-hidden="true" /> Full programme
                          </span>
                        )}
                      </span>
                    </th>
                    <td className="p-4">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                          <span className="block h-full rounded-full bg-primary" style={{ width: `${(v.hours / cl.totals.hours) * 100}%` }} />
                        </span>
                        {v.hours}h
                      </span>
                    </td>
                    <td className="p-4">{v.days} days</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${v.mode === "Online" ? "bg-accent/15 text-accent" : "bg-primary/10 text-primary"}`}>
                        {v.mode === "Online" ? <MonitorSmartphone className="h-3.5 w-3.5" aria-hidden="true" /> : <MapPin className="h-3.5 w-3.5" aria-hidden="true" />}
                        {v.mode}
                      </span>
                    </td>
                    <td className="p-4 leading-relaxed text-muted-foreground">{v.covers}</td>
                    <td className="p-4 text-right text-base font-bold">{formatInr(v.feeInr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <TrackedLink href={registerHref} event="enquiry_start" properties={ev("codeleap_variants")} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground shadow-md hover:bg-primary/90">
              Register interest
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
            <span className="text-sm text-muted-foreground">Ask about payment options when you enquire.</span>
          </div>
        </div>
      </section>

      {/* ─────────────────────── Example projects ─────────────────────── */}
      <section aria-labelledby="projects-heading" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="projects-heading"
            eyebrow="What you could build"
            title="Example projects"
            intro="These are examples of the kind of project each track builds in the project phase. Your mentor helps you pick and scope your own."
            center
          />
          <ul className="grid gap-5 list-none p-0 md:grid-cols-2 lg:grid-cols-3">
            {approvedElectives.flatMap((e) =>
              e.exampleProjects.map((p) => (
                <li key={p.title} style={toneVar(e.tone)} className="relative rounded-2xl border bg-background p-6 shadow-sm">
                  <span aria-hidden="true" className="absolute inset-y-4 left-0 w-1 rounded-r bg-[var(--tone)]" />
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--tone)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--tone)]">{e.short}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Example</span>
                  </div>
                  <h3 className="font-bold">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                </li>
              )),
            )}
          </ul>
        </div>
      </section>

      {/* ─────────────────── Delivery and assessment ─────────────────── */}
      <section aria-labelledby="delivery-heading" className="border-y bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <SectionHeading id="delivery-heading" eyebrow="How it is taught" title="Delivery" />
              <ul className="grid gap-4 list-none p-0">
                {[
                  { icon: MapPin, t: "Classroom at Kothrud, Pune", d: "Mentor-led sessions at our centre, in small batches." },
                  { icon: MonitorSmartphone, t: "Live online", d: "The Online Complete variant delivers all 120 hours live, for students outside Pune." },
                  { icon: MessagesSquare, t: "English, with Hindi and Marathi help", d: "Concepts are explained in Hindi or Marathi whenever that helps." },
                  { icon: Code2, t: "Hands-on every session", d: "You write code in class, on your own laptop, from the first day." },
                ].map((x) => (
                  <li key={x.t} className="flex gap-4 rounded-2xl border bg-background p-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <x.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-semibold">{x.t}</span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">{x.d}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionHeading eyebrow="How progress is checked" title="Assessment" />
              <ol className="relative space-y-4 border-l-2 border-dashed border-accent/40 pl-6 list-none">
                {[
                  ["Practice in every module", "Short exercises after each topic, reviewed in class."],
                  ["Project on GitHub", "Your project is built and committed to your own GitHub profile."],
                  ["Live demonstration", "You present a working demo to mentors and classmates. Parents are welcome."],
                  ["Practical assessment and feedback", "A practical assessment, then written feedback on strengths and next steps."],
                ].map(([t, d], i) => (
                  <li key={t} className="relative rounded-2xl border bg-background p-5">
                    <span className="absolute -left-[2.35rem] top-5 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{i + 1}</span>
                    <span className="block font-semibold">{t}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{d}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── Trainers ───────────────────────── */}
      {trainers.length > 0 && (
        <section aria-labelledby="trainers-heading" className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <SectionHeading id="trainers-heading" eyebrow="Your mentors" title="Who teaches CodeLeap" center />
            <ul className="grid gap-6 list-none p-0 sm:grid-cols-2 lg:grid-cols-3">
              {trainers.map((t) => (
                <li key={t.id}>
                  <Link href={`/trainers/${t.id}`} className="group flex items-center gap-4 rounded-2xl border bg-background p-5 shadow-sm transition-all hover:border-primary/30 hover:shadow-md">
                    <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-muted">
                      {t.image ? (
                        <Image src={t.image} alt={`${t.name}, ${t.role}`} fill sizes="80px" className="object-cover object-top" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xl font-bold text-primary">{t.name.split(" ").map((n) => n[0]).join("")}</span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold transition-colors group-hover:text-primary">{t.name}</span>
                      <span className="block text-sm text-muted-foreground">{t.role}</span>
                      <span className="mt-1 block text-xs font-semibold text-secondary">{t.experience}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ─────────────────────── Parent information ─────────────────────── */}
      <section aria-labelledby="parents-heading" className="relative overflow-hidden gradient-hero py-16 text-white md:py-20">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4">
          <SectionHeading
            id="parents-heading"
            onDark
            eyebrow="For parents"
            title="What parents usually want to know"
            center
          />
          <dl className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, q: "Can we meet the mentors first?", a: "Yes. Visit the Kothrud centre for a counselling session before you enrol." },
              { icon: ShieldCheck, q: "What do you promise?", a: "A well-taught foundation and a finished project. Not admission, marks or a job." },
              { icon: Target, q: "How will we know how it went?", a: "Come to the final project demo, and read the written feedback from the assessment." },
              { icon: Brain, q: "Is it too early for AI?", a: "AI is taught as a learning aid, with honesty and checking AI output built in." },
            ].map((x) => (
              <div key={x.q} className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm">
                <x.icon className="mb-4 h-6 w-6 text-secondary-bright" aria-hidden="true" />
                <dt className="font-bold">{x.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-white/75">{x.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────────────────── Register interest form ───────────────────── */}
      <section id="register" aria-labelledby="register-heading" className="scroll-mt-24 bg-muted/40 py-16 md:py-20">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              id="register-heading"
              eyebrow={`Register interest · CodeLeap ${cl.year}`}
              title="Tell us what you're looking for"
              intro={`${cl.batchDates.note} Register now and a counsellor will help you pick a track and variant, and let you know first when dates are confirmed.`}
            />
            <ul className="space-y-3 list-none p-0 text-sm">
              {[
                "Takes about a minute. No payment now.",
                "No marks, ID documents or certificates asked for.",
                "Parents can fill this in on the student's behalf.",
                "You get an enquiry reference to quote when we call.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 overflow-hidden rounded-3xl border bg-background shadow-lg">
            <span aria-hidden="true" className="block h-1.5 bg-gradient-to-r from-primary via-secondary to-accent" />
            <CodeLeapRegisterForm />
          </div>
        </div>
      </section>

      {/* ─────────────────────────── FAQ ─────────────────────────── */}
      <FaqSection
        heading="CodeLeap 2027 FAQs"
        intro="Straight answers on eligibility, electives, fees, dates and what CodeLeap does and does not promise."
        items={cl.faqs}
        withSchema={false}
      />

      {/* ─────────────────────── CareerCode pathway ─────────────────────── */}
      <section aria-labelledby="next-heading" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl border bg-background p-6 shadow-sm md:p-10" style={toneVar("#7A4AA0")}>
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-[var(--tone)]" />
            <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--tone)]">After CodeLeap</p>
                <h2 id="next-heading" className="mb-3 text-2xl font-bold md:text-3xl">Keep going with CareerCode</h2>
                <p className="max-w-2xl text-muted-foreground">
                  CareerCode runs semester by semester alongside your engineering or IT degree, picking up where CodeLeap leaves off, so the head start keeps growing instead of fading.
                </p>
                <ol className="mt-5 flex flex-wrap items-center gap-2 list-none p-0 text-sm font-semibold">
                  <li className="rounded-full bg-secondary/15 px-3 py-1 text-secondary">CodeLeap · before college</li>
                  <li aria-hidden="true"><ArrowRight className="h-4 w-4 text-muted-foreground" /></li>
                  <li className="rounded-full bg-[var(--tone)]/10 px-3 py-1 text-[var(--tone)]">CareerCode · during your degree</li>
                  <li aria-hidden="true"><ArrowRight className="h-4 w-4 text-muted-foreground" /></li>
                  <li className="rounded-full bg-accent/15 px-3 py-1 text-accent">TechReady · after graduation</li>
                </ol>
              </div>
              <Link href="/bootcamps/careercode" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--tone)] px-5 font-semibold text-white shadow-md hover:opacity-90">
                Explore CareerCode
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── Final CTA ───────────────────────── */}
      <section aria-labelledby="cta-heading" className="relative overflow-hidden gradient-hero py-16 text-white md:py-20">
        <HeroBackdrop />
        <div className="relative container mx-auto grid items-center gap-10 px-4 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-secondary-bright md:text-sm">Next step</p>
            <h2 id="cta-heading" className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">{cl.positioning.tagline}</h2>
            <p className="mb-8 max-w-xl text-lg text-white/80">
              Register your interest for CodeLeap 2027. We will call you back, help you choose a track and variant, and let you know when batch dates are confirmed.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <TrackedLink href={registerHref} className={heroPrimaryButton} event="enquiry_start" properties={ev("codeleap_final_cta")}>
                Register interest
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
              <TrackedLink href={registerHref} className={heroSecondaryButton} event="demo_interest" properties={ev("codeleap_final_cta")}>
                Ask for a free demo class
              </TrackedLink>
            </div>
          </div>
          <ul className="grid gap-3 list-none p-0">
            {[
              { icon: Phone, label: "Call", value: cl.contact.phone, href: phoneHref, event: "phone_click" },
              { icon: MessageCircle, label: "WhatsApp", value: "Message a counsellor", href: whatsappHref, event: "whatsapp_click", external: true },
              { icon: Mail, label: "Email", value: cl.contact.email, href: `mailto:${cl.contact.email}`, event: "email_click" },
            ].map((c) => (
              <li key={c.label}>
                <TrackedAnchor
                  href={c.href}
                  event={c.event}
                  properties={ev("codeleap_final_cta")}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.08] p-4 transition-colors hover:bg-white/[0.14]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                    <c.icon className="h-5 w-5 text-secondary-bright" aria-hidden="true" />
                  </span>
                  <span>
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
              <span className="text-sm text-white/80">
                <span className="block text-xs text-white/60">Campus</span>
                {siteConfig.contact.address.city}, {siteConfig.contact.address.state} {siteConfig.contact.address.pincode}
              </span>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}

function CurriculumGroup({
  n,
  title,
  hours,
  tone,
  note,
  children,
}: {
  n: number;
  title: string;
  hours: number;
  tone: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <div style={toneVar(tone)} className="min-w-0">
      <h3 className="mb-4 flex flex-wrap items-center gap-3 text-xl font-bold">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--tone)] text-sm text-white">{n}</span>
        {title}
        <span className="rounded-full bg-[var(--tone)]/10 px-2.5 py-0.5 text-sm font-semibold text-[var(--tone)]">{hours} hours</span>
        <span className="text-sm font-normal text-muted-foreground">{note}</span>
      </h3>
      <div className="grid gap-3">{children}</div>
    </div>
  );
}

/** One expandable module. Native <details>: keyboard and screen-reader friendly with no JS. */
function Module({
  index,
  title,
  hours,
  summary,
  topics,
  tone,
}: {
  index?: number;
  title: string;
  hours: number;
  summary: string;
  topics: string[];
  tone?: string;
}) {
  return (
    <details
      style={tone ? toneVar(tone) : undefined}
      className="group min-w-0 rounded-2xl border bg-background shadow-sm open:shadow-md [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:p-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tone)]/10 text-sm font-bold text-[var(--tone)]">
          {index !== undefined ? String(index).padStart(2, "0") : <Code2 className="h-5 w-5" aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{title}</span>
          <span className="block text-sm text-muted-foreground">{summary}</span>
        </span>
        <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-bold">{hours}h</span>
        <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="grid gap-2 border-t px-5 py-4 list-none text-sm sm:grid-cols-2 md:pl-[4.75rem]">
        {topics.map((t) => (
          <li key={t} className="flex items-start gap-2">
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
    </details>
  );
}
