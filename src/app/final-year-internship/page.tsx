import { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Boxes,
  Braces,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  Coffee,
  FileCheck,
  FileSearch,
  FileText,
  FlaskConical,
  GitBranch,
  GraduationCap,
  Layers,
  Lightbulb,
  MapPin,
  MessageCircle,
  MonitorPlay,
  Phone,
  Rocket,
  ScanSearch,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Target,
  Timer,
  Users,
} from "lucide-react";
import { PageEvent } from "@/components/analytics/page-event";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { LastUpdated } from "@/components/seo/last-updated";
import { ReviewRibbon } from "@/components/seo/review-ribbon";
import { FinalYearApplyForm } from "@/components/internships/final-year-apply-form";
import { CopySkillsButton } from "@/components/internships/copy-skills-button";
import { SyllabusDownloadLink } from "@/components/internships/syllabus-download-link";
import { buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/data/site-config";
import {
  FYI_AI_TOOLS,
  FYI_BATCH_YEAR,
  FYI_COLLEGE_DOCS,
  FYI_COMPARISON,
  FYI_DELIVERABLES,
  FYI_FAQS,
  FYI_LAST_REVIEWED,
  FYI_MODES,
  FYI_PATH,
  FYI_PROGRAM,
  FYI_PROJECT_IDEAS,
  FYI_ROADMAP,
  FYI_TRACKS,
  formatInr,
  type FyiModeId,
  type FyiTrack,
  type FyiTrackId,
} from "@/data/final-year-internship";

export const metadata: Metadata = buildPageMetadata({
  title: `Final Year Internship in Pune ${FYI_BATCH_YEAR} – Java & Python Full Stack`,
  description: `6-month final-year internship in AI-assisted Java or Python Full Stack with GenAI and a capstone project. Online ₹20,000, classroom ₹45,000 in Pune.`,
  path: FYI_PATH,
  lastModified: FYI_LAST_REVIEWED,
  ogImage: `${FYI_PATH}/opengraph-image`,
});

const tracks = [FYI_TRACKS.java, FYI_TRACKS.python];
const modes = (Object.keys(FYI_MODES) as FyiModeId[]).map((id) => ({ id, ...FYI_MODES[id] }));
const WHATSAPP_URL = `https://wa.me/${siteConfig.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
  `Hi, I'd like to know about ${FYI_PROGRAM.brand} (final-year internship).`,
)}`;

/**
 * Per-track look. Java takes the brand amber, Python a sky blue, so the two
 * tracks stay recognisable from the hero down to the syllabus.
 */
const TRACK_STYLE: Record<
  FyiTrackId,
  { icon: typeof Coffee; band: string; soft: string; text: string; ring: string; chip: string }
> = {
  java: {
    icon: Coffee,
    band: "from-amber-500 to-orange-600",
    soft: "bg-amber-50",
    text: "text-amber-700",
    ring: "ring-amber-200",
    chip: "bg-amber-100 text-amber-900",
  },
  python: {
    icon: Braces,
    band: "from-sky-500 to-blue-700",
    soft: "bg-sky-50",
    text: "text-sky-700",
    ring: "ring-sky-200",
    chip: "bg-sky-100 text-sky-900",
  },
};

const HIGHLIGHTS = [
  { icon: Sparkles, title: "GenAI built in", text: "Build AI features into your own app with Spring AI or LangChain, not just use chatbots." },
  { icon: Bot, title: "AI-assisted coding", text: "Use Copilot, ChatGPT and Claude the way working developers do, and check every line." },
  { icon: Rocket, title: "Capstone you deploy", text: "One complete application, live on a server, that you can demo in any interview." },
  { icon: GitBranch, title: "GitHub portfolio", text: "Clean repositories, READMEs and pull requests that recruiters can actually open." },
  { icon: FileCheck, title: "College documents", text: "Joining letter, logbook, weekly reports, project report guidance and certificate." },
  { icon: Briefcase, title: "Placement assistance", text: "Resume and GitHub review, mock interviews and referrals to hiring partners." },
] as const;

const AI_WORKFLOW = [
  { icon: Lightbulb, title: "Understand", text: "Break the problem down yourself before asking any tool." },
  { icon: Send, title: "Prompt precisely", text: "Give the AI context, constraints and the exact output you need." },
  { icon: ScanSearch, title: "Review", text: "Read the code it returns. Spot what's wrong, missing or insecure." },
  { icon: FlaskConical, title: "Test", text: "Write and run tests. AI-generated code is guilty until proven." },
  { icon: Rocket, title: "Ship", text: "Commit, push, deploy, and explain every decision in your own words." },
] as const;

const PROJECT_ICONS = [ShoppingCart, BookOpen, Users, FileSearch, Boxes] as const;

/**
 * One Course per track, each with an online and a classroom instance and its
 * own price. Written here rather than through CourseJsonLd, which models a
 * single instance and a single price.
 */
function courseSchema(track: FyiTrack) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${siteConfig.url}${FYI_PATH}#${track.id}-course`,
    name: `${track.name} (Final Year Internship)`,
    description: `${FYI_PROGRAM.duration} final-year internship program: ${track.label}. ${track.stackLine}, AI-assisted development, a capstone project and career preparation.`,
    url: `${siteConfig.url}${FYI_PATH}#${track.id}-syllabus`,
    inLanguage: "en-IN",
    provider: { "@id": `${siteConfig.url}/#organization` },
    educationalLevel: "Final-year undergraduate and postgraduate students",
    timeRequired: "P6M",
    teaches: track.modules.map((m) => m.title),
    syllabusSections: track.modules.map((m, index) => ({
      "@type": "Syllabus",
      position: index + 1,
      name: m.title,
      description: m.topics,
    })),
    audience: { "@type": "EducationalAudience", educationalRole: "student" },
    offers: modes.map((mode) => ({
      "@type": "Offer",
      category: "Paid",
      name: `${track.short} – ${mode.label}`,
      price: String(mode.fee),
      priceCurrency: "INR",
      url: `${siteConfig.url}${FYI_PATH}#apply`,
      availability: "https://schema.org/InStock",
    })),
    hasCourseInstance: modes.map((mode) => ({
      "@type": "CourseInstance",
      name: `${track.short} – ${mode.label}`,
      courseMode: mode.id === "online" ? "Online" : "Onsite",
      courseWorkload: "P6M",
      offers: { "@type": "Offer", price: String(mode.fee), priceCurrency: "INR" },
      ...(mode.id === "classroom" && {
        location: {
          "@type": "Place",
          name: siteConfig.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: `${siteConfig.contact.address.line1}, ${siteConfig.contact.address.line2}`,
            addressLocality: "Pune",
            addressRegion: siteConfig.contact.address.state,
            postalCode: siteConfig.contact.address.pincode,
            addressCountry: "IN",
          },
        },
      }),
    })),
  };
}

function SectionHeading({
  eyebrow,
  title,
  intro,
  light = false,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: string;
  light?: boolean;
}) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center">
      {eyebrow && (
        <p
          className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
            light ? "bg-white/10 text-amber-300" : "bg-secondary/10 text-secondary"
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2 className={`text-3xl font-bold leading-tight md:text-4xl ${light ? "text-white" : ""}`}>{title}</h2>
      {intro && <p className={`mt-4 text-lg ${light ? "text-white/75" : "text-muted-foreground"}`}>{intro}</p>}
    </div>
  );
}

function Syllabus({ track }: { track: FyiTrack }) {
  const style = TRACK_STYLE[track.id];
  const Icon = style.icon;
  return (
    <div id={`${track.id}-syllabus`} className="scroll-mt-9 md:scroll-mt-[72px] overflow-hidden rounded-2xl border bg-background shadow-sm">
      <div className={`bg-gradient-to-r ${style.band} p-6 text-white`}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
            <Icon className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-xl font-bold leading-tight">{track.label}</h3>
            <p className="text-sm text-white/85">
              {track.modules.length} modules · {FYI_PROGRAM.durationWeeks} weeks
            </p>
          </div>
        </div>
      </div>
      <ol className="divide-y">
        {track.modules.map((module, index) => (
          <li key={module.title}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40 [&::-webkit-details-marker]:hidden">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${style.chip}`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 font-medium">{module.title}</span>
                {/AI|GenAI/.test(module.title) && (
                  <span className="hidden rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-800 sm:inline">
                    AI
                  </span>
                )}
                <span
                  aria-hidden
                  className="flex h-6 w-6 items-center justify-center rounded-full border text-muted-foreground transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-5 pb-4 pl-16 text-sm leading-relaxed text-muted-foreground">{module.topics}</p>
            </details>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-5 py-3 text-sm">
        <SyllabusDownloadLink
          href={track.syllabusPdf.url}
          track={track.id}
          className={`inline-flex items-center gap-1.5 font-semibold underline-offset-2 hover:underline ${style.text}`}
        >
          Download this syllabus (PDF)
        </SyllabusDownloadLink>
        <Link href={track.coursePath} className="text-muted-foreground underline-offset-2 hover:underline">
          Full {track.short} course →
        </Link>
      </div>
    </div>
  );
}

export default function FinalYearInternshipPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Internships", url: "/internships" },
    { name: "Final Year Internship", url: FYI_PATH },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      {tracks.map((track) => (
        <script
          key={track.id}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema(track)) }}
        />
      ))}
      <PageEvent
        event="final_year_internship_viewed"
        properties={{ page_type: "internship_program", page_path: FYI_PATH }}
      />

      {/* ───────────── Hero ───────────── */}
      <section className="gradient-hero relative overflow-hidden text-white">
        {/* Decoration: a faint dot grid and two soft glows. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)", backgroundSize: "22px 22px" }}
        />
        <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-amber-500/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-sky-500/20 blur-3xl" />

        <div className="container relative mx-auto grid items-start gap-10 px-4 pb-24 pt-10 md:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
          <div>
            <nav aria-label="Breadcrumb" className="mb-5 text-sm text-white/65">
              <Link href="/" className="hover:text-white">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/internships" className="hover:text-white">Internships</Link>
              <span className="mx-2">/</span>
              <span className="text-white/90">Final Year Internship</span>
            </nav>

            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm backdrop-blur">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
              </span>
              Admissions open · {FYI_PROGRAM.brand}
            </p>

            <h1 className="mb-5 text-4xl font-extrabold leading-[1.1] tracking-tight md:text-5xl xl:text-6xl">
              Final Year Internship &amp;{" "}
              <span className="bg-gradient-to-r from-amber-300 via-orange-300 to-amber-200 bg-clip-text text-transparent">
                <span className="whitespace-nowrap">AI-Assisted</span> Full Stack
              </span>{" "}
              Development Program {FYI_BATCH_YEAR}
            </h1>
            <p className="mb-8 max-w-2xl text-lg leading-relaxed text-white/80">
              Spend your final semester building real software. Learn to design, build, test and deploy complete
              applications with AI coding tools and Generative AI, and leave with a deployed capstone project, a GitHub
              portfolio and your college internship documents.
            </p>

            <ul className="mb-8 grid gap-3 sm:grid-cols-2">
              {tracks.map((track) => {
                const Icon = TRACK_STYLE[track.id].icon;
                return (
                  <li
                    key={track.id}
                    className="group rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur transition hover:border-white/30 hover:bg-white/[0.11]"
                  >
                    <div className="mb-2 flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${TRACK_STYLE[track.id].band} shadow-lg`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-violet-400/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-violet-200">
                        + GenAI
                      </span>
                    </div>
                    <p className="font-semibold leading-snug">{track.label}</p>
                    <p className="mt-1 text-sm text-white/65">{track.stackLine}</p>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#apply"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-secondary/90 lg:hidden"
              >
                Apply now <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#downloads"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 font-medium transition hover:bg-white/20"
              >
                <BookOpen className="h-4 w-4" /> Syllabus PDF
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 font-medium transition hover:bg-white/20"
              >
                <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <ReviewRibbon variant="light" />
              <LastUpdated iso={FYI_LAST_REVIEWED} className="text-xs text-white/60" />
            </div>
          </div>

          <div id="apply" className="scroll-mt-9 md:scroll-mt-[72px] text-foreground">
            <div className="rounded-3xl bg-white/10 p-1.5 shadow-2xl shadow-black/30 ring-1 ring-white/20 backdrop-blur">
              <div className="rounded-[1.25rem] bg-background">
                <div className="flex items-center justify-between gap-3 rounded-t-[1.25rem] border-b bg-muted/40 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-bold">Apply for {FYI_PROGRAM.brand}</h2>
                    <p className="text-xs text-muted-foreground">Takes a minute · No payment now</p>
                  </div>
                  <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
                    Free counselling
                  </span>
                </div>
                <FinalYearApplyForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Key facts strip, overlapping the hero ───────────── */}
      <section className="relative z-10 -mt-14 px-4">
        <div className="container mx-auto">
          <dl className="mx-auto grid max-w-5xl grid-cols-2 overflow-hidden rounded-2xl border bg-background shadow-xl md:grid-cols-4">
            {[
              { icon: Timer, label: "Duration", value: `${FYI_PROGRAM.durationWeeks} weeks`, sub: FYI_PROGRAM.duration },
              { icon: MonitorPlay, label: "Live online", value: formatInr(FYI_MODES.online.fee), sub: "Anywhere in India" },
              { icon: Building2, label: "Classroom", value: formatInr(FYI_MODES.classroom.fee), sub: "Kothrud, Pune" },
              { icon: Award, label: "Training since", value: String(siteConfig.foundingYear), sub: "10,000+ students trained" },
            ].map((fact, i) => (
              <div
                key={fact.label}
                className={`flex items-center gap-3 p-5 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}
              >
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
                  <fact.icon className="h-5 w-5" />
                </span>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{fact.label}</dt>
                  <dd className="text-xl font-bold tabular-nums md:text-2xl">{fact.value}</dd>
                  <dd className="text-xs text-muted-foreground">{fact.sub}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────────── In-page navigation ───────────── */}
      <nav
        aria-label="On this page"
        className="sticky top-16 z-40 mt-10 md:top-[101px] border-y bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75"
      >
        <div className="container mx-auto flex gap-1 overflow-x-auto px-4 py-2 text-sm [scrollbar-width:none]">
          {[
            ["#tracks", "Tracks"],
            ["#roadmap", "6-month plan"],
            ["#syllabus", "Syllabus"],
            ["#ai", "AI & GenAI"],
            ["#projects", "Projects"],
            ["#cv", "Your CV"],
            ["#documents", "College documents"],
            ["#fees", "Fees"],
            ["#faqs", "FAQs"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="shrink-0 rounded-full px-3 py-1.5 font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              {label}
            </a>
          ))}
          <a
            href="#apply"
            className="ml-auto shrink-0 rounded-full bg-secondary px-4 py-1.5 font-semibold text-secondary-foreground hover:bg-secondary/90"
          >
            Apply
          </a>
        </div>
      </nav>

      <DefinitiveAnswer eyebrow="Final year internship at Archer Infotech, Pune">
        {FYI_PROGRAM.brand} is Archer Infotech&rsquo;s 6-month (24-week) final-year internship and training
        program in AI-assisted Full Stack development with Generative AI, for final-year BE / B.Tech, BCA, MCA,
        B.Sc and M.Sc computer science and IT students. Students choose AI-Assisted Java Full Stack with GenAI
        (Spring Boot, React, Spring AI) or AI-Assisted Python Full Stack with GenAI (Flask, Django, FastAPI, React,
        LangChain). The fee is ₹20,000 for live online training and ₹45,000 for classroom training in Kothrud,
        Pune. The program covers programming, frontend and backend development, databases, security, testing,
        deployment and responsible use of AI coding tools, and ends with a capstone project, a GitHub portfolio,
        internship documentation for the student&rsquo;s college and placement assistance. It is a fee-based
        training program, not a paid job; academic credit is decided by the student&rsquo;s college.
      </DefinitiveAnswer>

      {/* ───────────── Highlights ───────────── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Why this program"
            title="Graduate able to build software, not just describe it"
            intro="Most final-year students know the theory. This program gives you the practice, the tools and the proof."
          />
          <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="group rounded-2xl border bg-background p-6 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-white shadow-md transition group-hover:scale-105">
                  <item.icon className="h-6 w-6" />
                </span>
                <h3 className="mb-1 text-lg font-semibold">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Tracks ───────────── */}
      <section id="tracks" className="scroll-mt-9 md:scroll-mt-[72px] bg-gradient-to-b from-muted/50 to-background py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Choose your specialisation"
            title={
              <>
                <span className="whitespace-nowrap">AI-Assisted</span> Java Full Stack with GenAI{" "}
                <span className="mx-1 inline-block align-middle text-lg font-semibold text-muted-foreground">or</span>{" "}
                <span className="whitespace-nowrap">AI-Assisted</span> Python Full Stack with GenAI?
              </>
            }
            intro="Both tracks cover React, databases, testing, deployment, AI-assisted coding and building GenAI features into your own app. The difference is the backend language and the kind of work it leads to."
          />

          <div className="mx-auto mb-12 grid max-w-6xl gap-6 lg:grid-cols-2">
            {tracks.map((track) => {
              const style = TRACK_STYLE[track.id];
              const Icon = style.icon;
              const rows = FYI_COMPARISON.filter((r) => r.label === "Best suited to" || r.label === "Typical first roles");
              return (
                <article
                  key={track.id}
                  className="flex flex-col overflow-hidden rounded-3xl border bg-background shadow-sm transition hover:shadow-xl"
                >
                  <div className={`relative overflow-hidden bg-gradient-to-br ${style.band} p-7 text-white`}>
                    <Icon aria-hidden className="absolute -right-6 -top-6 h-36 w-36 text-white/10" />
                    <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="text-2xl font-bold leading-tight">{track.label}</h3>
                    <p className="mt-2 text-white/85">{track.tagline}</p>
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <ul className="mb-6 flex flex-wrap gap-2">
                      {track.chips.map((chip) => (
                        <li key={chip} className={`rounded-full px-3 py-1 text-sm font-medium ${style.chip}`}>
                          {chip}
                        </li>
                      ))}
                    </ul>
                    <dl className="mb-6 space-y-3 text-sm">
                      {rows.map((row) => (
                        <div key={row.label}>
                          <dt className="font-medium text-muted-foreground">{row.label}</dt>
                          <dd>{track.id === "java" ? row.java : row.python}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-auto flex flex-wrap gap-3">
                      <a
                        href={`#${track.id}-syllabus`}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ${style.ring} ${style.soft} ${style.text} hover:brightness-95`}
                      >
                        View 19-module syllabus <ArrowRight className="h-4 w-4" />
                      </a>
                      <a
                        href="#apply"
                        className="inline-flex items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                      >
                        Apply for this track
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mx-auto max-w-5xl overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full min-w-[36rem] text-sm">
              <caption className="sr-only">Side-by-side comparison of the two tracks</caption>
              <thead>
                <tr>
                  <th className="bg-muted/50 px-5 py-4 text-left font-medium text-muted-foreground" scope="col">
                    Side by side
                  </th>
                  {tracks.map((track) => (
                    <th
                      key={track.id}
                      scope="col"
                      className={`bg-gradient-to-r ${TRACK_STYLE[track.id].band} px-5 py-4 text-left font-semibold text-white`}
                    >
                      {track.short} + GenAI
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FYI_COMPARISON.map((row, i) => (
                  <tr key={row.label} className={i % 2 ? "bg-muted/20" : ""}>
                    <th scope="row" className="px-5 py-3.5 text-left font-medium text-muted-foreground">
                      {row.label}
                    </th>
                    <td className="px-5 py-3.5">{row.java}</td>
                    <td className="px-5 py-3.5">{row.python}</td>
                  </tr>
                ))}
                <tr className="border-t-2">
                  <th scope="row" className="px-5 py-3.5 text-left font-medium text-muted-foreground">Fee</th>
                  <td className="px-5 py-3.5 font-semibold" colSpan={2}>
                    Same for both: {formatInr(FYI_MODES.online.fee)} online · {formatInr(FYI_MODES.classroom.fee)} classroom
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ───────────── Who can apply ───────────── */}
      <section className="py-20">
        <div className="container mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="mb-3 inline-flex rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary">
              Eligibility
            </p>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Who can apply?</h2>
            <p className="mb-4 text-lg text-muted-foreground">
              Final-year and final-semester students who want industry experience before they graduate.
            </p>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="mb-1 font-semibold">Before you enrol</p>
              Check your college&rsquo;s internship rules: the duration and hours it needs, whether it accepts online
              training, and the documents it asks for. Bring them to your counselling call.
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ["BE / B.Tech", "Computer, IT, AI & Data Science"],
              ["BE / B.Tech", "E&TC and other branches moving into software"],
              ["BCA", "Final year"],
              ["MCA", "Final semester"],
              ["B.Sc", "Computer Science / IT"],
              ["M.Sc", "Computer Science / IT"],
            ].map(([degree, detail]) => (
              <li key={degree + detail} className="flex items-center gap-3 rounded-2xl border bg-background p-4 shadow-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold">{degree}</span>
                  <span className="text-sm text-muted-foreground">{detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── Roadmap ───────────── */}
      <section id="roadmap" className="scroll-mt-9 md:scroll-mt-[72px] bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Six months, month by month"
            title="Your 24-week journey"
            intro="Fundamentals first, AI tools once you can judge their output, and the last two months on a project you can show."
          />
          <ol className="relative mx-auto grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-6 lg:gap-4">
            <span
              aria-hidden
              className="absolute left-0 right-0 top-7 hidden h-1 rounded-full bg-gradient-to-r from-primary via-violet-500 to-secondary lg:block"
            />
            {FYI_ROADMAP.map((step) => (
              <li key={step.month} className="relative flex items-start gap-4 lg:block">
                <span className="relative mx-0 flex h-14 w-14 shrink-0 lg:mb-4 items-center justify-center rounded-2xl border-4 border-muted bg-primary text-lg font-bold text-primary-foreground shadow-lg lg:mx-auto">
                  {step.month}
                </span>
                <div className="flex-1 rounded-2xl border bg-background p-5 shadow-sm lg:min-h-[11rem]">
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Month {step.month}</p>
                  <h3 className="mt-1 font-semibold leading-snug">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <CalendarDays className="h-4 w-4 shrink-0" />
            Next batch: {FYI_PROGRAM.batchStart.toLowerCase()}. Timings: {FYI_PROGRAM.dailyHours.toLowerCase()}.
          </p>
        </div>
      </section>

      {/* ───────────── Syllabus ───────────── */}
      <section id="syllabus" className="scroll-mt-9 md:scroll-mt-[72px] py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Detailed syllabus"
            title="What you will learn"
            intro="Nineteen modules per track, from your first program to a deployed AI-enabled application. Tap a module to see its topics."
          />
          <div
            id="downloads"
            className="mx-auto mb-10 scroll-mt-9 md:scroll-mt-[72px] flex max-w-6xl flex-col items-start gap-5 rounded-3xl border bg-gradient-to-r from-primary to-[oklch(0.26_0.07_255)] p-6 text-white shadow-lg md:flex-row md:items-center md:justify-between md:p-8"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <FileText className="h-6 w-6 text-amber-300" />
              </span>
              <div>
                <h3 className="text-xl font-bold">Download the full syllabus (PDF)</h3>
                <p className="mt-1 text-sm text-white/75">
                  {FYI_TRACKS.java.syllabusPdf.pages} pages per track: modules, monthly plan, projects, AI practice,
                  college documents and fees. Free, no sign-up.
                </p>
              </div>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
              {tracks.map((track) => (
                <SyllabusDownloadLink
                  key={track.id}
                  href={track.syllabusPdf.url}
                  track={track.id}
                  className={`inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r ${TRACK_STYLE[track.id].band} px-5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5`}
                >
                  {track.short} + GenAI
                </SyllabusDownloadLink>
              ))}
            </div>
          </div>
          <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-2">
            {tracks.map((track) => (
              <Syllabus key={track.id} track={track} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── AI & GenAI ───────────── */}
      <section id="ai" className="scroll-mt-9 md:scroll-mt-[72px] relative overflow-hidden bg-[oklch(0.2_0.05_265)] py-20 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="container relative mx-auto px-4">
          <SectionHeading
            light
            eyebrow="AI-assisted · GenAI"
            title="Learn to develop software the way it's done now"
            intro="You learn programming and engineering first. Then you learn to use AI like a good developer does, and to build GenAI features into your own applications."
          />

          <ol className="mx-auto mb-14 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {AI_WORKFLOW.map((step, i) => (
              <li key={step.title} className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
                <span className="absolute right-4 top-4 text-xs font-bold text-white/30">0{i + 1}</span>
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500">
                  <step.icon className="h-5 w-5" />
                </span>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-white/70">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
                <Sparkles className="h-5 w-5 text-violet-300" /> GenAI you build, not just use
              </h3>
              <ul className="space-y-3 text-white/80">
                {[
                  "Java track: Spring AI with prompt templates, structured outputs and embeddings",
                  "Python track: LLM APIs and LangChain, with embeddings and vector search",
                  "Both: an introduction to RAG, so your app can answer questions from your own documents",
                  "Free tiers of every tool are used, so no paid subscription is needed",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <Bot className="h-5 w-5 text-sky-300" /> Tools you will use
              </h3>
              <dl className="space-y-3">
                {FYI_AI_TOOLS.map((row) => (
                  <div key={row.category} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3 last:border-0 last:pb-0">
                    <dt className="text-sm text-white/60">{row.category}</dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {row.tools.split(", ").map((tool) => (
                        <span key={tool} className="rounded-md bg-white/10 px-2 py-0.5 text-sm">
                          {tool}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Projects ───────────── */}
      <section id="projects" className="scroll-mt-9 md:scroll-mt-[72px] py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Projects"
            title="Build projects you can show and explain"
            intro="Mini projects along the way, then one complete capstone in months 5 and 6. Examples of the kind of application students build:"
          />
          <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FYI_PROJECT_IDEAS.map((project, i) => {
              const Icon = PROJECT_ICONS[i % PROJECT_ICONS.length];
              return (
                <div
                  key={project.title}
                  className="group relative overflow-hidden rounded-2xl border bg-background p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-violet-500 to-secondary" />
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-semibold">{project.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{project.detail}</p>
                  <p className="mt-4 text-xs font-semibold text-secondary">{project.tags}</p>
                </div>
              );
            })}
            <div className="flex flex-col justify-center rounded-2xl border-2 border-dashed p-6 text-sm text-muted-foreground">
              <Lightbulb className="mb-3 h-6 w-6 text-secondary" />
              These are example ideas, not finished student work. You can also bring your own college project idea
              and build it with mentor guidance.
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-3xl border bg-gradient-to-br from-primary to-[oklch(0.25_0.07_255)] p-8 text-white shadow-xl">
            <h3 className="mb-6 flex items-center gap-2 text-xl font-bold">
              <Target className="h-6 w-6 text-amber-300" /> What you hand in at the end
            </h3>
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {FYI_DELIVERABLES.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400 text-primary">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span className="text-white/90">{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-white/65">
              The same set works for your college submission and for technical interviews.
            </p>
          </div>
        </div>
      </section>

      {/* ───────────── CV ───────────── */}
      <section id="cv" className="scroll-mt-9 md:scroll-mt-[72px] bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Your resume after six months"
            title="What you can write on your CV"
            intro="A sample of how your profile could read. Change it to match the work you actually did; interviewers will ask about every line."
          />
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
            {tracks.map((track) => {
              const style = TRACK_STYLE[track.id];
              return (
                <div key={track.id} className="relative rounded-2xl bg-background p-8 shadow-lg ring-1 ring-border">
                  <span aria-hidden className={`absolute inset-y-6 left-0 w-1.5 rounded-r-full bg-gradient-to-b ${style.band}`} />
                  <div className="mb-5 flex items-start justify-between gap-4 border-b pb-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Headline</p>
                      <h3 className="mt-1 text-xl font-bold">{track.cvHeadline}</h3>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${style.chip}`}>
                      {track.short}
                    </span>
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Training &amp; project experience
                  </p>
                  <p className="mt-1 font-semibold">{track.label} · Archer Infotech, Pune</p>
                  <p className="mb-5 mt-2 text-sm leading-relaxed text-muted-foreground">{track.cvSummary}</p>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Skills</p>
                  <ul className="mb-6 flex flex-wrap gap-1.5">
                    {track.cvSkills.map((skill) => (
                      <li key={skill} className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs">
                        {skill}
                      </li>
                    ))}
                  </ul>
                  <CopySkillsButton
                    text={`${track.cvHeadline}\n\n${track.label}, Archer Infotech, Pune\n${track.cvSummary}\n\nSkills: ${track.cvSkills.join(", ")}`}
                    label="Copy for my CV"
                    track={track.id}
                  />
                </div>
              );
            })}
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted-foreground">
            List this under <strong>Training</strong> or <strong>Projects</strong>. Call it internship experience
            only for work you actually did.
          </p>
        </div>
      </section>

      {/* ───────────── College documents ───────────── */}
      <section id="documents" className="scroll-mt-9 md:scroll-mt-[72px] py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="For your college"
            title="Internship documents we provide"
            intro="What your internship coordinator usually asks for, prepared in your college's format where feasible."
          />
          <ul className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FYI_COLLEGE_DOCS.map((doc, i) => (
              <li key={doc.document} className="rounded-2xl border bg-background p-5 transition hover:border-primary/30 hover:shadow-md">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-muted-foreground/60 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="font-semibold">{doc.document}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{doc.purpose}</p>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-8 flex max-w-3xl items-start justify-center gap-2 text-center text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            Whether these count for academic credit is decided by your college or university, so confirm with your
            coordinator before you enrol.
          </p>
        </div>
      </section>

      {/* ───────────── Fees ───────────── */}
      <section id="fees" className="scroll-mt-9 md:scroll-mt-[72px] bg-gradient-to-b from-muted/50 to-background py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Fees"
            title="Online or classroom: you choose"
            intro="Same syllabus, projects and documents in both. The fee covers one specialisation, Java or Python."
          />
          <div className="mx-auto grid max-w-4xl items-stretch gap-6 md:grid-cols-2">
            {modes.map((mode) => {
              const featured = mode.id === "classroom";
              return (
                <div
                  key={mode.id}
                  className={`relative flex flex-col rounded-3xl bg-background p-8 shadow-sm ring-1 transition hover:shadow-xl ${
                    featured ? "ring-2 ring-secondary" : "ring-border"
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3 left-8 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground shadow">
                      Learn beside your trainer
                    </span>
                  )}
                  <div className="mb-4 flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${featured ? "bg-secondary/15 text-secondary" : "bg-primary/10 text-primary"}`}
                    >
                      {mode.id === "online" ? <MonitorPlay className="h-5 w-5" /> : <Building2 className="h-5 w-5" />}
                    </span>
                    <h3 className="text-lg font-semibold">{mode.label}</h3>
                  </div>
                  <p className="text-5xl font-extrabold tracking-tight tabular-nums">{formatInr(mode.fee)}</p>
                  <p className="mb-5 mt-1 text-sm text-muted-foreground">per student · one specialisation · 24 weeks</p>
                  <p className="mb-5 text-sm">{mode.summary}</p>
                  <ul className="mb-8 space-y-2.5">
                    {mode.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#apply"
                    className={`mt-auto inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold transition hover:-translate-y-0.5 ${
                      featured
                        ? "bg-secondary text-secondary-foreground hover:bg-secondary/90"
                        : "bg-primary text-primary-foreground hover:bg-primary/90"
                    }`}
                  >
                    Apply for {mode.id === "online" ? "live online" : "classroom"} <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              );
            })}
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted-foreground">
            A counsellor confirms GST, if applicable, and any instalment option before you enrol. Nothing is paid when
            you apply.
          </p>
        </div>
      </section>

      {/* ───────────── Why Archer ───────────── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeading eyebrow="Why Archer Infotech" title={`Training developers in Pune since ${siteConfig.foundingYear}`} />
          <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
            {[
              { href: "/trainers", icon: Users, title: "Working-developer trainers", text: "Meet the faculty who teach and mentor your project." },
              { href: "/testimonials", icon: GraduationCap, title: "10,000+ students trained", text: "Read what former students say about us." },
              { href: "/placements", icon: Briefcase, title: "Placement assistance", text: "Resume and GitHub review, mock interviews and referrals to hiring partners. A job is not guaranteed." },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-2xl border bg-background p-6 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <card.icon className="h-5 w-5" />
                </span>
                <h3 className="flex items-center gap-1 font-semibold">
                  {card.title}
                  <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{card.text}</p>
              </Link>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <ReviewRibbon />
          </div>
        </div>
      </section>

      <FaqSection
        heading="Final year internship FAQs"
        intro="Fees, duration, college acceptance, and what happens after the program."
        items={FYI_FAQS}
      />

      {/* ───────────── Closing call to action ───────────── */}
      <section className="gradient-hero relative overflow-hidden py-20 text-white">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="container relative mx-auto px-4 text-center">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold">
            <Layers className="h-4 w-4 text-amber-300" /> {FYI_PROGRAM.brand}
          </p>
          <h2 className="mb-4 text-4xl font-extrabold tracking-tight md:text-5xl">
            Learn. Build. Deploy.{" "}
            <span className="bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">Launch.</span>
          </h2>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-white/80">
            Make your final semester count. Apply now and a counsellor will call you to confirm your track, mode and
            batch.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="#apply"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-secondary px-7 font-semibold text-secondary-foreground shadow-lg transition hover:-translate-y-0.5 hover:bg-secondary/90"
            >
              Apply now <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 font-medium hover:bg-white/20"
            >
              <Phone className="h-4 w-4" /> {siteConfig.contact.phone}
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 font-medium hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>
          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-white/65">
            <MapPin className="h-4 w-4" /> Classroom training at Kothrud, Pune · Online across India
          </p>
          <p className="mt-3 text-sm text-white/65">
            Looking for a shorter internship or OJT?{" "}
            <Link href="/internships" className="underline underline-offset-2 hover:text-white">
              See all internship options
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
