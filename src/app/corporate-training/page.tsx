import { Metadata } from "next";
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Clock,
  Cpu,
  Factory,
  Landmark,
  Laptop,
  Mail,
  MonitorPlay,
  Phone,
  Rocket,
  ShoppingBag,
  Star,
  Stethoscope,
  Target,
  Users,
} from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { PageEvent } from "@/components/analytics/page-event";
import { siteConfig } from "@/data/site-config";
import { buildPageMetadata } from "@/lib/seo";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import { corporateTrainingFaqs } from "@/data/faqs";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { LastUpdated } from "@/components/seo/last-updated";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopics } from "@/data/authoritative-sources";
import { getPublishedSeminars } from "@/lib/actions/seminars";
import { getApprovedSeminarReviews } from "@/lib/actions/seminar-reviews";
import { SessionsDelivered } from "@/components/seminars/sessions-delivered";

/** Sessions and approved reviews come from the database. */
export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: "Corporate IT Training in Pune",
  description:
    "Upskill your workforce with Archer Infotech corporate training in Pune. Customised IT training programmes for enterprises across cloud, full-stack, data and AI, delivered onsite or online, with a dated record of sessions delivered and attendee reviews.",
  path: "/corporate-training",
});

const ACTIVE_CLIENTS = ["Amdocs", "Capgemini", "MindTree", "Tech Mahindra"];

const trainingAreas = [
  { title: "Cloud Technologies", courses: ["AWS", "Azure", "Google Cloud", "Cloud Architecture"] },
  { title: "Programming", courses: ["Java", "Python", ".NET", "JavaScript/TypeScript"] },
  { title: "DevOps & Automation", courses: ["Docker", "Kubernetes", "Jenkins", "CI/CD", "Terraform"] },
  { title: "Data & AI", courses: ["Data Science", "Machine Learning", "Generative AI", "Data Engineering"] },
  { title: "Full Stack Development", courses: ["MERN Stack", "Java Full Stack", "Python Full Stack"] },
  { title: "Agile & Project Management", courses: ["Scrum", "Kanban", "Project Management", "Business Analysis"] },
];

const benefits = [
  { icon: Target, title: "Customised curriculum", description: "Built around your technology stack, team level and goals." },
  { icon: Calendar, title: "Flexible scheduling", description: "Weekday, weekend or intensive bootcamp formats." },
  { icon: Users, title: "Expert trainers", description: "Industry professionals with 10+ years of experience, hands-on." },
  { icon: Award, title: "Certification support", description: "Preparation for AWS, Azure and other industry certifications." },
  { icon: Laptop, title: "On-site or remote", description: "At your premises, live online, or a hybrid of both." },
  { icon: Clock, title: "Post-training support", description: "Resources and help after the last session ends." },
];

const PROCESS = [
  { title: "Requirement analysis", description: "We understand your business goals, technology stack and skill gaps." },
  { title: "Custom curriculum", description: "A tailored programme aligned with your objectives." },
  { title: "Training delivery", description: "Expert-led sessions with hands-on projects and assessments." },
  { title: "Evaluation & support", description: "Measure outcomes and support the team after training." },
];

const industries = [
  { name: "Tech companies", icon: Cpu },
  { name: "Banks & finance", icon: Landmark },
  { name: "Healthcare", icon: Stethoscope },
  { name: "Manufacturing", icon: Factory },
  { name: "Retail", icon: ShoppingBag },
  { name: "Startups", icon: Rocket },
];

function SectionHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: React.ReactNode }) {
  return (
    <div className="mb-10 max-w-3xl">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">{eyebrow}</p>
      <h2 className="mb-3 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
      {intro && <p className="text-muted-foreground md:text-lg">{intro}</p>}
    </div>
  );
}

export default async function CorporateTrainingPage() {
  const [sessions, reviews] = await Promise.all([getPublishedSeminars(), getApprovedSeminarReviews()]);
  const hosts = new Set(sessions.map((s) => s.hostOrganisation)).size;
  const totalAttendees = sessions.reduce((n, s) => n + (s.attendees ?? 0), 0);
  const allReviews = Object.values(reviews).flat();
  const avgRating = allReviews.length ? allReviews.reduce((n, r) => n + r.rating, 0) / allReviews.length : 0;

  const heroStats: [string, string][] = [
    ...(sessions.length > 0 ? ([[String(sessions.length), "sessions on record"]] as [string, string][]) : []),
    ...(hosts > 0 ? ([[String(hosts), "host organisations"]] as [string, string][]) : []),
    ...(totalAttendees > 0 ? ([[`${totalAttendees}+`, "people trained in sessions"]] as [string, string][]) : []),
    [siteConfig.stats.yearsExperience, "years of IT training"],
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Corporate Training", url: "/corporate-training" },
        ]}
      />
      <PageEvent event="corporate_training_viewed" />

      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden bg-[oklch(0.2_0.05_258)] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_left,black_30%,transparent_75%)]"
        />
        <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/60 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-secondary/25 blur-3xl" />

        <div className="container relative mx-auto grid gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-14">
          <div>
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85">
              <Building2 className="h-3.5 w-3.5 text-secondary" aria-hidden /> For L&amp;D teams and engineering managers
            </span>
            <h1 className="mb-5 text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl lg:text-[3.4rem]">
              Corporate IT training,{" "}
              <span className="bg-gradient-to-r from-secondary to-amber-300 bg-clip-text text-transparent">
                built around your stack
              </span>
            </h1>
            <p className="mb-6 max-w-xl text-lg text-white/75">
              Customised programmes in cloud, full stack, data and AI, DevOps and agile, delivered on-site in Pune,
              live online or hybrid. Every session we run is recorded below, with reviews from the people who attended.
            </p>
            <div className="mb-8 flex flex-wrap gap-3">
              <TrackedLink
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground shadow-lg shadow-secondary/30 transition hover:bg-secondary/90"
                event="corporate_cta_clicked"
                properties={{ cta: "request_proposal", location: "corporate_hero" }}
              >
                Request a proposal <ArrowRight className="h-4 w-4" aria-hidden />
              </TrackedLink>
              <TrackedAnchor
                href={`tel:${siteConfig.contact.phone}`}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10"
                event="contact_method_clicked"
                properties={{ method: "phone", location: "corporate_hero" }}
              >
                <Phone className="h-4 w-4" aria-hidden /> Talk to us
              </TrackedAnchor>
            </div>
            <dl className="grid max-w-xl grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
              {heroStats.map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-2xl font-bold">{value}</dd>
                  <dd className="text-xs text-white/60">{label}</dd>
                </div>
              ))}
            </dl>
            <LastUpdated iso={EVERGREEN_LAST_REVIEWED} className="mt-5 text-xs text-white/50" />
          </div>

          <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 shadow-2xl shadow-black/30 backdrop-blur-md">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">Active enterprise clients</p>
            <ul className="mb-6 grid grid-cols-2 gap-2.5">
              {ACTIVE_CLIENTS.map((client) => (
                <li
                  key={client}
                  className="flex h-14 items-center justify-center rounded-xl bg-white px-3 text-center font-bold tracking-tight text-slate-800"
                >
                  {client}
                </li>
              ))}
            </ul>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">How we deliver</p>
            <ul className="space-y-2.5 text-sm">
              {[
                { icon: Building2, text: "On-site at your office" },
                { icon: MonitorPlay, text: "Live online over Zoom / Google Meet" },
                { icon: Calendar, text: "2-day intensives to 12-week reskilling cohorts" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-white/85">
                  <Icon className="h-4 w-4 shrink-0 text-secondary" aria-hidden /> {text}
                </li>
              ))}
            </ul>
            {allReviews.length > 0 && (
              <a
                href="#sessions"
                className="mt-6 flex items-center gap-3 rounded-xl bg-white/10 p-3 text-sm transition hover:bg-white/15"
              >
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
                <span>
                  <strong>{avgRating.toFixed(1)}/5</strong> from {allReviews.length} attendee review
                  {allReviews.length === 1 ? "" : "s"}
                </span>
                <ArrowRight className="ml-auto h-4 w-4" aria-hidden />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ───────────── In-page navigation ───────────── */}
      <nav
        aria-label="On this page"
        className="sticky top-16 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75 md:top-[101px]"
      >
        <div className="container mx-auto flex gap-1 overflow-x-auto px-4 py-2 text-sm [scrollbar-width:none]">
          {[
            ["#why", "Why us"],
            ["#areas", "Training areas"],
            ["#process", "Process"],
            ["#sessions", "Sessions & reviews"],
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
          <TrackedLink
            href="/contact"
            className="ml-auto shrink-0 rounded-full bg-secondary px-4 py-1.5 font-semibold text-secondary-foreground hover:bg-secondary/90"
            event="corporate_cta_clicked"
            properties={{ cta: "request_proposal", location: "corporate_sticky_nav" }}
          >
            Request proposal
          </TrackedLink>
        </div>
      </nav>

      <DefinitiveAnswer eyebrow="Corporate IT Training by Archer Infotech">
        Archer Infotech delivers customised corporate IT training across Cloud (AWS, Azure, GCP), Programming (Java,
        Python, .NET, JavaScript / TypeScript), DevOps and Automation (Docker, Kubernetes, Jenkins, Terraform), Data and
        AI (Data Science, ML, Generative AI), Full Stack (MERN, Java, Python) and Agile / Project Management (Scrum,
        Kanban, PMP). Programs are built around the client&apos;s tech stack and team level after a
        requirement-analysis call — Archer Infotech does not deliver off-the-shelf decks. Active enterprise customers
        include Amdocs, Capgemini, MindTree and Tech Mahindra. Delivery is on-site at the client&apos;s office,
        virtually over Zoom / Google Meet, or hybrid. Engagements run from 2-day intensives to 12-week reskilling
        cohorts.
      </DefinitiveAnswer>

      {/* ───────────── Why us ───────────── */}
      <section id="why" className="scroll-mt-28 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <SectionHead
            eyebrow="Why choose us"
            title="Training that changes how the team works"
            intro="Result-oriented programmes with measurable outcomes, not slide decks."
          />
          <div className="grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => (
              <div key={b.title} className="group bg-card p-7 transition hover:bg-muted/40">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <b.icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mb-1.5 text-lg font-semibold">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Training areas ───────────── */}
      <section id="areas" className="scroll-mt-28 bg-muted/40 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <SectionHead
            eyebrow="Training areas"
            title="Six practice areas, one partner"
            intro="Pick a single topic or combine several into a reskilling track."
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {trainingAreas.map((area, i) => (
              <div key={area.title} className="rounded-2xl border bg-card p-6 transition hover:-translate-y-0.5 hover:shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{area.title}</h3>
                  <span className="text-3xl font-bold text-muted-foreground/20">0{i + 1}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {area.courses.map((course) => (
                    <span key={course} className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-muted-foreground">Industries we train:</span>
            {industries.map(({ name, icon: Icon }) => (
              <span key={name} className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm">
                <Icon className="h-4 w-4 text-primary" aria-hidden /> {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Process ───────────── */}
      <section id="process" className="scroll-mt-28 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <SectionHead eyebrow="Our process" title="From first call to measured outcome" />
          <ol className="relative grid gap-6 md:grid-cols-4">
            <span aria-hidden className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-primary via-secondary to-primary/20 md:block" />
            {PROCESS.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground shadow-lg ring-8 ring-background">
                  {i + 1}
                </span>
                <h3 className="mb-1.5 text-lg font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── Sessions delivered + reviews (was /seminars) ───────────── */}
      <section id="sessions" className="scroll-mt-28 border-t bg-muted/40 py-16 md:scroll-mt-40 md:py-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <SectionHead
              eyebrow="Sessions delivered"
              title="Where we have already trained"
              intro={
                <>
                  Corporate batches, college seminars and workshops, newest first, with the host, the month, the topic
                  and roughly how many attended. Reviews come from attendees and are checked before they appear.
                </>
              }
            />
            {allReviews.length > 0 && (
              <div className="mb-10 flex items-center gap-3 rounded-2xl border bg-card px-5 py-4 shadow-sm">
                <span className="text-4xl font-bold">{avgRating.toFixed(1)}</span>
                <div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        aria-hidden
                        className={`h-4 w-4 ${n <= Math.round(avgRating) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {allReviews.length} attendee review{allReviews.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            )}
          </div>
          <SessionsDelivered sessions={sessions} reviews={reviews} />
        </div>
      </section>

      <FaqSection
        heading="Corporate Training — FAQs"
        intro="What we cover, customisation, on-site vs online, engagement length, certification preparation, success measurement, and how to request a proposal."
        items={corporateTrainingFaqs}
      />

      <section className="border-t bg-background py-8">
        <div className="container mx-auto max-w-3xl px-4">
          <NewsletterSignupForm
            placement="corporate-training"
            variant="banner"
            headline="Pune IT hiring + skills demand — monthly briefing for L&D"
            subhead="Hiring volume, skills gap trends, employer spotlight, salary movements. Free, unsubscribe anytime."
          />
        </div>
      </section>

      {/* ───────────── Final CTA ───────────── */}
      <section className="px-4 pb-16">
        <div className="relative container mx-auto overflow-hidden rounded-3xl bg-[oklch(0.2_0.05_258)] px-6 py-14 text-center text-white md:py-20">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-secondary/30 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-primary/70 blur-3xl" />
          <div className="relative">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Ready to upskill your team?</h2>
            <p className="mx-auto mb-8 max-w-2xl text-white/75">
              Tell us the team, the stack and the outcome you want. We will send a customised proposal that fits your
              budget and timeline.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <TrackedLink
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-secondary px-6 font-semibold text-secondary-foreground transition hover:bg-secondary/90"
                event="corporate_cta_clicked"
                properties={{ cta: "get_free_proposal", location: "corporate_bottom" }}
              >
                Get a free proposal <ArrowRight className="h-4 w-4" aria-hidden />
              </TrackedLink>
              <TrackedAnchor
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10"
                event="contact_method_clicked"
                properties={{ method: "email", location: "corporate_bottom" }}
              >
                <Mail className="h-4 w-4" aria-hidden /> Email us
              </TrackedAnchor>
            </div>
          </div>
        </div>
      </section>

      <SourceCitations
        heading="Curriculum references"
        intro="Official documentation for the technologies referenced on this page."
        items={sourcesForTopics(["java-full-stack", "python", "aws", "data-science"])}
      />
    </>
  );
}
