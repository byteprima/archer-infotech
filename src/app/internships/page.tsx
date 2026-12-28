import { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  FolderOpen,
  GraduationCap,
  MapPin,
  MonitorSmartphone,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageEvent } from "@/components/analytics/page-event";
import { buildPageMetadata } from "@/lib/seo";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import { internshipsFaqs } from "@/data/faqs";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { LastUpdated } from "@/components/seo/last-updated";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { SourceCitations } from "@/components/seo/source-citations";
import { InternshipInterestDialog } from "@/components/internships/internship-interest-dialog";
import { CurrentInternsSection } from "@/components/internships/current-interns-section";
import { InternshipPathFinder } from "@/components/internships/internship-path-finder";
import { InternshipIcon } from "@/components/internships/internship-icon";
import { siteConfig } from "@/data/site-config";
import { visibleInterns } from "@/data/internship-cohort";
import {
  CAREER_OUTCOMES,
  COLLEGE_DOCS,
  DURATION_SUMMARY,
  ELIGIBILITY,
  HOW_TO_APPLY,
  INTERNSHIP_JOURNEY,
  INTERNSHIP_PATHS,
  SIX_MONTH_PROGRAMS,
  THREE_MONTH_PROGRAMS,
  type InternshipProgram,
} from "@/data/internships";

export const metadata: Metadata = buildPageMetadata({
  title: "IT Internship in Pune for BCA, BTech, MCA & Diploma Students",
  description:
    "Mentor-led IT internship and OJT programs in Pune for Diploma, BCA, BSc, BTech and MCA students. Java, Python, Full Stack, Data Analytics, AI/ML, GenAI, Testing and DevOps tracks with project work, documentation support and certification.",
  path: "/internships",
});

/** Section heading used throughout: small eyebrow, big title, short intro. */
function SectionHead({
  eyebrow,
  title,
  intro,
  center = false,
}: {
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`mb-10 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">{eyebrow}</p>
      <h2 className="mb-3 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
      {intro && <p className="text-muted-foreground md:text-lg">{intro}</p>}
    </div>
  );
}

function ProgramCard({ program }: { program: InternshipProgram }) {
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
          <InternshipIcon name={program.icon} className="h-5 w-5" />
        </div>
        <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
          {program.duration} · {program.mode}
        </span>
      </div>
      <h3 className="mb-2 text-lg font-semibold">{program.title}</h3>
      <p className="mb-4 text-sm text-muted-foreground">{program.description}</p>
      <div className="mb-5 mt-auto flex flex-wrap gap-1.5">
        {program.skills.map((skill) => (
          <span key={skill} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
            {skill}
          </span>
        ))}
      </div>
      {/* The dialog opens with this programme preselected, so the context
          the visitor chose is not lost on a blank form. */}
      <InternshipInterestDialog
        triggerClassName="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-secondary"
        defaultTrack={program.title}
        analyticsEvent="internship_apply_clicked"
        analyticsProperties={{
          program_id: program.id,
          program_title: program.title,
          duration: program.duration,
          location: "program_card",
        }}
      >
        Apply now <ArrowRight className="h-4 w-4" aria-hidden />
      </InternshipInterestDialog>
    </article>
  );
}

function DurationSummary({ which }: { which: "three" | "six" }) {
  const s = DURATION_SUMMARY[which];
  const dark = which === "six";
  return (
    <div
      className={`mb-8 flex flex-col gap-5 rounded-2xl p-6 md:flex-row md:items-center md:justify-between ${
        dark ? "gradient-hero text-white" : "border bg-muted/40"
      }`}
    >
      <div className="md:max-w-xs">
        <p className={`text-xs font-semibold uppercase tracking-wider ${dark ? "text-secondary" : "text-primary"}`}>
          {s.tagline}
        </p>
        <h3 className="mt-1 text-2xl font-bold">{s.label}</h3>
        {dark && (
          <Link
            href="/final-year-internship"
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-white/85 underline-offset-2 hover:underline"
          >
            Final-year student? See the Java &amp; Python program, syllabus and fees
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        )}
      </div>
      <ul className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {s.points.map((point) => (
          <li key={point} className={`flex gap-2 text-sm ${dark ? "text-white/85" : "text-muted-foreground"}`}>
            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-secondary" : "text-primary"}`} aria-hidden />
            {point}
          </li>
        ))}
      </ul>
      <InternshipInterestDialog
        triggerClassName={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
          dark
            ? "bg-secondary text-secondary-foreground hover:bg-secondary/90"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        }`}
        defaultPath={dark ? "6-Month Job-Ready Internship" : "3-Month Skill + Project Internship"}
        analyticsEvent="internship_apply_clicked"
        analyticsProperties={{ duration: dark ? "6-month" : "3-month", location: "programs_summary" }}
      >
        Apply for {dark ? "6 months" : "3 months"}
      </InternshipInterestDialog>
    </div>
  );
}

export default function InternshipsPage() {
  const sixMonthGroups = Array.from(new Set(SIX_MONTH_PROGRAMS.map((p) => p.track ?? "Other"))).map((track) => ({
    track,
    programs: SIX_MONTH_PROGRAMS.filter((p) => (p.track ?? "Other") === track),
  }));
  const hasInterns = visibleInterns().length > 0;

  const nav: [string, string][] = [
    ["#paths", "Paths"],
    ["#programs", "Programs"],
    ...(hasInterns ? ([["#current-interns", "Current interns"]] as [string, string][]) : []),
    ["#journey", "What you do"],
    ["#college", "College documents"],
    ["#apply", "How to apply"],
    ["#faqs", "FAQs"],
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Internships", url: "/internships" },
        ]}
      />
      <PageEvent
        event="internships_page_viewed"
        properties={{ page_type: "internships", page_path: "/internships" }}
      />

      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden bg-[oklch(0.2_0.05_258)] text-white">
        {/* Grid texture and two soft glows. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_left,black_30%,transparent_75%)]"
        />
        <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/60 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-secondary/25 blur-3xl" />

        <div className="container relative mx-auto grid gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-14">
          <div>
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Now accepting applications
            </span>
            <h1 className="mb-5 text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl lg:text-[3.4rem]">
              IT Internship Programs in Pune for{" "}
              <span className="bg-gradient-to-r from-secondary to-amber-300 bg-clip-text text-transparent">
                Diploma, BCA, BSc, B.E./B.Tech &amp; MCA
              </span>{" "}
              Students
            </h1>
            <p className="mb-6 max-w-xl text-lg text-white/75">
              Build practical IT skills, complete an industry-style project and get the documentation you need for
              college and career. Mentor-led internship and OJT programs in Full Stack, Data &amp; AI, Generative AI,
              Software Testing, Cloud &amp; DevOps and more, in classroom, live-online and hybrid formats.
            </p>
            <div className="mb-8 flex flex-wrap gap-3">
              <InternshipInterestDialog
                triggerClassName="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground shadow-lg shadow-secondary/30 transition hover:bg-secondary/90"
                analyticsEvent="internship_apply_clicked"
                analyticsProperties={{ location: "hero" }}
              >
                Tell us what you need <ArrowRight className="h-4 w-4" aria-hidden />
              </InternshipInterestDialog>
              <a
                href="#programs"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10"
              >
                Browse programs
              </a>
            </div>
            <dl className="grid max-w-xl grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
              {[
                [siteConfig.stats.yearsExperience, "years training in Pune"],
                [siteConfig.stats.studentsTrained, "students trained"],
                [siteConfig.stats.corporatePartners, "hiring partners"],
                ["3", "formats: class, online, hybrid"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-2xl font-bold">{value}</dd>
                  <dd className="text-xs text-white/60">{label}</dd>
                </div>
              ))}
            </dl>
            <LastUpdated iso={EVERGREEN_LAST_REVIEWED} className="mt-5 text-xs text-white/50" />
          </div>

          <InternshipPathFinder />
        </div>
      </section>

      {/* ───────────── In-page navigation ───────────── */}
      <nav
        aria-label="On this page"
        className="sticky top-16 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75 md:top-[101px]"
      >
        <div className="container mx-auto flex gap-1 overflow-x-auto px-4 py-2 text-sm [scrollbar-width:none]">
          {nav.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="shrink-0 rounded-full px-3 py-1.5 font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              {label}
            </a>
          ))}
          <InternshipInterestDialog
            triggerClassName="ml-auto shrink-0 rounded-full bg-secondary px-4 py-1.5 font-semibold text-secondary-foreground hover:bg-secondary/90"
            analyticsEvent="internship_apply_clicked"
            analyticsProperties={{ location: "sticky_nav" }}
          >
            Apply
          </InternshipInterestDialog>
        </div>
      </nav>

      <DefinitiveAnswer eyebrow="Internship Programs at Archer Infotech, Pune">
        Archer Infotech runs four internship paths for IT learners in Pune. The Academic Internship / OJT path runs 4
        to 16 weeks and is mapped to the requirement a college shares with us. The 3-Month Skill + Project Internship
        is a 12-week portfolio-focused track. The MCA Final-Semester Internship / Project runs 3 to 4 months as an
        end-to-end SDLC project with report and viva support. The 6-Month Job-Ready Internship adds deep
        specialisation and interview preparation. Final-year students can take it as the{" "}
        <Link href="/final-year-internship" className="underline underline-offset-2">
          Final Year Internship &amp; AI-Assisted Full Stack Program
        </Link>{" "}
        in Java or Python, at ₹20,000 online or ₹45,000 in the classroom. Technology tracks include Java, Python, MERN
        and .NET Full Stack, Data Analytics, Data Science and Machine Learning, Generative AI, Software Testing and QA
        Automation, and Cloud and DevOps. All paths run in classroom, live-online or hybrid format from the Kothrud
        campus, include a mentor, an industry-style project, logbook and report guidance, and an Archer Infotech
        Internship Completion Certificate. Final credit acceptance is governed by your college or university.
      </DefinitiveAnswer>

      {/* ───────────── Four paths ───────────── */}
      <section id="paths" className="scroll-mt-28 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <SectionHead
            eyebrow="Choose your internship goal"
            title="Four paths, named by your situation"
            intro={
              <>
                Pick the one that matches why you need an internship, not how long it runs. If none fits your
                college&rsquo;s requirement exactly, tell us and we will map one.
              </>
            }
          />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {INTERNSHIP_PATHS.map((path, i) => (
              <article
                key={path.id}
                className={`relative flex flex-col rounded-2xl border p-6 transition hover:shadow-xl ${
                  path.recommended ? "border-secondary/60 bg-secondary/[0.06] ring-1 ring-secondary/30" : "bg-card"
                }`}
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-4xl font-bold text-muted-foreground/25">0{i + 1}</span>
                  {path.recommended ? (
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
                      Recommended
                    </span>
                  ) : (
                    <InternshipIcon name={path.icon} className="h-6 w-6 text-primary" />
                  )}
                </div>
                <p className="mb-1 text-sm italic text-muted-foreground">&ldquo;{path.situation}&rdquo;</p>
                <h3 className="mb-4 text-xl font-bold">{path.name}</h3>
                <dl className="mb-5 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Best for</dt>
                    <dd>{path.bestFor}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Typical duration</dt>
                    <dd className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-primary" aria-hidden /> {path.duration}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Primary outcome</dt>
                    <dd>{path.outcome}</dd>
                  </div>
                </dl>
                <InternshipInterestDialog
                  triggerClassName={`mt-auto inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    path.recommended
                      ? "bg-secondary text-secondary-foreground hover:bg-secondary/90"
                      : "border hover:border-primary hover:text-primary"
                  }`}
                  defaultPath={path.dialogPath}
                  analyticsEvent="internship_apply_clicked"
                  analyticsProperties={{ path: path.id, location: "path_card" }}
                >
                  Choose this path <ArrowRight className="h-4 w-4" aria-hidden />
                </InternshipInterestDialog>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Programs ───────────── */}
      <section id="programs" className="scroll-mt-28 bg-muted/40 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHead
              eyebrow="Available programs"
              title="Pick a technology track"
              intro="Every program is hybrid: classroom at Kothrud, live online, or a mix."
            />
          </div>
          <Tabs defaultValue="six" className="w-full">
            <TabsList className="mb-8 inline-flex h-auto rounded-full border bg-background p-1 shadow-sm">
              <TabsTrigger
                value="six"
                className="gap-2 rounded-full px-5 py-2 data-active:bg-primary data-active:text-primary-foreground"
              >
                <Award className="h-4 w-4" aria-hidden /> 6-month · {SIX_MONTH_PROGRAMS.length}
              </TabsTrigger>
              <TabsTrigger
                value="three"
                className="gap-2 rounded-full px-5 py-2 data-active:bg-primary data-active:text-primary-foreground"
              >
                <GraduationCap className="h-4 w-4" aria-hidden /> 3-month · {THREE_MONTH_PROGRAMS.length}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="six">
              <DurationSummary which="six" />
              <div className="space-y-10">
                {sixMonthGroups.map((group) => (
                  <div key={group.track}>
                    <h3 className="mb-4 flex items-center gap-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      {group.track}
                      <span className="h-px flex-1 bg-border" />
                    </h3>
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {group.programs.map((program) => (
                        <ProgramCard key={program.id} program={program} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="three">
              <DurationSummary which="three" />
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {THREE_MONTH_PROGRAMS.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* ───────────── Current interns ───────────── */}
      <CurrentInternsSection />

      {/* ───────────── Journey + outcomes ───────────── */}
      <section id="journey" className="scroll-mt-28 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <SectionHead
            eyebrow="What you will actually do"
            title="Project work, not certificate-only participation"
            intro="The order an internship runs in, from your first day to the final demo."
          />
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <ol className="relative grid gap-3 sm:grid-cols-2">
              {INTERNSHIP_JOURNEY.map((step, i) => (
                <li
                  key={step.title}
                  className={`flex gap-4 rounded-2xl border bg-card p-4 ${
                    i === INTERNSHIP_JOURNEY.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="gradient-hero relative overflow-hidden rounded-3xl p-7 text-white lg:sticky lg:top-44 lg:self-start">
              <Sparkles aria-hidden className="absolute right-6 top-6 h-8 w-8 text-secondary/60" />
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">What you leave with</p>
              <h3 className="mb-2 text-2xl font-bold">Evidence for the job hunt</h3>
              <p className="mb-5 text-sm text-white/70">Not only for the college file.</p>
              <ul className="space-y-3">
                {CAREER_OUTCOMES.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-white/90">
                    <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── College / OJT ───────────── */}
      <section id="college" className="scroll-mt-28 bg-muted/40 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHead
              eyebrow="College internship / OJT"
              title="Need an internship for your college curriculum?"
              intro={
                <>
                  Share your college&rsquo;s internship or OJT requirement: duration, hours, domain and documentation
                  format. We map your internship plan to it and provide structured mentoring, project work, progress
                  reviews and completion documentation.
                </>
              }
            />
            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Building2, label: "Kothrud campus, Pune" },
                { icon: MonitorSmartphone, label: "Classroom, online or hybrid" },
                { icon: Users, label: "A named mentor" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2.5 text-sm">
                  <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden /> {label}
                </div>
              ))}
            </div>
            {/* Stated plainly rather than buried: we do not control credit. */}
            <div className="mb-6 flex gap-3 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <p>
                Final approval and credit acceptance are governed by your college or university. We provide
                documentation support and map the plan to the requirement you share with us; we cannot guarantee
                credits on your college&rsquo;s behalf.
              </p>
            </div>
            <InternshipInterestDialog
              triggerClassName="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition hover:bg-primary/90"
              defaultPath="Academic Internship / OJT (4–16 weeks)"
              analyticsEvent="internship_apply_clicked"
              analyticsProperties={{ location: "college_section" }}
            >
              Share your college requirement <ArrowRight className="h-4 w-4" aria-hidden />
            </InternshipInterestDialog>
          </div>

          {/* The document checklist, drawn as a folder. */}
          <div className="relative">
            <div className="absolute -top-3 left-6 h-6 w-32 rounded-t-xl bg-primary" aria-hidden />
            <div className="relative rounded-2xl rounded-tl-none border-t-4 border-primary bg-card p-6 shadow-xl">
              <p className="mb-4 flex items-center gap-2 font-semibold">
                <FolderOpen className="h-5 w-5 text-primary" aria-hidden /> Your internship file can include
              </p>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {COLLEGE_DOCS.map((doc) => (
                  <li key={doc} className="flex gap-2.5 text-sm">
                    <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    <span className="text-muted-foreground">{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Eligibility + how to apply ───────────── */}
      <section id="apply" className="scroll-mt-28 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <SectionHead eyebrow="How to apply" title="From enquiry to day one in five steps" center />
          <ol className="mb-14 grid gap-4 md:grid-cols-5">
            {HOW_TO_APPLY.map((step, i) => (
              <li key={step.title} className="relative rounded-2xl border bg-card p-5 text-center">
                {i < HOW_TO_APPLY.length - 1 && (
                  <span aria-hidden className="absolute -right-4 top-1/2 hidden h-px w-4 bg-border md:block" />
                )}
                <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-secondary/15 text-sm font-bold text-secondary">
                  {i + 1}
                </span>
                <p className="font-semibold">{step.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>
              </li>
            ))}
          </ol>

          <div className="grid gap-6 rounded-3xl border bg-muted/30 p-6 md:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h3 className="mb-4 text-xl font-bold">Eligibility criteria</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {ELIGIBILITY.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2 lg:w-72">
              <InternshipInterestDialog
                triggerClassName="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground transition hover:bg-secondary/90"
                analyticsEvent="internship_apply_clicked"
                analyticsProperties={{ location: "how_to_apply_section" }}
              >
                Enquire about internships
              </InternshipInterestDialog>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" aria-hidden /> Kothrud campus, Pune · classroom, online or hybrid
              </p>
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        heading="Internship FAQs"
        intro="Eligibility, certificates, the difference between 3-month and 6-month tracks, fees, and how the program connects to placement."
        items={internshipsFaqs}
      />

      <section className="border-t bg-background py-8">
        <div className="container mx-auto max-w-3xl px-4">
          <NewsletterSignupForm
            placement="internships"
            variant="banner"
            headline="Pune IT careers — monthly briefing"
            subhead="Hiring updates, salary movements, and an employer spotlight every month. Free."
          />
        </div>
      </section>

      {/* ───────────── Final CTA ───────────── */}
      <section className="px-4 pb-16">
        <div className="relative container mx-auto overflow-hidden rounded-3xl bg-[oklch(0.2_0.05_258)] px-6 py-14 text-center text-white md:py-20">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-secondary/30 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-primary/70 blur-3xl" />
          <div className="relative">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Ready to start your career?</h2>
            <p className="mx-auto mb-8 max-w-2xl text-white/75">
              Apply for an internship and get hands-on experience that sets you apart in the job market. Placement
              assistance is available on selected 6-month internship tracks.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <InternshipInterestDialog
                triggerClassName="inline-flex h-12 items-center gap-2 rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground transition hover:bg-secondary/90"
                analyticsEvent="internship_apply_clicked"
                analyticsProperties={{ location: "final_cta" }}
              >
                Apply now <ArrowRight className="h-4 w-4" aria-hidden />
              </InternshipInterestDialog>
              <Link
                href="/courses"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10"
              >
                Explore courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SourceCitations
        heading="Sources"
        intro="References for the claims made on this page."
        items={[
          {
            label: "Stack Overflow Developer Survey",
            href: "https://survey.stackoverflow.co/",
            supports: "industry-wide technology adoption and pay data referenced here.",
          },
        ]}
      />
    </>
  );
}
