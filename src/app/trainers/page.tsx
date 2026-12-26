import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Briefcase,
  Phone,
  Users,
  Building2,
  Layers,
  Hourglass,
  Code,
  Presentation,
  HeartHandshake,
  RefreshCw,
  Crown,
} from "lucide-react";
import { BreadcrumbJsonLd, CategoryCollectionJsonLd } from "@/components/seo/json-ld";
import { getTeamMembers } from "@/data/team";
import { buildPageMetadata } from "@/lib/seo";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { trainersFaqs } from "@/data/faqs";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopics } from "@/data/authoritative-sources";
import { LinkedinIcon } from "@/components/common/social-icons";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { PageHero, heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { SectionHeading } from "@/components/page/section-heading";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { StatBand, type Stat } from "@/components/page/stat-band";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Trainers — Industry Experts at Archer Infotech, Pune",
  description:
    "Meet the trainers behind Archer Infotech's Pune programmes. 10–15+ years of MNC experience across Java, Python, AI/ML, Cloud, .NET, Full Stack, and Generative AI.",
  path: "/trainers",
});

const CORPORATE_CLIENTS = ["Amdocs", "Capgemini", "MindTree", "Tech Mahindra"];

const stats: Stat[] = [
  { value: "54+", label: "Years combined MNC experience", icon: Hourglass, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
  { value: "6", label: "Core trainers, all active in industry", icon: Users, tone: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
  { value: "4", label: "MNCs with live corporate training", icon: Building2, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
  { value: "10", label: "Specialisations covered", icon: Layers, tone: "bg-primary/10 text-primary", bar: "bg-primary/70" },
];

const hiringCriteria = [
  {
    icon: Briefcase,
    title: "Still working in IT",
    body: "They are still actively working in the IT industry — not retired academics.",
  },
  {
    icon: Code,
    title: "Shipped production code",
    body: "They have shipped real production code at MNCs or product companies.",
  },
  {
    icon: Presentation,
    title: "Proven in a live demo",
    body: "They can teach — measured through a live demo session before any hiring decision.",
  },
  {
    icon: HeartHandshake,
    title: "Mentor beyond class",
    body: "They commit to mentoring outside class hours, on placement prep and project review.",
  },
];

const trackRecord = [
  { label: "Combined MNC engineering experience", value: "54+ years" },
  { label: "Trainers currently active in industry roles", value: "6 of 6" },
  { label: "Live corporate-training engagements (Amdocs, Capgemini, MindTree, Tech Mahindra)", value: "4 MNCs" },
  { label: "Avg. response time to a student question", value: "< 4 hours" },
];

/** Course-to-trainer matching. `trainers` ids must exist in data/team.ts. */
const matching = [
  {
    course: "Java Full Stack",
    trainers: ["ankita-hartale", "yogesh-patil"],
    text: (
      <>
        led by <Link href="/trainers/ankita-hartale" className="text-primary hover:underline font-medium">Ankita Hartale</Link> (5+ years Java + database experience), with <Link href="/trainers/yogesh-patil" className="text-primary hover:underline font-medium">Yogesh Patil</Link> stepping in for advanced architecture sessions
      </>
    ),
  },
  {
    course: ".NET Full Stack",
    trainers: ["suraj-kudache"],
    text: (
      <>
        owned by <Link href="/trainers/suraj-kudache" className="text-primary hover:underline font-medium">Suraj Kudache</Link> (7+ years .NET / C# at product companies in Pune)
      </>
    ),
  },
  {
    course: "AI / Generative AI / Solution Architecture",
    trainers: ["vinod-patil"],
    text: (
      <>
        led by <Link href="/trainers/vinod-patil" className="text-primary hover:underline font-medium">Vinod Patil</Link> (12 years across solution-architect and AI-platform roles)
      </>
    ),
  },
  {
    course: "Modern Web (React, Angular, Next.js)",
    trainers: ["amol-chougule"],
    text: (
      <>
        handled by <Link href="/trainers/amol-chougule" className="text-primary hover:underline font-medium">Amol Chougule</Link> (5+ years front-end and mobile specialist)
      </>
    ),
  },
  {
    course: "Corporate / executive batches & senior Python tracks",
    trainers: ["amol-patil"],
    text: (
      <>
        led by <Link href="/trainers/amol-patil" className="text-primary hover:underline font-medium">Amol Patil</Link> (10+ years senior corporate-trainer experience, currently engaged with MNC clients)
      </>
    ),
  },
  {
    course: "Founder-led classes",
    trainers: ["yogesh-patil"],
    text: (
      <>
        entrepreneurship, career strategy, and architecture-level code reviews — run by <Link href="/trainers/yogesh-patil" className="text-primary hover:underline font-medium">Yogesh Patil</Link> himself
      </>
    ),
  },
];

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("");
}

export default function TrainersPage() {
  const trainers = getTeamMembers();
  const byId = new Map(trainers.map((t) => [t.id, t]));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Trainers", url: "/trainers" },
        ]}
      />
      {/* P8-04 wave 4 — CollectionPage exposing the 6-person faculty as an
          ItemList. Each individual trainer page already emits a complete
          Person schema (sameAs LinkedIn, knowsAbout, image, worksFor @id-ref);
          this is the hub-level signal that ties them together. */}
      <CategoryCollectionJsonLd
        name="Our Trainers — Industry Experts at Archer Infotech, Pune"
        description="The 6-person faculty behind Archer Infotech's Pune programmes — 54+ combined years of MNC experience across Java, Python, AI/ML, Cloud, .NET, Full Stack, and Generative AI."
        url="/trainers"
        items={trainers.map((t) => ({
          name: t.name,
          url: `/trainers/${t.id}`,
          description: t.role,
        }))}
      />

      {/* ───────────────────────── Hero ───────────────────────── */}
      <PageHero
        overlapBelow
        badge="Industry-experienced trainers · Kothrud, Pune"
        title="Meet the Trainers Behind Archer Infotech"
        intro="Every course at Archer Infotech is led by a working professional with deep MNC experience. Get to know the people teaching you, the projects they have shipped, and the courses they own."
        lastUpdated={EVERGREEN_LAST_REVIEWED}
        actions={
          <>
            <TrackedLink
              href="/contact"
              className={heroPrimaryButton}
              event="cta_clicked"
              properties={{ cta: "book_demo", location: "trainers_hero" }}
            >
              Book a free demo class
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
            <a href="#faculty" className={heroSecondaryButton}>
              Meet the faculty
            </a>
          </>
        }
        aside={
          /* Faces first: a tight mosaic of the whole faculty. */
          <div className="hidden lg:grid grid-cols-3 gap-x-3 gap-y-9 w-full max-w-md ml-auto" aria-hidden="true">
            {trainers.slice(0, 6).map((t, i) => (
              <div
                key={t.id}
                className={`relative aspect-square overflow-hidden rounded-2xl border border-white/15 bg-white/10 shadow-lg ${i % 3 === 1 ? "translate-y-6" : ""}`}
              >
                {t.image ? (
                  <Image src={t.image} alt="" fill sizes="140px" className="object-cover object-top" />
                ) : (
                  <span className="flex h-full items-center justify-center text-2xl font-bold">
                    {initialsOf(t.name)}
                  </span>
                )}
              </div>
            ))}
          </div>
        }
      />

      <StatBand label="The faculty in numbers" stats={stats} />

      {/* Definitive Answer Paragraph — entity-level "who teaches at Archer
          Infotech" answer in the first body section. AI engines weight
          E-E-A-T heavily for trainer/author queries; this delivers the
          factual core. P8-07. */}
      <div className="pt-6">
        <DefinitiveAnswer eyebrow="The Trainers Behind Archer Infotech">
          Trainers at Archer Infotech are a six-person core faculty with a
          combined 54+ years of MNC engineering experience, all still
          actively working in the IT industry. Two of them — Amol Patil and
          Yogesh Patil — run on-site corporate training engagements at
          Amdocs, Capgemini, MindTree and Tech Mahindra; the remaining four
          hold full-time production-engineering roles at Pune-based startups
          and MNCs. Specialisations span Java, Python, Full Stack, .NET,
          Modern Web (React, Angular, Next.js), Mobile, Data, AI/ML,
          Generative AI and Cloud. Trainer name, LinkedIn profile and
          ongoing client engagements are confirmed before the first class.
        </DefinitiveAnswer>
      </div>

      {/* ─────────────── Faculty grid ─────────────── */}
      <section id="faculty" aria-labelledby="faculty-heading" className="py-16 md:py-20 scroll-mt-24">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="faculty-heading"
            eyebrow="The faculty"
            title="Our core trainers"
            intro="Each trainer owns specific courses where they go deep. Open a profile to see their LinkedIn, ongoing client engagements and shipped projects."
            center
          />
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trainers.map((trainer) => {
              const isFounder = trainer.id === "yogesh-patil";
              return (
                <li key={trainer.id}>
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-background transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl">
                    {/* Colour band; founder gets amber, everyone else navy. */}
                    <div className={`relative h-24 ${isFounder ? "bg-secondary" : "gradient-hero"}`}>
                      <HeroBackdrop glow={false} />
                      {isFounder && (
                        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold text-white">
                          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                          Founder
                        </span>
                      )}
                    </div>
                    <div className="relative -mt-14 flex flex-1 flex-col px-6 pb-6">
                      <div className="relative h-28 w-28 overflow-hidden rounded-full bg-muted ring-4 ring-background shadow-md">
                        {trainer.image ? (
                          <Image
                            src={trainer.image}
                            alt={`${trainer.name}, ${trainer.role} at Archer Infotech, Pune`}
                            fill
                            className="object-cover object-top"
                            sizes="112px"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-2xl font-bold text-primary">
                            {initialsOf(trainer.name)}
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-bold leading-tight">{trainer.name}</h2>
                          <p className="mt-1 text-sm font-medium text-secondary">{trainer.role}</p>
                        </div>
                        {trainer.linkedin && (
                          <TrackedAnchor
                            href={trainer.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-muted-foreground hover:border-[#0077B5] hover:text-[#0077B5] transition-colors"
                            title={`${trainer.name} on LinkedIn`}
                            event="team_linkedin_clicked"
                            properties={{ member_name: trainer.name, location: "trainers_page" }}
                          >
                            <LinkedinIcon className="h-4 w-4" />
                          </TrackedAnchor>
                        )}
                      </div>

                      <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        {trainer.experience} experience
                      </p>

                      <p className="mt-4 text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {trainer.bio}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {trainer.expertise.slice(0, 4).map((skill) => (
                          <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                            {skill}
                          </span>
                        ))}
                        {trainer.expertise.length > 4 && (
                          <span className="rounded-full border border-dashed px-2.5 py-1 text-xs text-muted-foreground">
                            +{trainer.expertise.length - 4} more
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/trainers/${trainer.id}`}
                        className="mt-auto pt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary after:absolute after:inset-0 after:content-[''] group-hover:text-secondary transition-colors"
                      >
                        View profile
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ─────────────── What sets them apart ─────────────── */}
      <section aria-labelledby="apart-heading" className="py-16 md:py-20 bg-muted/40 border-y">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="apart-heading"
            eyebrow="How we hire"
            title="What Sets Our Trainers Apart"
            intro={
              <>
                Combined <strong className="text-foreground">54+ years</strong> of MNC engineering experience. Six full-time experts.
                No retired academics, no rotating outsourced staff. Every trainer at Archer Infotech is hired against the same
                four criteria, in this order:
              </>
            }
          />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 list-none p-0">
            {hiringCriteria.map((c, i) => (
              <li key={c.title} className="relative rounded-2xl border bg-background p-6">
                <span className="absolute right-5 top-4 text-5xl font-bold text-primary/10" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <c.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-bold">
                  <span className="sr-only">({i + 1}) </span>
                  {c.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{c.body}</p>
              </li>
            ))}
          </ol>

          {/* Current industry engagement */}
          <div className="mt-10">
            <h3 className="flex items-center gap-2 text-lg font-bold mb-4">
              <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
              Current Industry Engagement (2026)
            </h3>
            <div className="grid md:grid-cols-2 gap-5">
              <div className="overflow-hidden rounded-2xl border bg-background">
                <div className="bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-wider text-primary-foreground">
                  Active corporate-training engagements
                </div>
                <div className="space-y-4 p-6">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    <strong className="text-foreground">Amol Patil</strong> and{" "}
                    <strong className="text-foreground">Yogesh Patil</strong> are running on-site corporate batches at:
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {CORPORATE_CLIENTS.map((c) => (
                      <li
                        key={c}
                        className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5 text-sm font-semibold"
                      >
                        <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
                        {c}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    What they teach our students is informed by what these MNCs are actively hiring for this quarter.
                  </p>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border bg-background">
                <div className="bg-secondary px-6 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
                  Active production-engineering roles
                </div>
                <div className="space-y-4 p-6">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    The <strong className="text-foreground">remaining four trainers</strong> continue their full-time
                    development roles at startups and MNCs across Pune.
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Fresh production code and recent interview patterns make their way into every classroom session —
                    you are not learning from yesterday&apos;s textbooks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── Matching ─────────────── */}
      <section aria-labelledby="matching-heading" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="matching-heading"
            eyebrow="Who teaches what"
            title="How a Trainer Gets Matched to Your Course"
            intro={
              <>
                Not every trainer teaches every course. We deliberately match each batch to the trainer with the{" "}
                <strong className="text-foreground">deepest current industry exposure</strong> for that specific stack.
                For example:
              </>
            }
          />
          <ul className="grid md:grid-cols-2 gap-4">
            {matching.map((m) => (
              <li key={m.course} className="flex gap-4 rounded-2xl border bg-background p-5 transition-shadow hover:shadow-md">
                <div className="flex shrink-0 -space-x-3">
                  {m.trainers.map((id) => {
                    const t = byId.get(id);
                    if (!t) return null;
                    return (
                      <span
                        key={id}
                        className="relative h-12 w-12 overflow-hidden rounded-full bg-muted ring-2 ring-background"
                      >
                        {t.image ? (
                          <Image src={t.image} alt="" fill sizes="48px" className="object-cover object-top" />
                        ) : (
                          <span className="flex h-full items-center justify-center text-sm font-bold text-primary">
                            {initialsOf(t.name)}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
                <div>
                  <h3 className="font-semibold text-primary">{m.course}</h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{m.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 max-w-4xl space-y-4 text-muted-foreground leading-relaxed">
            <p>
              When you enrol, you will know your trainer&apos;s name and background{" "}
              <strong className="text-foreground">before the first class</strong> — including their LinkedIn profile,
              ongoing client engagements, and the specific projects they have shipped. No mystery, no last-minute trainer
              swaps.
            </p>
            <p>
              And because every trainer above is still shipping production code — whether at an{" "}
              <strong className="text-foreground">Amdocs</strong> client engagement, a Pune-based startup, or a{" "}
              <strong className="text-foreground">Tech Mahindra</strong> in-house team — the syllabus stays calibrated
              against what is being built in 2026, not what was hot five years ago. We refresh each course module every
              six months for exactly this reason: the framework versions, hiring patterns, and interview questions you
              encounter in class match what you will face in your first interview at a Pune MNC.
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────── Keeping sharp + track record ─────────────── */}
      <section aria-labelledby="sharp-heading" className="py-16 md:py-20 bg-muted/40 border-y">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
            <div>
              <SectionHeading id="sharp-heading" eyebrow="Continuous upskilling" title="How We Keep This Team Sharp" />
              <div className="flex gap-4 rounded-2xl border bg-background p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <RefreshCw className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-muted-foreground leading-relaxed">
                  All trainers above attend a quarterly internal upskilling review. Every six months, each trainer ships a
                  side-project, a published article, or a certification refresh — added to their public profile so you can see
                  the work, not just the title. We deliberately rotate guest sessions: every batch gets a primary instructor plus
                  at least one subject-specialist deep-dive from a peer trainer.
                </p>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4 lg:mt-[4.5rem]">The combined track record</h3>
              <dl className="overflow-hidden rounded-2xl border bg-background divide-y">
                {trackRecord.map((r) => (
                  <div key={r.label} className="flex items-center justify-between gap-4 px-5 py-4">
                    <dt className="text-sm font-medium">{r.label}</dt>
                    <dd className="shrink-0 text-lg font-bold text-primary whitespace-nowrap">{r.value}</dd>
                  </div>
                ))}
                <div className="px-5 py-4">
                  <dt className="text-sm font-medium mb-2">Specialisations covered</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {["Java", "Python", "Full Stack", ".NET", "Modern Web", "Mobile", "Data", "AI/ML", "GenAI", "Cloud"].map((s) => (
                      <span key={s} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                        {s}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── CTA ─────────────── */}
      <section className="relative overflow-hidden gradient-hero py-16 md:py-20 text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Want to learn from them?</h2>
            <p className="text-white/80 mb-8 leading-relaxed">
              The fastest way to evaluate a trainer is to sit in a live session.
              Book a free demo class in any course — no payment, no commitment — and you will be in the trainer&apos;s
              actual classroom (online or at our Kothrud centre) within seven days.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <TrackedLink
                href="/contact"
                className={heroPrimaryButton}
                event="cta_clicked"
                properties={{ cta: "book_demo", location: "trainers_bottom" }}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Book a Free Demo
              </TrackedLink>
              <TrackedLink
                href="/courses"
                className={heroSecondaryButton}
                event="cta_clicked"
                properties={{ cta: "explore_courses", location: "trainers_bottom" }}
              >
                Browse Courses
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ block + FAQPage JSON-LD — entity / E-E-A-T questions about
          who teaches, hiring criteria, founder, trainer-to-course matching.
          P8-08. */}
      <FaqSection
        heading="Trainers — FAQs"
        intro="The hiring criteria, who founded Archer Infotech, how courses are matched to trainers, and how to evaluate a trainer before you enrol."
        items={trainersFaqs}
      />

      <SourceCitations
        heading="Curriculum references"
        intro="Official documentation for the technologies referenced on this page."
        items={sourcesForTopics(["java", "python", "aws", "data-science"])}
      />
    </>
  );
}
