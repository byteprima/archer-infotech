import Link from "next/link";
import nextDynamic from "next/dynamic";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Minus,
  Phone,
  Rocket,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import { ReportDownloadForm } from "@/components/reports/report-download-form";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { type Bootcamp } from "@/data/bootcamps";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import { siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { LastUpdated } from "@/components/seo/last-updated";
import { BOOTCAMP_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { FaqSection } from "@/components/seo/faq-section";
import { CareerCodeFoundationalTrack } from "@/components/bootcamps/careercode-foundational-track";

/* C1 perf: heavy interactive sub-trees (TrackTabs / FoundationCurriculum
 * Accordion / ProgramTabs) live in their own client chunk and lazy-hydrate
 * after first paint. SSR stays on (default) so HTML is still in the
 * initial document for SEO + AI crawlers. */
const TrackTabs = nextDynamic(
  () =>
    import("./bootcamp-interactive-sections").then((m) => ({
      default: m.TrackTabs,
    })),
);
const FoundationCurriculum = nextDynamic(
  () =>
    import("./bootcamp-interactive-sections").then((m) => ({
      default: m.FoundationCurriculum,
    })),
);
const ProgramTabs = nextDynamic(
  () =>
    import("./bootcamp-interactive-sections").then((m) => ({
      default: m.ProgramTabs,
    })),
);

const pillButtonBaseClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border text-sm font-semibold whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const secondaryPillButtonClass = cn(
  pillButtonBaseClass,
  "h-11 border-transparent bg-secondary px-6 text-secondary-foreground hover:bg-secondary/80"
);

const outlinePillButtonClass = cn(
  pillButtonBaseClass,
  "h-11 border-border bg-background px-5 text-foreground hover:bg-muted"
);

const primaryPillButtonClass = cn(
  pillButtonBaseClass,
  "h-11 border-transparent bg-primary px-5 text-primary-foreground hover:bg-primary/90"
);

const bootcampThemes: Record<
  Bootcamp["id"],
  {
    eyebrow: string;
    stage: string;
    summary: string;
    statAccent: string;
    statBorder: string;
    panelTone: string;
  }
> = {
  codeleap: {
    eyebrow: "2-Month Coding Bootcamp for 12th Pass",
    stage: "Best for students before college begins",
    summary:
      "An 8-week sequential foundation in Python, Web Dev, AI tools, GitHub, and career skills — taught at our Kothrud, Pune campus and online.",
    statAccent: "text-accent",
    statBorder: "border-accent/20",
    panelTone: "from-accent/10 via-background to-background",
  },
  careercode: {
    eyebrow: "Semester-by-Semester Career Track",
    stage: "Best for engineering, BCA, and BSc CS students",
    summary:
      "Add practical skills, internships, and placement readiness alongside your degree, not after it.",
    statAccent: "text-secondary",
    statBorder: "border-secondary/25",
    panelTone: "from-secondary/10 via-background to-background",
  },
  techready: {
    eyebrow: "Full-Time Placement Program",
    stage: "Best for final-year students and graduates",
    summary:
      "Train like a working professional with intensive delivery, capstones, and placement support.",
    statAccent: "text-secondary",
    statBorder: "border-primary/20",
    panelTone: "from-primary/10 via-background to-background",
  },
};

function getDetail(bootcamp: Bootcamp, label: string) {
  return bootcamp.details.find((detail) => detail.label === label)?.value;
}

function getPathwaySummary(bootcamp: Bootcamp) {
  if (bootcamp.tracks?.length) {
    if (bootcamp.id === "codeleap") {
      const moduleCount = bootcamp.tracks[0]?.modules.length ?? 5;
      return {
        title: "Your 8-week sequential foundation path",
        body: "Five modules taught back-to-back across 2 months. Every module builds directly on the previous one — Python first, then web, then AI, then GitHub, then career skills. By week 8 you have a deployed website, a public GitHub portfolio, and a polished resume.",
        countLabel: `${moduleCount} sequential modules`,
        contentLabel: "Curriculum",
      };
    }

    return {
      title: "Choose your long-term specialisation",
      body: "Each track maps to a real job path, so students can progress semester by semester with clearer direction and portfolio depth.",
      countLabel: `${bootcamp.tracks.length} guided tracks`,
      contentLabel: "Tracks",
    };
  }

  return {
    title: "Choose the program that matches your target role",
    body:
      "Every TechReady program combines stack-specific training with projects, interview prep, communication work, and placement support.",
    countLabel: `${bootcamp.programs?.length ?? 0} intensive programs`,
    contentLabel: "Programs",
  };
}

function getFeaturedStats(bootcamp: Bootcamp) {
  const structure = getPathwaySummary(bootcamp);

  return [
    { label: "Duration", value: getDetail(bootcamp, "Duration") ?? "Flexible" },
    { label: structure.contentLabel, value: structure.countLabel },
    { label: "Mode", value: getDetail(bootcamp, "Mode") ?? "Online + Offline" },
    {
      label:
        bootcamp.id === "techready"
          ? "Placement"
          : bootcamp.id === "careercode"
            ? "Pace"
            : "Eligibility",
      value:
        getDetail(
          bootcamp,
          bootcamp.id === "techready"
            ? "Placement Assistance"
            : bootcamp.id === "careercode"
              ? "Pace"
              : "Eligibility"
        ) ?? "Counselling available",
    },
  ];
}

function getAnchorSections(bootcamp: Bootcamp) {
  const structure = getPathwaySummary(bootcamp);

  const sections: { href: string; label: string }[] = [
    { href: "#overview", label: "Overview" },
    { href: "#why-join", label: "Why Join" },
    ...(bootcamp.id === "careercode"
      ? [{ href: "#foundational-track", label: "Foundational Track" }]
      : []),
    { href: "#curriculum", label: structure.contentLabel },
  ];

  if (bootcamp.projects && bootcamp.projects.length > 0) {
    sections.push({ href: "#projects", label: "Projects" });
  }
  if (bootcamp.comparison) {
    sections.push({ href: "#comparison", label: "How We Compare" });
  }
  if (bootcamp.toolsAndTech) {
    sections.push({ href: "#tools", label: "Tools" });
  }
  if (bootcamp.careerOutcomes) {
    sections.push({ href: "#outcomes", label: "Outcomes" });
  }

  // Fees and placement are the two sections visitors jump straight to on a
  // programme this size, so they earn nav slots. The remaining new sections
  // (not-for-you, versus, prerequisites) are read in flow rather than jumped
  // to, and adding all six would overflow the bar on mobile.
  if (bootcamp.fees) {
    sections.push({ href: "#fees", label: "Fees" });
  }
  if (bootcamp.placementSupport) {
    sections.push({ href: "#placement", label: "Placement" });
  }

  sections.push({ href: "#included", label: "What You Get" });
  if (bootcamp.relatedCourses && bootcamp.relatedCourses.length > 0) {
    sections.push({ href: "#related", label: "Related Courses" });
  }
  sections.push({ href: "#faqs", label: "FAQs" });

  return sections;
}

function getAddressLines() {
  const { address } = siteConfig.contact;

  return [
    address.line1,
    address.line2,
    `${address.city}, ${address.state} ${address.pincode}`,
  ];
}


function FeesSection({ bootcamp }: { bootcamp: Bootcamp }) {
  const fees = bootcamp.fees;
  if (!fees) return null;
  return (
    <section id="fees" className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Fees
          </p>
          <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
            What it costs
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            {fees.note}
          </p>
          {fees.range && (
            <p className="mt-6 rounded-lg border border-border bg-muted/40 px-5 py-4 text-lg font-semibold">
              {fees.range}
            </p>
          )}
          {fees.paymentOptions && fees.paymentOptions.length > 0 && (
            <ul className="mt-6 space-y-3">
              {fees.paymentOptions.map((opt) => (
                <li key={opt} className="flex gap-3 text-base leading-7">
                  <CheckCircle className="mt-1.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{opt}</span>
                </li>
              ))}
            </ul>
          )}
          {fees.sourceCitation && (
            <p className="mt-6 text-sm text-muted-foreground">
              Source:{" "}
              <Link
                href={fees.sourceCitation.url}
                className="underline underline-offset-4 hover:text-foreground"
              >
                {fees.sourceCitation.label}
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function PlacementSupportSection({ bootcamp }: { bootcamp: Bootcamp }) {
  const ps = bootcamp.placementSupport;
  if (!ps) return null;
  return (
    <section id="placement" className="bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Placement support
          </p>
          <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
            How placement support actually works
          </h2>
          {ps.paragraphs.map((para) => (
            <p key={para} className="mt-4 text-base leading-7 text-muted-foreground">
              {para}
            </p>
          ))}
        </div>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h3 className="text-lg font-semibold">The process</h3>
            <ol className="mt-4 space-y-3">
              {ps.process.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm leading-relaxed">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="text-lg font-semibold">Partner companies</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {ps.partnerCompanies.map((c) => (
                <li
                  key={c}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function VersusAlternativeSection({ bootcamp }: { bootcamp: Bootcamp }) {
  const va = bootcamp.versusAlternative;
  if (!va) return null;
  return (
    <section id="versus" className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold text-balance md:text-4xl">
            {va.heading}
          </h2>
          {va.paragraphs.map((para) => (
            <p key={para} className="mt-4 text-base leading-7 text-muted-foreground">
              {para}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function PrerequisitesSection({ bootcamp }: { bootcamp: Bootcamp }) {
  const pre = bootcamp.prerequisitesAndStart;
  if (!pre) return null;
  return (
    <section id="prerequisites" className="bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Before you start
          </p>
          <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
            Prerequisites and how to begin
          </h2>
          {pre.paragraphs.map((para) => (
            <p key={para} className="mt-4 text-base leading-7 text-muted-foreground">
              {para}
            </p>
          ))}
          <h3 className="mt-8 text-lg font-semibold">Suggested first steps</h3>
          <ol className="mt-4 space-y-3">
            {pre.suggestedSteps.map((step, i) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <span className="text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function ComparisonSection({ bootcamp }: { bootcamp: Bootcamp }) {
  if (!bootcamp.comparison) {
    return null;
  }

  const { headline, intro, usLabel, othersLabel, rows, closing } =
    bootcamp.comparison;

  return (
    <section id="comparison" className="bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            How We Compare
          </p>
          <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
            {headline ?? `What makes ${bootcamp.name} different`}
          </h2>
          {intro && (
            <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
              {intro}
            </p>
          )}
        </div>

        <Card className="overflow-hidden rounded-[2rem] border-0 bg-background shadow-md ring-1 ring-foreground/10">
          <CardContent className="px-0 py-0">
            <div className="grid grid-cols-2 border-b">
              <div className="bg-primary px-6 py-4 text-primary-foreground md:px-8 md:py-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]">
                  <CheckCircle className="h-4 w-4" />
                  {usLabel ?? `At ${bootcamp.name}`}
                </p>
              </div>
              <div className="bg-muted px-6 py-4 text-muted-foreground md:px-8 md:py-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]">
                  <Minus className="h-4 w-4" />
                  {othersLabel ?? "Most other classes"}
                </p>
              </div>
            </div>
            <div className="divide-y">
              {rows.map((row) => (
                <div
                  key={row.us}
                  className="grid grid-cols-2 gap-4 px-6 py-5 md:px-8"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <p className="text-sm leading-6 text-foreground">{row.us}</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Minus className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/60" />
                    <p className="text-sm leading-6 text-muted-foreground">
                      {row.others}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        {closing && (
          <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-muted-foreground">
            {closing}
          </p>
        )}
      </div>
    </section>
  );
}

function ToolsAndTechSection({ bootcamp }: { bootcamp: Bootcamp }) {
  if (!bootcamp.toolsAndTech) {
    return null;
  }

  const { intro, groups } = bootcamp.toolsAndTech;

  return (
    <section id="tools" className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Tools & Technologies
          </p>
          <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
            What you will use, hands-on
          </h2>
          {intro && (
            <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
              {intro}
            </p>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group, index) => (
            <div
              key={group.label}
              className="rounded-[2rem] border border-border bg-background p-6 shadow-sm"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                  {index === 2 ? (
                    <Sparkles className="h-4 w-4" />
                  ) : (
                    <Wrench className="h-4 w-4" />
                  )}
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {group.label}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <Badge
                    key={item}
                    variant="outline"
                    className="rounded-full px-3 py-1"
                  >
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CareerOutcomesSection({ bootcamp }: { bootcamp: Bootcamp }) {
  if (!bootcamp.careerOutcomes) {
    return null;
  }

  const {
    intro,
    immediateBenefits,
    longTermPaths,
    localContext,
    salaryBands,
    hiringCompanies,
  } = bootcamp.careerOutcomes;

  return (
    <section id="outcomes" className="bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Career Outcomes
          </p>
          <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
            What you can do after {bootcamp.name}
          </h2>
          {intro && (
            <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
              {intro}
            </p>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="rounded-[2rem] border-0 bg-background shadow-md ring-1 ring-foreground/10">
            <CardContent className="px-6 py-7 md:px-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">
                  Immediate benefits during college
                </h3>
              </div>
              <ul className="space-y-3">
                {immediateBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm leading-7 text-muted-foreground"
                  >
                    <CheckCircle className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="rounded-[2rem] border-0 bg-background shadow-md ring-1 ring-foreground/10">
            <CardContent className="px-6 py-7 md:px-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-2xl bg-secondary/15 p-3 text-secondary">
                  <Briefcase className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">
                  Long-term career paths supported
                </h3>
              </div>
              <p className="mb-4 text-sm leading-6 text-muted-foreground">
                The foundation you build directly maps to these growing roles in
                Pune and across India:
              </p>
              <div className="flex flex-wrap gap-2">
                {longTermPaths.map((path) => (
                  <Badge
                    key={path}
                    variant="outline"
                    className="rounded-full px-3 py-1"
                  >
                    {path}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cited salary bands. A band without a source is a marketing
            number, so the citation renders beside it rather than being an
            optional extra. */}
        {salaryBands && salaryBands.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-[2rem] border border-border bg-background shadow-sm">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <caption className="sr-only">
                Indicative Pune salary bands for roles this programme targets
              </caption>
              <thead>
                <tr className="border-b bg-muted/40">
                  <th scope="col" className="p-4 text-left font-semibold">Role</th>
                  <th scope="col" className="p-4 text-left font-semibold">Indicative band</th>
                  <th scope="col" className="p-4 text-left font-semibold">Source</th>
                </tr>
              </thead>
              <tbody>
                {salaryBands.map((band) => (
                  <tr key={band.role} className="border-b last:border-0">
                    <th scope="row" className="p-4 text-left font-medium">
                      {band.role}
                    </th>
                    <td className="p-4 text-muted-foreground">{band.band}</td>
                    <td className="p-4">
                      <a
                        href={band.source.url}
                        target="_blank"
                        rel="nofollow noopener"
                        className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      >
                        {band.source.label}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {hiringCompanies && hiringCompanies.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold">
              Companies hiring for these skills in Pune
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {hiringCompanies.map((company) => (
                <li
                  key={company}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground"
                >
                  {company}
                </li>
              ))}
            </ul>
          </div>
        )}

        {localContext && (
          <div className="mt-8 rounded-[2rem] border border-border bg-background p-6 shadow-sm md:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Local Context
                </p>
                <h3 className="mt-2 text-2xl font-semibold">
                  {localContext.headline}
                </h3>
                <p className="mt-3 text-base leading-8 text-muted-foreground">
                  {localContext.body}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface NextBatch {
  startDate: Date | string;
  mode: string | null;
}

export function BootcampDetailPage({
  bootcamp,
  slug,
  nextBatch,
}: {
  bootcamp: Bootcamp;
  slug: string;
  nextBatch?: NextBatch | null;
}) {
  const theme = bootcampThemes[bootcamp.id];
  const featuredStats = getFeaturedStats(bootcamp);
  const pathway = getPathwaySummary(bootcamp);
  const anchorSections = getAnchorSections(bootcamp);
  const addressLines = getAddressLines();
  const phoneHref = `tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`;
  const emailHref = `mailto:${siteConfig.contact.email}`;

  return (
    <>
      {/*
        Semantic structure: bootcamp page is one self-contained article.
        Layout already wraps {children} in <main>, so we wrap visible content
        in <article> and use <header> for the hero. Pillar 3 P3-09.
      */}
      <article aria-labelledby="bootcamp-title">
      <header className="relative overflow-hidden gradient-hero pb-14 pt-10 text-white md:pb-20 md:pt-14">
        <div className="absolute inset-0">
          <div className="absolute left-[-8rem] top-10 h-64 w-64 rounded-full bg-secondary/20 blur-3xl" />
          <div className="absolute right-[-4rem] top-0 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
          <div className="absolute bottom-[-8rem] left-1/3 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        </div>

        <div className="container relative mx-auto px-4">
          <Link
            href="/bootcamps"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
          >
            <ArrowRight className="h-4 w-4 rotate-180" />
            Back to all bootcamps
          </Link>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_380px] lg:items-start">
            <div>
              <Breadcrumbs
                variant="light"
                items={[
                  { name: "Bootcamps", href: "/bootcamps" },
                  { name: bootcamp.name },
                ]}
              />
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <Badge className="rounded-full border-0 bg-white/15 px-3 py-1 text-white backdrop-blur">
                  <Rocket className="mr-1 h-3.5 w-3.5" />
                  {theme.eyebrow}
                </Badge>
                <span className="text-sm font-medium text-white/70">{theme.stage}</span>
              </div>

              <div className="max-w-4xl">
                <h1
                  id="bootcamp-title"
                  className="text-4xl font-bold tracking-tight text-balance md:text-5xl lg:text-6xl"
                >
                  {bootcamp.name}
                </h1>
                {nextBatch && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-secondary/40 bg-secondary/15 px-4 py-1.5 text-sm text-white">
                    <Calendar className="h-4 w-4 text-secondary" />
                    <span>
                      Next batch starts:{" "}
                      <strong className="font-semibold">
                        {new Date(nextBatch.startDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </strong>
                      {nextBatch.mode &&
                        ` (${nextBatch.mode === "online" ? "Online" : "Classroom"})`}
                    </span>
                  </div>
                )}
                <div className="mt-4 max-w-2xl rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                    Program Promise
                  </p>
                  <p className="mt-1 text-base font-medium leading-6 text-white/70 md:text-lg">
                    {bootcamp.tagline}
                  </p>
                </div>
              </div>

              <p className="mt-5 max-w-3xl text-base leading-7 text-white/80 md:text-lg md:leading-8">
                {bootcamp.subtitle}
              </p>

              <p className="mt-5 max-w-3xl text-base leading-7 text-white/70 md:text-lg">
                {bootcamp.hook}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
                <TrackedLink
                  href="/contact"
                  className={cn(
                    secondaryPillButtonClass,
                    "px-6"
                  )}
                  event="bootcamp_enquiry_clicked"
                  properties={{
                    bootcamp_slug: slug,
                    bootcamp_name: bootcamp.name,
                    location: "bootcamp_hero_primary_cta",
                  }}
                >
                  Book Free Counselling
                  <ArrowRight className="h-4 w-4" />
                </TrackedLink>
                <TrackedAnchor
                  href={phoneHref}
                  className={cn(
                    pillButtonBaseClass,
                    "h-11 border-white/20 bg-white/10 px-6 text-white hover:bg-white/15 hover:text-white"
                  )}
                  event="contact_method_clicked"
                  properties={{
                    method: "phone",
                    location: "bootcamp_hero_secondary_cta",
                    bootcamp_slug: slug,
                  }}
                >
                  <Phone className="h-4 w-4" />
                  Call Admissions
                </TrackedAnchor>
              </div>

              {/* Visible "Curriculum last reviewed" stamp paired with
                  dateModified in CourseJsonLd. P3-18. */}
              <LastUpdated
                iso={BOOTCAMP_LAST_REVIEWED}
                label="Curriculum last reviewed"
                className="mt-6 text-xs md:text-sm text-white/70"
              />

              <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {featuredStats.map((stat) => (
                  <div
                    key={stat.label}
                    className={cn(
                      "rounded-3xl border bg-white/10 p-5 backdrop-blur",
                      theme.statBorder
                    )}
                  >
                    <p className="text-sm uppercase tracking-[0.18em] text-white/60">
                      {stat.label}
                    </p>
                    <p className={cn("mt-3 text-base font-semibold text-white", theme.statAccent)}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <aside className="lg:sticky lg:top-24">
              <div className="rounded-[2rem] border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/60">
                  Admissions Support
                </p>
                <h2 className="mt-3 text-2xl font-semibold">
                  Talk to Archer before you decide
                </h2>
                <p className="mt-3 text-sm leading-6 text-white/75">
                  We will help you choose the right track, understand batch timing, and map this program to your current stage.
                </p>

                <div className="mt-6 space-y-3 rounded-3xl border border-white/10 bg-white/10 p-5">
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <div>
                      <p className="font-medium">Quick response on batches</p>
                      <p className="text-sm text-white/70">
                        Ask about schedules, fees, or the best entry point.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <div>
                      <p className="font-medium">Mentor-led counselling</p>
                      <p className="text-sm text-white/70">
                        Get guidance based on your year, confidence level, and goals.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <div>
                      <p className="font-medium">Career-path clarity</p>
                      <p className="text-sm text-white/70">
                        Understand where this bootcamp fits in your long-term journey.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <TrackedAnchor
                    href={phoneHref}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white/90 transition-colors hover:bg-white/15"
                    event="contact_method_clicked"
                    properties={{
                      method: "phone",
                      location: "bootcamp_sidebar_contact",
                      bootcamp_slug: slug,
                    }}
                  >
                    <Phone className="h-4 w-4 text-secondary" />
                    {siteConfig.contact.phone}
                  </TrackedAnchor>
                  <TrackedAnchor
                    href={emailHref}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white/90 transition-colors hover:bg-white/15"
                    event="contact_method_clicked"
                    properties={{
                      method: "email",
                      location: "bootcamp_sidebar_contact",
                      bootcamp_slug: slug,
                    }}
                  >
                    <Mail className="h-4 w-4 text-secondary" />
                    {siteConfig.contact.email}
                  </TrackedAnchor>
                  <TrackedAnchor
                    href={siteConfig.googleMaps.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white/90 transition-colors hover:bg-white/15"
                    event="contact_method_clicked"
                    properties={{
                      method: "maps",
                      location: "bootcamp_sidebar_contact",
                      bootcamp_slug: slug,
                    }}
                  >
                    <MapPin className="h-4 w-4 text-secondary" />
                    Kothrud, Pune
                  </TrackedAnchor>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </header>

      <section className="border-b bg-background/80">
        <div className="container mx-auto flex gap-3 overflow-x-auto px-4 py-4">
          {anchorSections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
            >
              {section.label}
            </Link>
          ))}
        </div>
      </section>

      <section id="overview" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Program Overview
                  </p>
                  <h2 className="text-2xl font-semibold">Why this path works</h2>
                </div>
              </div>
              <p className="text-base leading-8 text-muted-foreground">
                {bootcamp.description}
              </p>

              <div
                className={cn(
                  "mt-8 rounded-[1.75rem] border bg-gradient-to-br p-6",
                  theme.statBorder,
                  theme.panelTone
                )}
              >
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Archer view
                </p>
                <p className="mt-3 text-lg font-semibold text-foreground">
                  {theme.summary}
                </p>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {pathway.body}
                </p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-border bg-muted/30 p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-2xl bg-secondary/15 p-3 text-secondary">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Best Fit
                  </p>
                  <h2 className="text-2xl font-semibold">Who should join {bootcamp.name}</h2>
                </div>
              </div>

              <div className="space-y-4">
                {bootcamp.targetAudience.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-border bg-background/80 px-4 py-4"
                  >
                    <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <p className="text-sm leading-6 text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="why-join" className="bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="mb-10 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Why Students Choose It
            </p>
            <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
              Stronger reasons than a generic coding class
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
              {pathway.title}. {bootcamp.name} is designed to feel guided, practical, and career-aware from the first module onward.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {bootcamp.whyJoin.map((reason, index) => (
              <Card
                key={reason.title}
                className="h-full rounded-[2rem] border-0 bg-background shadow-md ring-1 ring-foreground/10"
              >
                <CardContent className="flex h-full flex-col px-6 py-7">
                  <div className="mb-5 flex items-center gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-sm font-semibold text-primary">
                      {index + 1}
                    </span>
                    <h3 className="text-lg font-semibold">{reason.title}</h3>
                  </div>
                  <p className="text-sm leading-7 text-muted-foreground">
                    {reason.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Honest filtering. The page already says who this is for; a reader
          deciding on a six-month commitment is equally served by knowing
          who it is not for, which is what the course pages do. */}
      {bootcamp.notForYou && bootcamp.notForYou.length > 0 && (
        <section id="not-for-you" className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Honest filtering
              </p>
              <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
                When this programme is the wrong choice
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                We would rather you join the right programme than the nearest
                one. If any of these describe you, talk to us before enrolling.
              </p>
              <ul className="mt-8 space-y-3">
                {bootcamp.notForYou.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-7">
                    <Minus className="mt-1.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* CareerCode's Foundational Track: six foundation courses for second,
          third and final-year students, ahead of the specialisation tracks. */}
      {bootcamp.id === "careercode" && <CareerCodeFoundationalTrack />}

      <section id="curriculum" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Curriculum Architecture
              </p>
              <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
                {pathway.title}
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
                {pathway.body}
              </p>
            </div>
            <div className="rounded-full border border-border bg-muted/40 px-5 py-3 text-sm font-semibold text-foreground">
              {pathway.countLabel}
            </div>
          </div>

          {/* Learning-path diagram. Plain <img> in a <picture> rather than
              next/image: these are static, already-optimised assets in
              /public, so the optimiser adds a round trip for no gain.
              Explicit width/height keep CLS at 0. */}
          {bootcamp.roadmapImage && (
            <figure className="mb-10">
              <picture>
                <source
                  srcSet={bootcamp.roadmapImage.src.replace(/\.webp$/, ".avif")}
                  type="image/avif"
                />
                <img
                  src={bootcamp.roadmapImage.src}
                  alt={bootcamp.roadmapImage.alt}
                  width={bootcamp.roadmapImage.width}
                  height={bootcamp.roadmapImage.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full rounded-xl border border-border"
                />
              </picture>
              {bootcamp.roadmapImage.caption && (
                <figcaption className="mt-3 text-sm text-muted-foreground">
                  {bootcamp.roadmapImage.caption}
                </figcaption>
              )}
            </figure>
          )}

          <div className="space-y-6">
            {bootcamp.tracks?.[0]?.modules.some(
              (mod) =>
                mod.intro || (mod.topics && mod.topics.length > 0) || mod.outcome
            ) ? (
              <FoundationCurriculum bootcamp={bootcamp} />
            ) : (
              <TrackTabs bootcamp={bootcamp} />
            )}
            <ProgramTabs bootcamp={bootcamp} />
          </div>

          {/* Gated syllabus PDF — same lead-capture flow the course pages
              use, so bootcamp enquiries land in the same admin queue. */}
          {bootcamp.syllabusDownload && (
            <div className="mt-10 rounded-xl border border-secondary/30 bg-secondary/[0.07] p-6 md:p-8 dark:bg-secondary/[0.12]">
              <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
                <div className="space-y-6">
                  <div className="space-y-2.5">
                    <h3 className="text-lg font-semibold md:text-xl">
                      Download the full syllabus as a PDF
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {bootcamp.syllabusDownload.blurb}
                    </p>
                  </div>
                  {/* `bare` — this container already supplies the card, so
                      the form must not draw a second one inside it. */}
                  <ReportDownloadForm
                    reportSlug={bootcamp.syllabusDownload.slug}
                    pdfUrl={bootcamp.syllabusDownload.pdfUrl}
                    reportTitle={bootcamp.syllabusDownload.title}
                    nounLabel="syllabus"
                    bare
                  />
                </div>

                {bootcamp.syllabusDownload.asideBlocks &&
                  bootcamp.syllabusDownload.asideBlocks.length > 0 && (
                    <div className="space-y-6">
                      {bootcamp.syllabusDownload.asideBlocks.map((block) => (
                        <div key={block.heading} className="space-y-3">
                          {/* h4, not h3 — the panel heading above is the h3
                              and the level must not be skipped. */}
                          <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                            {block.heading}
                          </h4>
                          <ul className="space-y-2">
                            {block.items.map((item) => (
                              <li
                                key={item}
                                className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
                              >
                                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Capstone / portfolio projects — the artefact a hiring panel
          actually asks to see. */}
      {bootcamp.projects && bootcamp.projects.length > 0 && (
        <section id="projects" className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="mb-10 max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                What you build
              </p>
              <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
                Projects you finish with
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {bootcamp.projects.map((proj) => (
                <Card key={proj.title} className="flex h-full flex-col">
                  <CardContent className="flex flex-1 flex-col gap-4 p-6">
                    <h3 className="text-lg font-semibold">{proj.title}</h3>
                    <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                      {proj.description}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {proj.technologies.map((t) => (
                        <li
                          key={t}
                          className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <ComparisonSection bootcamp={bootcamp} />
      <ToolsAndTechSection bootcamp={bootcamp} />
      <CareerOutcomesSection bootcamp={bootcamp} />
      <FeesSection bootcamp={bootcamp} />
      <PlacementSupportSection bootcamp={bootcamp} />
      <VersusAlternativeSection bootcamp={bootcamp} />
      <PrerequisitesSection bootcamp={bootcamp} />

      <section id="included" className="bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="mb-10 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {bootcamp.id === "codeleap"
                ? "What You Walk Away With"
                : "Included Beyond Core Training"}
            </p>
            <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
              {bootcamp.id === "codeleap"
                ? `Every ${bootcamp.name} student finishes with a complete starter toolkit`
                : `Every ${bootcamp.name} student gets more than just technical modules`}
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
              {bootcamp.id === "codeleap"
                ? "Not just a certificate — concrete, public, recruiter-visible deliverables that prove you can actually build, ship, and tell your story."
                : "These support layers reflect the real student journey: communication, projects, profile-building, and guidance around the next step."}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {bootcamp.commonModules.map((module) => (
              <div
                key={module.title}
                className="rounded-[2rem] border border-border bg-background p-6 shadow-sm"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">{module.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {module.description}
                </p>
              </div>
            ))}
          </div>
          {bootcamp.id === "techready" && (
            <p className="mt-8 rounded-2xl bg-muted p-5 text-sm leading-7 text-muted-foreground">
              TechReady includes communication, soft-skills and mock-interview modules. For placement aptitude, or more communication practice on its own, there are two separate standalone courses:{" "}
              <Link href="/courses/career-employability-skills/aptitude-and-reasoning-training-in-pune" className="font-semibold text-primary hover:underline">
                Quantitative Aptitude &amp; Logical Reasoning
              </Link>{" "}
              and{" "}
              <Link href="/courses/career-employability-skills/spoken-english-communication-skills-training-in-pune" className="font-semibold text-primary hover:underline">
                Spoken English &amp; Professional Communication Skills
              </Link>
              . Neither is required for TechReady.
            </p>
          )}
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
            <Card className="rounded-[2rem] border-0 shadow-md ring-1 ring-foreground/10">
              <CardContent className="px-0 py-0">
                <div className="border-b px-8 py-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    At A Glance
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">{bootcamp.name} details</h2>
                </div>
                <div className="divide-y">
                  {bootcamp.details.map((detail) => (
                    <div
                      key={detail.label}
                      className="grid gap-2 px-8 py-5 md:grid-cols-[220px_minmax(0,1fr)]"
                    >
                      <span className="text-sm font-semibold text-foreground">
                        {detail.label}
                      </span>
                      <span className="text-sm leading-6 text-muted-foreground">
                        {detail.value}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="rounded-[2rem] border-0 shadow-md ring-1 ring-foreground/10">
                <CardContent className="space-y-5 px-6 py-7">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Visit Or Contact
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">Talk to the team</h2>
                  </div>

                  <div className="space-y-4">
                    <TrackedAnchor
                      href={phoneHref}
                      className="flex items-start gap-3 rounded-2xl border border-border px-4 py-4 transition-colors hover:bg-muted/50"
                      event="contact_method_clicked"
                      properties={{
                        method: "phone",
                        location: "bootcamp_contact_panel",
                        bootcamp_slug: slug,
                      }}
                    >
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-medium">Phone</p>
                        <p className="text-sm text-muted-foreground">{siteConfig.contact.phone}</p>
                      </div>
                    </TrackedAnchor>

                    <TrackedAnchor
                      href={emailHref}
                      className="flex items-start gap-3 rounded-2xl border border-border px-4 py-4 transition-colors hover:bg-muted/50"
                      event="contact_method_clicked"
                      properties={{
                        method: "email",
                        location: "bootcamp_contact_panel",
                        bootcamp_slug: slug,
                      }}
                    >
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-sm text-muted-foreground">{siteConfig.contact.email}</p>
                      </div>
                    </TrackedAnchor>

                    <TrackedAnchor
                      href={siteConfig.googleMaps.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-start gap-3 rounded-2xl border border-border px-4 py-4 transition-colors hover:bg-muted/50"
                      event="contact_method_clicked"
                      properties={{
                        method: "maps",
                        location: "bootcamp_contact_panel",
                        bootcamp_slug: slug,
                      }}
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-medium">Location</p>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          {addressLines.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>
                      </div>
                    </TrackedAnchor>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] border-0 bg-primary text-primary-foreground shadow-lg">
                <CardContent className="px-6 py-7">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-foreground/70">
                    Final Nudge
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold">{bootcamp.closingCTA.headline}</h2>
                  <p className="mt-4 text-sm leading-7 text-primary-foreground/80">
                    {bootcamp.closingCTA.body}
                  </p>
                  <TrackedLink
                    href="/contact"
                    className={cn(
                      secondaryPillButtonClass,
                      "mt-6 px-6"
                    )}
                    event="bootcamp_enquiry_clicked"
                    properties={{
                      bootcamp_slug: slug,
                      bootcamp_name: bootcamp.name,
                      location: "bootcamp_final_cta",
                    }}
                  >
                    Enquire About {bootcamp.name}
                    <ArrowRight className="h-4 w-4" />
                  </TrackedLink>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Related Training Programmes — internal-link block to Archer
          Infotech course pages most relevant to this bootcamp. Builds the
          topic-cluster web Google rewards (P4-13). */}
      {bootcamp.relatedCourses && bootcamp.relatedCourses.length > 0 && (
        <section id="related" className="border-t bg-background py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="mb-10 max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Go Deeper
              </p>
              <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
                Related Training Programmes at Archer Infotech
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Bootcamp graduates frequently progress into one of these
                standalone Archer Infotech courses for deeper specialisation
                or to pair with the {bootcamp.name} curriculum during the
                program.
              </p>
            </div>

            <ul className="grid gap-4 list-none p-0 md:grid-cols-2 lg:grid-cols-3">
              {bootcamp.relatedCourses.map((course) => (
                <li key={course.href}>
                  <TrackedLink
                    href={course.href}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-md focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    event="related_course_clicked"
                    properties={{
                      bootcamp_slug: bootcamp.slug,
                      bootcamp_name: bootcamp.name,
                      course_href: course.href,
                      course_title: course.title,
                      location: "bootcamp_related_courses",
                    }}
                  >
                    <Badge
                      variant="outline"
                      className="self-start text-xs font-medium"
                    >
                      {course.category}
                    </Badge>
                    <h3 className="mt-3 text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                      {course.title}
                    </h3>
                    <p className="mt-2 flex-grow text-sm leading-6 text-muted-foreground">
                      {course.description}
                    </p>
                    <span className="mt-4 inline-flex items-center text-sm font-semibold text-primary">
                      Explore course
                      <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </TrackedLink>
                </li>
              ))}
            </ul>

            <div className="mt-10 text-center">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Browse all {siteConfig.stats.courses} courses
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section id="faqs" className="border-t bg-muted/20 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="mb-10 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              FAQs
            </p>
            <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">
              Questions students usually ask before enrolling
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <Card className="rounded-[2rem] border-0 bg-background shadow-md ring-1 ring-foreground/10">
              <CardContent className="px-6 py-4 md:px-8 md:py-6">
                {/* Native <details> via the shared FaqSection instead of a
                    Radix Accordion. Radix unmounts closed content, so the
                    server-rendered HTML contained exactly one question and
                    zero answers — while the page emitted FAQPage schema for
                    all of them. That is a schema/content mismatch and it made
                    every answer invisible to crawlers that do not run JS.
                    withSchema is off; the route already emits FAQJsonLd.
                    Audit 2026-08-08. */}
                <FaqSection
                  heading=""
                  items={bootcamp.faqs}
                  anchorId="bootcamp-faqs"
                  withSchema={false}
                />
              </CardContent>
            </Card>

            <div className="rounded-[2rem] border border-border bg-background p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Need A Human Answer?
              </p>
              <h3 className="mt-3 text-2xl font-semibold">Reach Archer directly</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                If you are comparing tracks, unsure about your starting level, or want help choosing between programs, we can guide you quickly.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <TrackedAnchor
                  href={phoneHref}
                  className={cn(
                    primaryPillButtonClass
                  )}
                  event="contact_method_clicked"
                  properties={{
                    method: "phone",
                    location: "bootcamp_faq_sidebar",
                    bootcamp_slug: slug,
                  }}
                >
                  <Phone className="h-4 w-4" />
                  Call Now
                </TrackedAnchor>
                <TrackedLink
                  href="/contact"
                  className={cn(
                    outlinePillButtonClass
                  )}
                  event="bootcamp_enquiry_clicked"
                  properties={{
                    bootcamp_slug: slug,
                    bootcamp_name: bootcamp.name,
                    location: "bootcamp_faq_sidebar",
                  }}
                >
                  Send Enquiry
                </TrackedLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* P5-17 — newsletter banner after FAQ block (before article close). */}
      <section className="border-t bg-background py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <NewsletterSignupForm
            placement={`bootcamp:${slug}`}
            variant="banner"
            headline={`${bootcamp.name} careers in Pune — monthly briefing`}
            subhead="Hiring updates, salary movements, and an employer spotlight every month. Free."
          />
        </div>
      </section>
      </article>
    </>
  );
}
