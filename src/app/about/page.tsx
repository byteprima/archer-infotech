import type { ReactNode } from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle,
  Award,
  Target,
  Eye,
  Star,
  Building2,
  GraduationCap,
  BookMarked,
  Clock,
  Users,
  Layers,
  Briefcase,
  Code,
  Monitor,
  Quote,
  ArrowRight,
  Phone,
  MapPin,
} from "lucide-react";
import { siteConfig } from "@/data/site-config";
import { getDisplayRating } from "@/lib/reviews/rating";
import { getTeamMembers, getTrainer } from "@/data/team";
import { getHiringPartners } from "@/data/companies";
import { LinkedinIcon } from "@/components/common/social-icons";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { buildPageMetadata } from "@/lib/seo";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import { aboutFaqs } from "@/data/faqs";
import { PersonJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { LastUpdated } from "@/components/seo/last-updated";
import { ABOUT_LAST_REVIEWED } from "@/lib/seo/content-dates";

export const metadata: Metadata = buildPageMetadata({
  title: "About Archer Infotech — Pune IT Institute Since 2009",
  description:
    "Learn about Archer Infotech, Pune's trusted IT training institute since 2009. Our mission, vision, and team of expert trainers behind 10,000+ students trained and 5,000+ placed.",
  path: "/about",
  lastModified: ABOUT_LAST_REVIEWED,
});

/** "10000+" → "10,000+". Leaves non-numeric strings ("90%", "17+") as they are. */
function formatStat(value: string): string {
  return value.replace(/^\d{4,}/, (n) => Number(n).toLocaleString("en-IN"));
}

/** One icon per siteConfig.highlights entry, in the same order. */
const HIGHLIGHT_ICONS = [Clock, Users, Layers, Briefcase, GraduationCap, Code, Monitor, Building2];

/** Initials for a hiring-partner tile ("Tech Mahindra" → "TM"). */
function initials(name: string): string {
  return name
    .replace(/[^A-Za-z0-9 &-]/g, "")
    .split(/[\s-]+/)
    .filter((w) => w && w !== "&")
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** Shared section heading: eyebrow + h2 + optional intro. */
function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  center = false,
}: {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={center ? "text-center max-w-3xl mx-auto mb-12" : "max-w-3xl mb-10"}>
      <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
        {eyebrow}
      </p>
      <h2 id={id} className="text-3xl md:text-4xl font-bold tracking-tight mb-4 text-balance">
        {title}
      </h2>
      {intro ? (
        <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{intro}</p>
      ) : null}
    </div>
  );
}

export default async function AboutPage() {
  const teamMembers = getTeamMembers();
  const rating = await getDisplayRating();
  const hiringPartners = getHiringPartners();
  const founder = getTrainer("yogesh-patil");
  const firstName = founder?.name.split(" ")[0] ?? "";
  const phoneHref = `tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`;

  const headlineStats = [
    { value: siteConfig.stats.studentsTrained, label: "Students trained" },
    { value: siteConfig.stats.studentsPlaced, label: "Students placed" },
    {
      value: siteConfig.stats.placementRate,
      label: "Placement rate",
      note: siteConfig.stats.placementRateBasis,
    },
    { value: siteConfig.stats.yearsExperience, label: "Years of training" },
  ];

  const milestones = [
    {
      year: "2009",
      title: "Archer Infotech founded in Kothrud, Pune",
      body: "First batch of 8 students near Kothrud Bus Stand; placed 8/8 at Pune IT companies within four months. The institute's small-batch, working-trainer, project-led model was set in this first cohort.",
    },
    {
      year: "2012",
      title: "Java Full Stack flagship programme launches",
      body: "Curriculum extended from core Java into the full Spring + database + front-end stack as Pune MNCs began hiring exclusively for full-stack profiles. Java Full Stack remains the institute's most-hired track.",
    },
    {
      year: "2016",
      title: "Python and Data Science tracks added",
      body: "Catalogue expanded into Python and the early Data Science / Machine Learning curriculum to match the post-2015 shift in Pune hiring demand from Java-only to Python + data roles.",
    },
    {
      year: "2019",
      title: "10th anniversary; AWS and DevOps tracks",
      body: "1,000+ alumni at Pune MNCs and product startups by the 10-year mark. Cloud + DevOps tracks added as Indian IT services moved off-prem and onto AWS / Azure.",
    },
    {
      year: "2021",
      title: "Online + hybrid delivery rolled out site-wide",
      body: "Every flagship course shifted to hybrid mode (Kothrud campus + live online over Zoom / Google Meet) with the same trainer, syllabus, projects and placement support — extending reach to learners outside Pune without diluting the small-batch model.",
    },
    {
      year: "2023",
      title: "Generative AI and LLM curriculum",
      body: "Generative AI, prompt engineering, and ChatGPT / LLM tracks added across the catalogue. AI fluency woven into every flagship course as a baseline skill rather than treated as an upsell.",
    },
    {
      year: "2024",
      title: "CodeLeap, CareerCode and TechReady bootcamps",
      body: "Three career-stage bootcamps launched — CodeLeap for 12th passouts, CareerCode for engineering students, TechReady for graduates — formalising the structured 5-year path from school to first job.",
    },
    {
      year: "2026",
      title: "10,000+ trained, 5,000+ placed, 100+ hiring partners",
      body: `17 years of operating history; 90% placement rate across cohorts who complete training; ${rating.ratingValue.toFixed(1)}-star Google rating across ${rating.ratingCount} verified reviews; active corporate-training engagements with Amdocs, Capgemini, MindTree, Tech Mahindra.`,
    },
  ];

  return (
    <>
      {/* Breadcrumb trail — SERP URL-path display + graph completeness.
          Audit 2026-06-21. */}
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "About", url: "/about" },
        ]}
      />

      {/* Person schema for the named founder — E-E-A-T signal that AI
          engines and Google's helpful-content system reward. P4-08. */}
      {founder && (
        <PersonJsonLd
          name={founder.name}
          jobTitle={founder.role}
          description={founder.bio}
          image={founder.image}
          knowsAbout={founder.expertise}
          linkedin={founder.linkedin}
          url={`/trainers/${founder.id}`}
        />
      )}

      {/* ───────────────────────── Hero ───────────────────────── */}
      <section className="relative overflow-hidden gradient-hero text-white">
        {/* Decorative glow + dot grid. Pure CSS, no image request. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 85% 15%, oklch(0.72 0.16 70 / 0.22), transparent 40%), radial-gradient(circle at 10% 90%, oklch(0.58 0.12 180 / 0.18), transparent 45%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(white 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative container mx-auto px-4 pt-14 pb-24 md:pt-20 md:pb-32">
          <div className="grid lg:grid-cols-[1.35fr_1fr] gap-12 items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white/90 mb-6">
                <MapPin className="h-3.5 w-3.5 text-secondary-bright" aria-hidden="true" />
                Kothrud, Pune · Training since {siteConfig.foundingYear}
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] mb-6 text-balance">
                About Archer Infotech{" "}
                <span className="block mt-3 text-2xl md:text-3xl lg:text-[2.1rem] font-semibold leading-snug text-white/75">
                  — Pune&apos;s Trusted IT Training Institute Since 2009
                </span>
              </h1>
              <p className="text-lg text-white/80 max-w-2xl leading-relaxed">
                Archer Infotech is a leading IT and Language training centre providing
                full-suite of training and placement services for freshers seeking a
                new career and professionals looking for career advancement.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <TrackedLink
                  href="/courses"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-secondary px-6 py-3 font-semibold text-secondary-foreground shadow-lg shadow-black/20 hover:bg-secondary/90 transition-colors"
                  event="cta_clicked"
                  properties={{ cta: "explore_courses", location: "about_hero" }}
                >
                  Explore courses
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TrackedLink>
                <TrackedLink
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white hover:text-primary transition-colors"
                  event="cta_clicked"
                  properties={{ cta: "contact_us", location: "about_hero" }}
                >
                  Talk to a counsellor
                </TrackedLink>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
                <Link
                  href="/testimonials"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <span className="flex" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} className="h-4 w-4 fill-secondary-bright text-secondary-bright" />
                    ))}
                  </span>
                  <span>
                    <strong className="text-white">{rating.ratingValue.toFixed(1)}</strong> on Google
                    · {rating.ratingCount} reviews
                  </span>
                </Link>
                <span className="hidden sm:inline h-4 w-px bg-white/25" aria-hidden="true" />
                <LastUpdated iso={ABOUT_LAST_REVIEWED} className="text-xs md:text-sm text-white/60 [&_time]:text-white/90" />
              </div>
            </div>

            {/* Founder card */}
            {founder && (
              <div className="relative hidden lg:block">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-secondary/40 via-transparent to-accent/30 blur-2xl"
                />
                <figure className="relative rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm shadow-2xl">
                  {founder.image && (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white/10">
                      <Image
                        src={founder.image}
                        alt={`${founder.name}, ${founder.role} of Archer Infotech, Pune`}
                        fill
                        sizes="(min-width: 1024px) 420px, 90vw"
                        className="object-cover object-top"
                      />
                    </div>
                  )}
                  <blockquote className="mt-5 flex gap-3">
                    <Quote className="h-6 w-6 shrink-0 text-secondary-bright" aria-hidden="true" />
                    <p className="text-lg font-semibold leading-snug">
                      We don&apos;t just teach technology. We build careers.
                    </p>
                  </blockquote>
                  <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                    <div>
                      <div className="font-semibold">{founder.name}</div>
                      <div className="text-sm text-white/70">
                        {founder.role} · {founder.experience} in IT
                      </div>
                    </div>
                    {founder.linkedin && (
                      <TrackedAnchor
                        href={founder.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white hover:text-primary transition-colors"
                        title={`${founder.name} on LinkedIn`}
                        event="founder_linkedin_clicked"
                        properties={{ location: "about_hero" }}
                      >
                        <LinkedinIcon className="h-4 w-4" />
                      </TrackedAnchor>
                    )}
                  </figcaption>
                </figure>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─────────────── Headline numbers, overlapping the hero ─────────────── */}
      <section aria-label="Archer Infotech in numbers" className="relative z-10 -mt-14 md:-mt-16">
        <div className="container mx-auto px-4">
          <dl className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-2xl border bg-background shadow-xl divide-y lg:divide-y-0 lg:divide-x">
            {headlineStats.map((stat, i) => (
              <div
                key={stat.label}
                className={`p-5 md:p-7 text-center ${i % 2 === 1 ? "border-l lg:border-l-0" : ""} ${i < 2 ? "border-b lg:border-b-0" : ""}`}
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <div className="text-3xl md:text-4xl font-bold tracking-tight text-primary">
                    {formatStat(stat.value)}
                  </div>
                  <div className="mt-1 text-sm font-medium text-foreground/80" aria-hidden="true">
                    {stat.label}
                  </div>
                  {stat.note ? (
                    <p className="mt-2 text-[11px] leading-snug text-muted-foreground max-w-[15rem] mx-auto">
                      Measured {stat.note}.
                    </p>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Definitive Answer Paragraph — citation-friendly factual opening
          rendered before any marketing copy. AI engines lift this verbatim
          when answering "About Archer Infotech / who is Archer Infotech".
          P8-07. */}
      <div className="pt-6">
        <DefinitiveAnswer eyebrow="About Archer Infotech">
          Archer Infotech is an IT training institute in Kothrud, Pune,
          founded in 2009 and led by Yogesh Patil, a senior Java and Spring
          Boot trainer with 15+ years of MNC experience at Persistent Systems
          and Wipro. Over 17+ years it has trained 10,000+ students and placed
          5,000+ at companies like TCS, Infosys, Wipro, Tech Mahindra and
          Persistent Systems, holding a 90% placement rate and a{" "}
          {rating.ratingValue.toFixed(1)}-star Google rating across{" "}
          {rating.ratingCount} reviews. The institute teaches Java,
          Python, Full Stack, Data
          Science, AI/ML, AWS, DevOps and Cloud across weekday, weekend and
          online batches, with placement assistance bundled into every
          flagship program.
        </DefinitiveAnswer>
      </div>

      {/* ─────────────── Who we are + why us ─────────────── */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-[1fr_1.15fr] gap-12 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-28">
              <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
                Who we are
              </p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
                Welcome to <span className="text-primary">Archer Infotech</span>
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Archer Infotech is mastered and administrated by highly skilled
                  industry experts with more than 15 years of IT experience. Our
                  institute has trained thousands of students who are now working
                  at top IT companies across India and abroad.
                </p>
                <p>
                  We have a team of highly skilled professional trainers delivering
                  proficient IT training in an affable environment, focusing on the
                  individual&apos;s needs to enable them to excel in the challenging
                  professional environment.
                </p>
                <p>
                  Our team never leaves any page unturned in the book of career and
                  success. We are committed to providing industry-relevant training
                  with placement assistance.
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
                Why Archer Infotech?
              </h2>
              <p className="text-muted-foreground mb-6">
                We are committed to providing the best IT training experience with
                focus on practical learning and career success.
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4">
                {siteConfig.highlights.map((highlight, index) => {
                  const Icon = HIGHLIGHT_ICONS[index % HIGHLIGHT_ICONS.length]!;
                  return (
                    <li
                      key={highlight}
                      className="group flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-xl border bg-background p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-snug">{highlight}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── Vision & Mission ─────────────── */}
      <section className="py-16 md:py-20 bg-muted/40 border-y">
        <div className="container mx-auto px-4">
          <SectionHeading eyebrow="What drives us" title="Our vision and mission" center />
          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Vision */}
            <article className="relative overflow-hidden rounded-3xl gradient-hero p-7 md:p-10 text-white shadow-xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-secondary/25 blur-3xl"
              />
              <div className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                    <Eye className="h-6 w-6 text-secondary-bright" aria-hidden="true" />
                  </span>
                  <h3 className="text-2xl font-bold">Our Vision</h3>
                </div>
                <div className="space-y-4 text-white/80 leading-relaxed">
                  <p>
                    Founded by <strong className="text-white">Yogesh Patil</strong> with over 15 years of hands-on IT industry experience, Archer Infotech was built on a single, unwavering belief — that every student in Pune deserves access to training that actually gets them hired.
                  </p>
                  <p>
                    Our vision is to be <strong className="text-white">Pune&apos;s most recognised IT training institute in Kothrud</strong> — a centre of excellence where freshers, graduates, and working professionals come to master in-demand technologies like Java, Python, Full Stack Development, AWS Cloud, DevOps, Data Science, and Generative AI — and leave with a job offer in hand.
                  </p>
                  <p className="border-l-4 border-secondary-bright pl-4 text-xl font-semibold text-white">
                    We don&apos;t just teach technology. We build careers.
                  </p>
                  <p>
                    With <strong className="text-white">5,000+ students placed</strong> at top IT companies including TCS, Infosys, Wipro, Tech Mahindra, and Persistent Systems, and <strong className="text-white">1,000+ batches</strong> successfully completed from our institute near Kothrud Bus Stand, Pune — our vision is backed by a 17-year track record that speaks louder than any promise.
                  </p>
                  <p>
                    As the IT industry evolves rapidly — from Cloud and DevOps to ChatGPT, LLMs, and Generative AI — our vision is to stay permanently ahead of that curve, so our students are always the most job-ready candidates walking into any interview room in Pune, Mumbai, or anywhere in India.
                  </p>
                </div>
              </div>
            </article>

            {/* Mission */}
            <article className="flex flex-col rounded-3xl border bg-background p-7 md:p-10 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/10">
                  <Target className="h-6 w-6 text-secondary" aria-hidden="true" />
                </span>
                <h3 className="text-2xl font-bold">Our Mission</h3>
              </div>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Our mission is to make <strong className="text-foreground">high-quality IT education accessible</strong> to every student in Pune — whether you are a fresher starting your career or an experienced professional looking to upskill.
                </p>
                <p className="font-medium text-foreground">
                  At our institute in Kothrud, Pune, we are committed to:
                </p>
                <ul className="space-y-3">
                  {[
                    <>Delivering industry-aligned IT courses taught by <strong className="text-foreground">certified trainers with 10+ years</strong> of real-world experience</>,
                    <>Providing <strong className="text-foreground">placement assistance</strong> with 100+ corporate partners including TCS, Infosys, Wipro, Tech Mahindra, and Persistent Systems</>,
                    <>Training students through <strong className="text-foreground">hands-on projects, live assignments, and mock interviews</strong> that prepare them for the competitive IT job market</>,
                    <>Continuously updating our curriculum to reflect the <strong className="text-foreground">latest technologies</strong> — from AWS and Kubernetes to ChatGPT, LLMs, and Prompt Engineering</>,
                    <>Creating <strong className="text-foreground">globally competitive IT professionals</strong> who are job-ready from day one</>,
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-auto pt-6">
                <span className="block rounded-2xl bg-muted/60 p-5 italic text-foreground/80 leading-relaxed">
                  &ldquo;To reach every corner of the country and help students realise their full potential — creating world-class IT professionals, one batch at a time.&rdquo;
                </span>
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Founding Story — full narrative with founder context. Heavy
          E-E-A-T surface; pairs with the Person JSON-LD emitted at the
          top so search engines can match the bio to the entity. P4-08. */}
      <section aria-labelledby="founding-story-heading" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-[300px_1fr] gap-10 lg:gap-16 max-w-6xl mx-auto">
            {founder && (
              <aside className="lg:sticky lg:top-28 self-start order-2 lg:order-1">
                <div className="rounded-3xl border bg-background p-6 shadow-sm">
                  {founder.image && (
                    <div className="relative mx-auto h-28 w-28 overflow-hidden rounded-full ring-4 ring-primary/10">
                      <Image
                        src={founder.image}
                        alt={`${founder.name}, founder of Archer Infotech`}
                        fill
                        sizes="112px"
                        className="object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="mt-4 text-center">
                    <div className="text-lg font-bold">{founder.name}</div>
                    <div className="text-sm font-medium text-secondary">{founder.role}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {founder.experience} industry experience
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                    {founder.expertise.slice(0, 4).map((skill) => (
                      <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 grid gap-2">
                    <Link
                      href={`/trainers/${founder.id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      Read {founder.name}&apos;s full profile
                    </Link>
                    {founder.linkedin && (
                      <TrackedAnchor
                        href={founder.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-primary hover:bg-muted transition-colors"
                        event="founder_linkedin_clicked"
                        properties={{ location: "about_founding_story" }}
                      >
                        <LinkedinIcon className="h-4 w-4" />
                        Connect with {firstName} on LinkedIn
                      </TrackedAnchor>
                    )}
                  </div>
                </div>
              </aside>
            )}

            <div className="order-1 lg:order-2">
              <SectionHeading
                id="founding-story-heading"
                eyebrow="The Founding Story"
                title="Why Archer Infotech exists"
              />
              <div className="space-y-6 text-muted-foreground leading-relaxed text-base md:text-lg">
                <p>
                  Archer Infotech was founded in <strong className="text-foreground">2009 in Kothrud, Pune</strong>{" "}
                  by <strong className="text-foreground">Yogesh Patil</strong>, a senior Java and
                  Spring Boot trainer who had spent 15+ years inside MNCs like Persistent Systems and Wipro
                  shipping production code, mentoring junior developers, and watching freshers walk into
                  their first interview with the wrong skills. He kept seeing the same gap: engineering
                  graduates in Pune knew the theory but couldn&apos;t debug a real bug, write production-grade
                  Java, deploy a working app, or talk through their thought process in a 45-minute interview
                  round. The classroom training that existed at the time — at SevenMentor, TechnoGeeks, the
                  NIIT-style chains — was lecture-heavy, batch-sized for revenue not learning, and disconnected
                  from what TCS, Infosys, Wipro and Persistent were actually hiring for that quarter.
                </p>

                <figure className="rounded-2xl border-l-4 border-secondary bg-secondary/5 px-6 py-5">
                  <blockquote className="text-xl md:text-2xl font-semibold leading-snug text-foreground">
                    Small batches, working trainers, real production projects, and direct referrals.
                  </blockquote>
                  <figcaption className="mt-2 text-sm text-muted-foreground">
                    The model the first batch of eight students was taught on, in 2009.
                  </figcaption>
                </figure>

                <p>
                  Archer Infotech was built to close that gap. The first batch — eight students — ran out of
                  a small classroom near Kothrud Bus Stand. The pitch was simple: small batches, working
                  trainers (not retired academics), real production projects, and direct referrals into the
                  MNC hiring partners Yogesh and the early team had built relationships with over a decade
                  in industry. The first cohort placed eight out of eight at Pune IT companies within four
                  months. That ratio, broadly, is what Archer Infotech still delivers in 2026 — a 90%
                  placement rate (institute internal records) across cohorts who complete training and clear
                  at least one mock-interview round.
                </p>
                <p>
                  Seventeen years later, the model is the same — small classes, working trainers, real
                  projects, direct referrals — but the catalogue and the campus have grown. The same
                  Kothrud centre near Bus Stand now runs {siteConfig.stats.courses} tech courses spanning Java, Python, Full Stack,
                  Cloud, DevOps, Data Science, AI/ML and Generative AI; three career-stage bootcamps
                  (CodeLeap for 12th passouts, CareerCode for engineering students, TechReady for graduates);
                  and corporate training engagements with Amdocs, Capgemini, MindTree and Tech Mahindra.
                  The numbers behind the work — 10,000+ trained, 5,000+ placed, 1,000+ batches completed,
                  100+ hiring partners, a {rating.ratingValue.toFixed(1)}-star Google rating
                  across {rating.ratingCount} verified reviews — are the
                  output of one editorial choice repeated batch after batch: hire trainers who still ship
                  production code, and refuse to scale faster than the trainer team can sustain.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones Timeline — visual proof of operating history. Each
          row anchors a verifiable institute claim. P4-08. Alternates
          left/right around a centre line on desktop; single rail on mobile. */}
      <section aria-labelledby="milestones-heading" className="py-16 md:py-24 bg-muted/40 border-y">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="milestones-heading"
            eyebrow="Seventeen Years On"
            title="Archer Infotech milestones"
            intro="The institute's operating history, told through the numbers that matter most to learners and hiring partners."
            center
          />

          <ol className="relative mx-auto max-w-5xl list-none p-0">
            <span
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-[15px] md:left-1/2 w-0.5 -translate-x-1/2 bg-gradient-to-b from-primary/40 via-secondary/40 to-primary/40"
            />
            {milestones.map((m, i) => {
              const right = i % 2 === 1;
              const last = i === milestones.length - 1;
              return (
                <li
                  key={m.year}
                  className={`relative pl-12 pb-8 md:w-1/2 md:pl-0 ${right ? "md:ml-auto md:pl-12" : "md:pr-12"} ${i > 0 ? "md:-mt-24" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-5 left-[15px] -translate-x-1/2 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-muted ${last ? "bg-secondary" : "bg-primary"} ${right ? "md:left-0" : "md:left-auto md:right-0 md:translate-x-1/2"}`}
                  />
                  <div
                    className={`rounded-2xl border bg-background p-5 md:p-6 shadow-sm transition-shadow hover:shadow-md ${last ? "border-secondary/40 ring-1 ring-secondary/20" : ""}`}
                  >
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${last ? "bg-secondary text-secondary-foreground" : "bg-primary/10 text-primary"}`}
                    >
                      {m.year}
                    </span>
                    <h3 className="mt-3 text-base md:text-lg font-semibold text-foreground leading-snug">
                      {m.title}
                    </h3>
                    <p className="mt-2 text-sm md:text-[15px] text-muted-foreground leading-relaxed">
                      {m.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ─────────────── Team ─────────────── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Our faculty"
            title={
              <>
                Meet Our <span className="text-primary">Expert Trainers</span>
              </>
            }
            intro="Our team of industry professionals brings real-world experience from top IT companies like TCS, Wipro, Capgemini, and more. Learn from trainers who have been where you want to go."
            center
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamMembers.map((member) => (
              <article
                key={member.id}
                className="group relative flex flex-col rounded-3xl border bg-background p-6 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"
              >
                <div className="flex items-center gap-4">
                  {member.image ? (
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl ring-4 ring-primary/5">
                      <Image
                        src={member.image}
                        alt={`${member.name}, ${member.role} at Archer Infotech, Pune`}
                        fill
                        sizes="80px"
                        className="object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
                      <span className="text-2xl font-bold text-primary">
                        {member.name.split(" ").map((n) => n[0]).join("")}
                      </span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold leading-tight">{member.name}</h3>
                      {member.linkedin && (
                        <TrackedAnchor
                          href={member.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative z-10 text-muted-foreground hover:text-[#0077B5] transition-colors"
                          title={`${member.name} on LinkedIn`}
                          event="team_linkedin_clicked"
                          properties={{ member_name: member.name, location: "about_page" }}
                        >
                          <LinkedinIcon className="h-4 w-4" />
                        </TrackedAnchor>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-secondary leading-snug">{member.role}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {member.experience} Experience
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed line-clamp-3">
                  {member.bio}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {member.expertise.slice(0, 4).map((skill) => (
                    <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                      {skill}
                    </span>
                  ))}
                </div>
                <TrackedLink
                  href={`/trainers/${member.id}`}
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary after:absolute after:inset-0 after:content-[''] group-hover:text-secondary transition-colors"
                  event="trainer_card_clicked"
                  properties={{ trainer_id: member.id, location: "about_page" }}
                >
                  View full profile
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </TrackedLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Hiring Partners — named list with stats. Substantiates the
          "100+ corporate hiring partners" claim by showing 20 of them.
          Internal-link target for course pages and the DAP on
          /placements. P4-08. */}
      <section aria-labelledby="hiring-partners-heading" className="py-16 md:py-24 bg-muted/40 border-y">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="hiring-partners-heading"
            eyebrow="Hiring Partners"
            title="Trusted by 100+ companies across Pune and India"
            intro={
              <>
                Archer Infotech alumni have been placed across the full
                spectrum of Indian IT — from Tier-1 services majors and
                global captives, to product engineering firms and Pune-based
                startups. Listed below are 20 of the 100+ active hiring
                partners (drive history, last 12 months); the full list is
                maintained internally and updated each quarter by the
                placement team. Hiring drives run continuously through the
                year for learners who have completed flagship programmes
                and cleared the institute&apos;s mock-interview round.
              </>
            }
            center
          />

          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 max-w-6xl mx-auto">
            {hiringPartners.map((company) => (
              <li
                key={company.id}
                className="flex items-center gap-3 rounded-xl border bg-background px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary"
                >
                  {initials(company.name)}
                </span>
                <span className="text-sm font-semibold leading-tight text-foreground">{company.name}</span>
              </li>
            ))}
          </ul>

          <p className="text-center text-sm text-muted-foreground mt-8">
            …and 80+ more partners across services, product, BFSI and
            startups. See{" "}
            <Link href="/placements" className="text-primary hover:underline font-medium">
              the full placements record
            </Link>{" "}
            for hiring history, salary bands and student stories.
          </p>
        </div>
      </section>

      {/* Industry Recognition & Trust Signals — verifiable claims only,
          framed as trust surface rather than self-awarded recognition.
          E-E-A-T signal that Google's helpful-content system rewards.
          P4-08. */}
      <section aria-labelledby="recognition-heading" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHeading
              id="recognition-heading"
              eyebrow="Recognition & Trust"
              title="Why students and enterprises choose Archer Infotech"
              intro="The institute's standing in Pune comes from verifiable outcomes — review scores from real students, repeat enterprise clients, and a 17-year operating history rather than self-awarded recognition. Every claim below is grounded in first-party data the placement team and admissions counsellors maintain."
            />

            <div className="grid md:grid-cols-2 gap-5">
              {/* Rating card gets the visual weight: it's the one number a
                  reader can check independently. */}
              <article className="rounded-2xl border bg-background p-6 md:row-span-2 flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/10 shrink-0">
                    <Star className="h-5 w-5 text-secondary fill-secondary" aria-hidden="true" />
                  </span>
                  <h3 className="font-bold text-lg">
                    {rating.ratingValue.toFixed(1)}-star Google rating
                  </h3>
                </div>
                <div className="my-4 flex items-end gap-3">
                  <span className="text-6xl font-bold tracking-tight text-foreground">
                    {rating.ratingValue.toFixed(1)}
                  </span>
                  <span className="mb-2">
                    <span className="flex" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="h-5 w-5 fill-secondary text-secondary" />
                      ))}
                    </span>
                    <span className="text-sm text-muted-foreground">{rating.ratingCount} Google reviews</span>
                  </span>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Across {rating.ratingCount} verified Google reviews
                  (verified {rating.verifiedOn})
                  from former students. The rating reflects placement
                  outcomes and trainer depth — the two things students
                  and parents consistently call out in review text.
                </p>
                <Link
                  href="/testimonials"
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary transition-colors"
                >
                  Read student reviews
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>

              {[
                {
                  icon: Building2,
                  tone: "primary",
                  title: "Active enterprise clients",
                  body: (
                    <>
                      Archer Infotech runs on-site corporate training
                      engagements with Amdocs, Capgemini, MindTree and Tech
                      Mahindra (as of May 2026). What the trainer team
                      teaches in classroom batches is informed by what these
                      MNCs actively hire for that quarter.
                    </>
                  ),
                },
                {
                  icon: Award,
                  tone: "primary",
                  title: "17 years of placement history",
                  body: (
                    <>
                      5,000+ students placed at MNCs and product startups
                      since 2009 (institute placement-team records, updated
                      annually). The 90% placement rate across batches who
                      complete training and clear at least one mock-interview
                      round has stayed consistent across cohorts.
                    </>
                  ),
                },
              ].map((c) => (
                <article key={c.title} className="rounded-2xl border bg-background p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                      <c.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    </span>
                    <h3 className="font-bold text-lg">{c.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{c.body}</p>
                </article>
              ))}

              <article className="rounded-2xl border bg-background p-6 md:col-span-2">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/10 shrink-0">
                    <GraduationCap className="h-5 w-5 text-secondary" aria-hidden="true" />
                  </span>
                  <h3 className="font-bold text-lg">Industry-active faculty</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Six-person core trainer team with 54+ years of combined
                  MNC engineering experience — every member still active
                  in production roles or live corporate-training
                  engagements. LinkedIn URLs and current client
                  engagements are listed publicly on each{" "}
                  <Link href="/trainers" className="text-primary hover:underline">
                    trainer profile
                  </Link>
                  .
                </p>
              </article>
            </div>

            <div className="mt-5 rounded-2xl border border-primary/15 bg-primary/[0.04] p-6 md:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                  <BookMarked className="h-5 w-5 text-primary" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-lg mb-2">
                    Editorial discipline that holds the standard
                  </h3>
                  <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                    Every trainer attends a quarterly internal upskilling
                    review. Every six months, each trainer ships a
                    side-project, a published article, or a certification
                    refresh — added to their public profile so prospective
                    learners can verify the work before enrolling. The
                    institute deliberately rotates guest sessions: every
                    batch gets a primary instructor plus at least one
                    subject-specialist deep-dive from a peer trainer. The
                    refusal to scale faster than the trainer team can
                    sustain is what keeps the placement rate stable across
                    17 years of cohorts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ block + FAQPage JSON-LD — citable answers to entity-level
          questions about Archer Infotech (founding, leadership, scale,
          differentiation, corporate offering). P8-08. */}
      <div className="border-t">
        <FaqSection
          heading="About Archer Infotech — FAQs"
          intro="The founding story, leadership, training history and what makes Archer Infotech different from other Pune IT institutes."
          items={aboutFaqs}
        />
      </div>

      {/* P5-17 — newsletter banner. */}
      <section className="py-8 bg-background border-t">
        <div className="container mx-auto px-4 max-w-3xl">
          <NewsletterSignupForm
            placement="about"
            variant="banner"
            headline="Pune IT careers — monthly briefing"
            subhead="Hiring updates, salary movements, and an employer spotlight every month. Free."
          />
        </div>
      </section>

      {/* ─────────────── Closing CTA ─────────────── */}
      <section className="relative overflow-hidden py-16 md:py-20 gradient-hero text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(white 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="relative container mx-auto px-4">
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 items-center max-w-5xl mx-auto">
            <div className="text-center lg:text-left">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
                Ready to Start Your IT Career?
              </h2>
              <p className="text-white/80 max-w-2xl mx-auto lg:mx-0">
                Join Archer Infotech and transform your career with our industry-relevant
                training programs and placement assistance.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <TrackedLink
                href="/contact"
                className="inline-flex items-center justify-center gap-2 bg-secondary text-secondary-foreground px-6 py-3.5 rounded-lg font-semibold shadow-lg shadow-black/20 hover:bg-secondary/90 transition-colors"
                event="cta_clicked"
                properties={{ cta: "contact_us", location: "about_page_bottom" }}
              >
                Contact Us
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
              <div className="grid grid-cols-2 gap-3">
                <TrackedLink
                  href="/courses"
                  className="inline-flex items-center justify-center border border-white/40 text-white px-4 py-3 rounded-lg font-medium hover:bg-white hover:text-primary transition-colors"
                  event="cta_clicked"
                  properties={{ cta: "explore_courses", location: "about_page_bottom" }}
                >
                  Explore Courses
                </TrackedLink>
                <TrackedAnchor
                  href={phoneHref}
                  className="inline-flex items-center justify-center gap-2 border border-white/40 text-white px-4 py-3 rounded-lg font-medium hover:bg-white hover:text-primary transition-colors"
                  event="cta_clicked"
                  properties={{ cta: "call", location: "about_page_bottom" }}
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call us
                </TrackedAnchor>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
