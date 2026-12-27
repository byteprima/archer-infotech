import { Metadata } from "next";
import Link from "next/link";
import type React from "react";
import {
  ArrowRight,
  Clock,
  Rocket,
  CheckCircle,
  GraduationCap,
  Briefcase,
  Phone,
  Layers,
  MonitorSmartphone,
  Flag,
  Users,
  Compass,
} from "lucide-react";
import { PageEvent } from "@/components/analytics/page-event";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { bootcamps } from "@/data/bootcamps";
import { audiences } from "@/data/audiences";
import { siteConfig } from "@/data/site-config";
import { buildPageMetadata } from "@/lib/seo";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { bootcampsFaqs } from "@/data/faqs";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopics } from "@/data/authoritative-sources";
import { BOOTCAMP_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { PageHero, heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { StatBand, type Stat } from "@/components/page/stat-band";
import { SectionHeading } from "@/components/page/section-heading";
import { HeroBackdrop } from "@/components/page/hero-backdrop";

export const metadata: Metadata = buildPageMetadata({
  title: "Coding Bootcamps in Pune — CodeLeap, CareerCode, TechReady",
  description:
    "Explore CodeLeap, CareerCode and TechReady bootcamps by Archer Infotech, Pune. Vacation coding programmes for 12th passouts, semester-wise tracks for engineering students, and placement-assisted intensives for graduates.",
  path: "/bootcamps",
});

const bootcampHighlights = [
  {
    slug: "codeleap",
    icon: Rocket,
    tone: "#3F5C86",
    stage: "Stage 1 · After 12th",
    audience: "After HSC, CET or JEE",
    duration: "Up to 120 hours (60 days)",
    highlights: [
      "60h foundation + 48h elective + 12h project",
      "Electives: C/C++ & DSA, Python & AI, Web & App Dev",
      "No prior coding experience required",
      "Six variants from ₹999, including live online",
    ],
  },
  {
    slug: "careercode",
    icon: GraduationCap,
    tone: "#7A4AA0",
    stage: "Stage 2 · During your degree",
    audience: "Engineering Students",
    duration: "Semester by Semester",
    highlights: [
      "6 specialisation tracks",
      "Runs alongside your college education",
      "Internship & placement preparation",
      "Communication, aptitude, and interview training",
    ],
  },
  {
    slug: "techready",
    icon: Briefcase,
    tone: "#12776E",
    stage: "Stage 3 · After graduation",
    audience: "Graduates",
    duration: "6 to 8 Months",
    highlights: [
      "10 specialised programs",
      "6 hours daily, full-time intensive",
      "Placement assistance",
      "100+ company connections",
    ],
  },
];

/**
 * Side-by-side comparison of the three programmes.
 *
 * The landing page's actual job is "which of these three am I?", and until
 * now the page answered that only in prose spread across three cards. Every
 * value here is drawn from the `details` block of the matching bootcamp in
 * bootcamps.ts — keep the two in step.
 *
 * This table is also the text counterpart of the comparison diagram above
 * it: the diagram's words are invisible to crawlers and AI engines, so
 * nothing may appear only there.
 */
const comparisonRows = [
  {
    label: "Who it is for",
    codeleap: "After HSC, MHT-CET or JEE, before college",
    careercode: "Engineering, BCA or BSc CS students",
    techready: "Final-year students and graduates",
  },
  {
    label: "When you take it",
    codeleap: "In the gap before college starts",
    careercode: "Alongside your degree, every semester",
    techready: "After graduating, full time",
  },
  {
    label: "Duration",
    codeleap: "7 to 60 days (12 to 120 hours)",
    careercode: "Ongoing — semester by semester",
    techready: "6 to 8 months per programme",
  },
  {
    label: "Time commitment",
    codeleap: "Variant you choose, classroom or live online",
    careercode: "1 to 2 technologies per semester",
    techready: "Minimum 6 hours a day",
  },
  {
    label: "Coding experience needed",
    codeleap: "None — absolute beginners",
    careercode: "Whatever your semester has covered",
    techready: "Graduate-level fundamentals",
  },
  {
    label: "What you choose",
    codeleap: "1 of 3 electives, and a variant length",
    careercode: "1 of 6 specialisation tracks",
    techready: "1 of 10 specialised programmes",
  },
  {
    label: "What you leave with",
    codeleap: "A project on GitHub and assessment feedback",
    careercode: "Track certificate at each completed level",
    techready: "Project portfolio and certificate",
  },
  {
    label: "Career support",
    codeleap: "Resume and LinkedIn set up",
    careercode: "Internship guidance and interview prep",
    techready: "Placement-assisted, 100+ partner companies",
  },
];

/** Sets the programme colour for a subtree; use as `bg-[var(--tone)]`. */
function toneVar(tone: string): React.CSSProperties {
  return { "--tone": tone } as React.CSSProperties;
}

const phoneHref = `tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`;

type PathGroupProps = {
  bootcamp: (typeof bootcamps)[number];
  meta: (typeof bootcampHighlights)[number];
  items: typeof audiences;
  twoColumn?: boolean;
};

/** One "Find your path" card: the audience pages that lead to a bootcamp. */
function PathGroup({ bootcamp, meta, items, twoColumn = false }: PathGroupProps) {
  return (
    <div style={toneVar(meta.tone)} className="min-w-0 overflow-hidden rounded-2xl border bg-background shadow-sm">
      <div className="flex items-center gap-3 border-b bg-[var(--tone)]/[0.06] px-5 py-4">
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--tone)] text-white">
          <meta.icon className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold">
          Leads to <span className="text-[var(--tone)]">{bootcamp.name}</span>
          <span className="block text-xs font-normal text-muted-foreground">{meta.stage}</span>
        </h3>
        <span className="ml-auto rounded-full bg-[var(--tone)]/10 px-2 py-0.5 text-xs font-semibold text-[var(--tone)]">
          {items.length} {items.length === 1 ? "page" : "pages"}
        </span>
      </div>
      <ul className={`list-none p-2 ${twoColumn ? "grid sm:grid-cols-2 gap-x-2" : ""}`}>
        {items.map((a) => (
          <li key={a.slug} className="min-w-0">
            <Link href={`/courses/for/${a.slug}`} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--tone)]/[0.06]">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold transition-colors group-hover:text-[var(--tone)]">{a.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{a.tagline}</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--tone)]" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BootcampsPage() {
  // Matched by slug, not array position, so reordering either array can never
  // put one programme's audience or duration on another's card.
  const programmes = bootcamps.flatMap((bootcamp) => {
    const meta = bootcampHighlights.find((h) => h.slug === bootcamp.slug);
    return meta ? [{ bootcamp, meta }] : [];
  });

  const trackCount = bootcamps.find((b) => b.slug === "careercode")?.tracks?.length ?? 0;
  const programCount = bootcamps.find((b) => b.slug === "techready")?.programs?.length ?? 0;

  const stats: Stat[] = [
    { value: String(programmes.length), label: "Bootcamps, one per career stage", icon: Layers, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
    { value: String(trackCount), label: "CareerCode specialisation tracks", icon: GraduationCap, tone: "bg-[#7A4AA0]/10 text-[#7A4AA0]", bar: "bg-[#7A4AA0]" },
    { value: String(programCount), label: "TechReady job-ready programmes", icon: Briefcase, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
    { value: "Hybrid", label: "Kothrud campus + live online", icon: MonitorSmartphone, tone: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
  ];

  // "Find your path" grouped by the bootcamp each audience page points to,
  // so the 20-odd links read as three short lists instead of one wall.
  const pathGroups = programmes
    .map(({ bootcamp, meta }) => ({
      bootcamp,
      meta,
      items: audiences.filter((a) => a.programme.bootcampSlug === bootcamp.slug),
    }))
    .filter((g) => g.items.length > 0);
  // The group with the most pages gets the wide column; the rest stack.
  const widest = pathGroups.reduce<(typeof pathGroups)[number] | undefined>(
    (a, g) => (!a || g.items.length > a.items.length ? g : a),
    undefined,
  );
  const ungrouped = audiences.filter(
    (a) => !programmes.some(({ bootcamp }) => bootcamp.slug === a.programme.bootcampSlug),
  );

  return (
    <>
      <PageEvent
        event="bootcamps_listing_viewed"
        properties={{ location: "bootcamps_page" }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Bootcamps", url: "/bootcamps" },
        ]}
      />

      {/* ───────────────────────── Hero ───────────────────────── */}
      <PageHero
        overlapBelow
        badge="Career Launchpad · Kothrud, Pune"
        title="Intensive Bootcamp Programmes"
        subtitle="— one for every stage, from 12th to your first job"
        intro="Three programmes for three points in your career: a coding head start after 12th, semester-wise skills during your degree, and a full-time, placement-assisted intensive after graduation."
        lastUpdated={BOOTCAMP_LAST_REVIEWED}
        actions={
          <>
            <a href="#programmes" className={heroPrimaryButton}>
              Find your bootcamp
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <TrackedLink
              href="/contact"
              className={heroSecondaryButton}
              event="bootcamp_enquiry_clicked"
              properties={{ location: "bootcamps_hero" }}
            >
              Talk to a counsellor
            </TrackedLink>
          </>
        }
        aside={
          /* The career ladder: three stages stepping up to a first job.
             Decorative; every fact here is repeated in the cards below. */
          <div className="relative hidden lg:block w-full max-w-md ml-auto" aria-hidden="true">
            <span className="absolute -inset-6 rounded-[2rem] bg-secondary/15 blur-3xl" />
            <span className="absolute -right-4 -top-6 h-24 w-24 rounded-2xl border-2 border-dashed border-white/20" />
            <span className="absolute -bottom-10 -left-8 h-14 w-14 rounded-full bg-secondary/80" />
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 360" preserveAspectRatio="none" fill="none">
              <path d="M60 300 C 60 250, 140 250, 140 200 S 220 150, 220 100" stroke="currentColor" className="text-secondary-bright" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            </svg>
            <div className="relative flex flex-col-reverse gap-4 py-2">
              {programmes.map(({ bootcamp, meta }, i) => (
                <div
                  key={bootcamp.slug}
                  style={{ ...toneVar(meta.tone), marginLeft: `${i * 13}%` }}
                  className="flex w-[74%] items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.09] p-3 pr-4 shadow-xl backdrop-blur-sm"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--tone)] text-white shadow-md ring-2 ring-white/20">
                    <meta.icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/60">Stage {i + 1}</span>
                    <span className="block font-bold text-white">{bootcamp.name}</span>
                    <span className="block text-xs text-white/70">{meta.audience} · {meta.duration}</span>
                  </span>
                </div>
              ))}
              <div className="ml-auto flex items-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-bold text-secondary-foreground shadow-xl">
                <Flag className="h-4 w-4" />
                Your first IT job
              </div>
            </div>
          </div>
        }
      />

      <StatBand label="The bootcamps in numbers" stats={stats} />

      {/* Definitive Answer Paragraph — career-stage explainer in the first
          ~100 words of body. AI engines cite this for "Pune coding
          bootcamp / CodeLeap / CareerCode / TechReady" queries. P8-07. */}
      <div className="pt-6">
        <DefinitiveAnswer eyebrow="Coding Bootcamps at Archer Infotech" variant="feature">
          Archer Infotech runs three coding bootcamps in Pune for three career
          stages. CodeLeap is a pre-college foundation for students after HSC,
          MHT-CET or JEE: up to 120 hours of programming, AI and communication
          with one elective (C/C++ and DSA, Python and AI, or Web and
          Application Development), with no prior coding experience
          required. CareerCode is a semester-by-semester track for engineering
          students that runs alongside their college degree across six
          specialisation paths. TechReady is a 6–8 month full-time intensive
          for graduates, with placement assistance, ten specialised programs
          and direct referrals to 100+ corporate hiring partners. All three
          run in hybrid mode — Kothrud campus plus live online sessions.
        </DefinitiveAnswer>
      </div>

      {/* ─────────────── The three programmes, as one journey ─────────────── */}
      <section id="programmes" aria-labelledby="programmes-heading" className="py-16 md:py-20 scroll-mt-24">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="programmes-heading"
            eyebrow="Three stages, one path"
            title={<>Start where you are. <span className="text-primary">Finish job-ready.</span></>}
            intro="The programmes do not compete with each other: each one maps to a different point in a career, and many students take them in order."
            center
          />

          <ol className="relative grid gap-8 lg:grid-cols-3 list-none p-0">
            {/* Connector behind the stage numbers on desktop */}
            <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-7 hidden h-0.5 bg-gradient-to-r from-[#3F5C86] via-[#7A4AA0] to-[#12776E] opacity-40 lg:block" />
            {programmes.map(({ bootcamp, meta }, i) => (
              <li key={bootcamp.slug} style={toneVar(meta.tone)} className="relative flex flex-col">
                <span className="relative z-10 mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border-4 border-background bg-[var(--tone)] text-lg font-bold text-white shadow-lg">
                  {i + 1}
                </span>
                <article className="group relative flex flex-1 flex-col overflow-hidden rounded-3xl border bg-background shadow-sm transition-all duration-300 hover:border-[var(--tone)]/40 hover:shadow-xl motion-safe:hover:-translate-y-1">
                  <div className="relative overflow-hidden bg-[var(--tone)] p-6 text-white">
                    <HeroBackdrop glow={false} />
                    <span aria-hidden="true" className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                    <div className="relative">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{meta.stage}</span>
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                          <meta.icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold">{bootcamp.name}</h3>
                      <p className="mt-1 text-sm text-white/80">{bootcamp.tagline}</p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <dl className="mb-5 grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-[var(--tone)]/[0.07] p-3">
                        <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" /> For
                        </dt>
                        <dd className="mt-0.5 font-semibold text-foreground">{meta.audience}</dd>
                      </div>
                      <div className="rounded-xl bg-[var(--tone)]/[0.07] p-3">
                        <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Duration
                        </dt>
                        <dd className="mt-0.5 font-semibold text-foreground">{meta.duration}</dd>
                      </div>
                    </dl>
                    <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{bootcamp.subtitle}</p>
                    <ul className="mb-6 space-y-2.5 list-none p-0">
                      {meta.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5 text-sm">
                          <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tone)]" aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/bootcamps/${bootcamp.slug}`}
                      className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--tone)] px-4 font-semibold text-white shadow-md transition-opacity hover:opacity-90"
                    >
                      Explore {bootcamp.name}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Which one am I? The diagram is a summary; the table carries the
          same facts as text because a diagram's contents are invisible to
          crawlers and to AI engines. */}
      <section aria-labelledby="compare-heading" className="py-16 md:py-20 bg-muted/40 border-y">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="compare-heading"
            eyebrow="Side by side"
            title="Which bootcamp is for you?"
            intro="Find the row that describes where you are now: who it is for, when you take it, how long it runs and what you leave with."
            center
          />

          {/* Wide table scrolls inside its own container so the page body
              never scrolls horizontally on mobile. */}
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <caption className="sr-only">
                Archer Infotech bootcamps compared: CodeLeap, CareerCode and
                TechReady
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[19%] bg-muted/50 p-4 text-left align-bottom text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Compare
                  </th>
                  {programmes.map(({ bootcamp, meta }) => (
                    <th
                      key={bootcamp.slug}
                      scope="col"
                      style={toneVar(meta.tone)}
                      className="relative bg-[var(--tone)]/[0.06] p-4 pt-5 text-left"
                    >
                      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[var(--tone)]" />
                      <span className="flex items-center gap-2.5">
                        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--tone)] text-white">
                          <meta.icon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-base font-bold text-[var(--tone)]">{bootcamp.name}</span>
                          <span className="block text-xs font-medium text-muted-foreground">{meta.audience}</span>
                        </span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-t transition-colors hover:bg-muted/30">
                    <th scope="row" className="bg-muted/30 p-4 text-left font-semibold text-foreground">
                      {row.label}
                    </th>
                    <td className="p-4 leading-relaxed">{row.codeleap}</td>
                    <td className="p-4 leading-relaxed">{row.careercode}</td>
                    <td className="p-4 leading-relaxed">{row.techready}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <figure className="mt-10 overflow-hidden rounded-2xl border bg-background p-2 shadow-sm">
            <picture>
              <source
                srcSet="/images/courses/bootcamp-compare-v1.avif"
                type="image/avif"
              />
              <img
                src="/images/courses/bootcamp-compare-v1.webp"
                alt="Comparison of the three Archer Infotech bootcamps in Kothrud, Pune. CodeLeap is for students who have just finished 12th: two months over eight weeks, no coding background needed, covering Python, web development, AI and GitHub, taken before college starts, producing a deployed site and a GitHub profile. CareerCode is for students currently in engineering or BCA: taken semester by semester alongside the degree, with six specialisation tracks at one to two technologies a semester, leaving students internship-ready by final year. TechReady is for graduates targeting a job: six to eight months full time at six hours a day, across ten specialised programmes, placement-assisted, producing a portfolio, mock interviews and referrals."
                width={1500}
                height={512}
                loading="lazy"
                decoding="async"
                className="w-full rounded-xl"
              />
            </picture>
            <figcaption className="px-3 pb-2 pt-3 text-center text-xs text-muted-foreground">
              The three bootcamps at a glance.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Find your path — audience-intent landing pages (P4-17). Gives
          these pages a crawlable internal-link entry point and helps
          visitors self-select by their situation. Grouped by the bootcamp
          each page recommends. */}
      <section aria-labelledby="path-heading" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="path-heading"
            eyebrow="Find your path"
            title="Start from your situation"
            intro="Not sure which programme fits? Pick the line that describes you. Each page explains the right track for that stage."
            center
          />
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <div className="grid min-w-0 gap-6">
              {pathGroups.filter((g) => g !== widest).map((g) => (
                <PathGroup key={g.bootcamp.slug} {...g} />
              ))}
            </div>
            {widest && (
              <div className="min-w-0 lg:col-span-2">
                <PathGroup {...widest} twoColumn />
              </div>
            )}
          </div>
          {ungrouped.length > 0 && (
            <ul className="mt-6 flex flex-wrap justify-center gap-2 list-none p-0">
              {ungrouped.map((a) => (
                <li key={a.slug}>
                  <Link href={`/courses/for/${a.slug}`} className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm font-medium hover:border-primary hover:text-primary">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    {a.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* FAQ block + FAQPage JSON-LD — career-stage matching, comparison
          and "is this for me" answers. P8-08. */}
      <div className="bg-muted/40 border-y">
        <FaqSection
          heading="Bootcamp FAQs"
          intro="Picking the right bootcamp for your stage, prerequisites, online vs offline format, and how the three programs fit together as a career path."
          items={bootcampsFaqs}
        />
      </div>

      {/* Keys match the tracks the bootcamps actually advertise — CodeLeap
          lists "Web Dev, Python, AI/Data Science". Do not add Java here
          unless a bootcamp track actually teaches it. */}
      <div className="pt-10">
        <SourceCitations
          heading="Curriculum references"
          intro="Official documentation for the technologies our bootcamp tracks cover."
          items={sourcesForTopics(["python", "javascript", "data-science"])}
        />
      </div>

      {/* ───────────────────────── CTA ───────────────────────── */}
      <section className="relative overflow-hidden gradient-hero py-16 md:py-20 text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 text-center">
          <p className="mb-3 text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary-bright">
            Free counselling
          </p>
          <h2 className="mb-4 text-3xl md:text-4xl font-bold tracking-tight">
            Ready to start your journey?
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-white/80">
            Talk to us for a free counselling session. We will help you choose
            the right bootcamp for your current stage and career goals.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <TrackedLink
              href="/contact"
              className={heroPrimaryButton}
              event="bootcamp_enquiry_clicked"
              properties={{
                location: "bootcamps_listing_cta",
              }}
            >
              Enquire now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
            <TrackedAnchor
              href={phoneHref}
              className={heroSecondaryButton}
              event="contact_method_clicked"
              properties={{
                method: "phone",
                location: "bootcamps_listing_cta",
              }}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {siteConfig.contact.phone}
            </TrackedAnchor>
          </div>
        </div>
      </section>
    </>
  );
}
