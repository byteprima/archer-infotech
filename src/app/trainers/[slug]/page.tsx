import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  Award,
  MapPin,
  GraduationCap,
  Crown,
  Quote,
  BadgeCheck,
  BookOpen,
  CheckCircle,
  Phone,
  Hourglass,
  Layers,
  Monitor,
} from "lucide-react";
import { LinkedinIcon } from "@/components/common/social-icons";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { StatBand, type Stat } from "@/components/page/stat-band";
import { siteConfig } from "@/data/site-config";
import { BreadcrumbJsonLd, PersonJsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import {
  teamMembers,
  getTrainer,
  getCourseSlugsForTrainer,
} from "@/data/team";
import { courses as allCourses, getCourse } from "@/data/courses";
import { buildPageMetadata } from "@/lib/seo";
import { summariseToMeta } from "@/lib/seo/meta-trim";
import { LastUpdated } from "@/components/seo/last-updated";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopics } from "@/data/authoritative-sources";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";

interface TrainerPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return teamMembers.map((m) => ({ slug: m.id }));
}

export async function generateMetadata({ params }: TrainerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const trainer = getTrainer(slug);
  if (!trainer) return { title: "Trainer Not Found" };

  // P3-22 — trainer bios run 250-373 chars (intentional editorial body
  // copy). For the <meta name="description"> we summarise to the first
  // full sentence within Google's mobile snippet band so the SERP shows
  // a clean editorial cut instead of Google's mid-sentence truncation.
  return buildPageMetadata({
    title: `${trainer.name} — ${trainer.role} | Archer Infotech`,
    description: summariseToMeta(trainer.bio, 165),
    path: `/trainers/${slug}`,
    ogImage: trainer.image,
  });
}

export default async function TrainerProfilePage({ params }: TrainerPageProps) {
  const { slug } = await params;
  const trainer = getTrainer(slug);
  if (!trainer) notFound();

  // Q&A built from the record itself — each answer restates facts already on
  // the page, so the FAQPage payload and the visible copy cannot disagree.
  const firstName = trainer.name.split(" ")[0];
  const relatedCourses = allCourses
    .filter((c) =>
      trainer.expertise.some((skill) => {
        const k = skill.toLowerCase().replace(/[\s_/]+/g, "-");
        return c.slug.includes(k) || c.title.toLowerCase().includes(skill.toLowerCase());
      }),
    )
    .slice(0, 6);
  const trainerFaqs = [
    {
      question: `What does ${trainer.name} teach at Archer Infotech?`,
      answer: `${trainer.name} specialises in ${trainer.expertise.join(", ")}. ${firstName} is ${trainer.role} at Archer Infotech's Kothrud centre in Pune, teaching in weekday, weekend and live-online batches.`,
    },
    {
      question: `How much industry experience does ${trainer.name} have?`,
      answer: `${trainer.name} brings ${trainer.experience} of industry experience. ${trainer.bio}`,
    },
    ...(relatedCourses.length > 0
      ? [
          {
            question: `Which Archer Infotech courses cover ${firstName}'s specialisations?`,
            answer: `${firstName}'s skill set maps to these Archer Infotech courses: ${relatedCourses
              .map((c) => c.title)
              .join(", ")}. Each runs from the Kothrud centre in Pune with certification and placement assistance included.`,
          },
        ]
      : []),
    {
      question: `Can I attend a demo session before enrolling?`,
      answer: `Yes. Archer Infotech runs free demo classes for every course. Book one through the Contact page or call +91 9850 678451, Monday to Saturday between 9 AM and 8 PM, and you can sit in before committing to a batch.`,
    },
  ];

  const courseSlugs = getCourseSlugsForTrainer(slug);
  const courses = courseSlugs
    .map((s) => getCourse(s))
    .filter((c): c is NonNullable<ReturnType<typeof getCourse>> => Boolean(c));

  const isFounder = trainer.id === "yogesh-patil";
  const phoneHref = `tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`;
  const otherTrainers = teamMembers.filter((t) => t.id !== trainer.id);
  const glance: Stat[] = [
    { value: trainer.experience.replace(/\s*years?/i, ""), label: "Years in industry", icon: Hourglass, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
    { value: String(trainer.expertise.length), label: "Areas of expertise", icon: Layers, tone: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
    { value: String(courses.length), label: courses.length === 1 ? "Course taught" : "Courses taught", icon: BookOpen, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
    { value: "2", label: "Modes: online & classroom", icon: Monitor, tone: "bg-primary/10 text-primary", bar: "bg-primary/70" },
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Trainers", url: "/trainers" },
          { name: trainer.name, url: `/trainers/${slug}` },
        ]}
      />
      <PersonJsonLd
        name={trainer.name}
        jobTitle={trainer.role}
        description={trainer.bio}
        image={trainer.image}
        knowsAbout={trainer.expertise}
        linkedin={trainer.linkedin}
        profiles={trainer.profiles}
        credentials={trainer.credentials}
        alumniOf={trainer.alumniOf}
        awards={trainer.awards}
        url={`/trainers/${slug}`}
      />

      {/*
        Semantic structure: trainer profile is one article (about a Person).
        Layout already wraps {children} in <main>. Pillar 3 P3-09.
      */}
      <article aria-labelledby="trainer-name">
        <header className="relative overflow-hidden gradient-hero text-white">
          <HeroBackdrop />
          <div className="relative container mx-auto px-4 pt-10 pb-24 md:pt-12 md:pb-28">
            <Breadcrumbs
              variant="light"
              items={[
                { name: "Trainers", href: "/trainers" },
                { name: trainer.name },
              ]}
            />
            <Link
              href="/trainers"
              className="inline-flex items-center text-sm text-white/75 hover:text-white mb-8 transition-colors"
            >
              <ChevronLeft className="h-4 w-4 mr-1" aria-hidden="true" />
              Back to Trainers
            </Link>

            <div className="grid lg:grid-cols-[auto_1fr] gap-8 lg:gap-12 items-center">
              <div className="relative mx-auto lg:mx-0">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[2.25rem] bg-gradient-to-br from-secondary/50 via-transparent to-accent/40 blur-2xl"
                />
                <div className="relative h-48 w-48 md:h-60 md:w-60 overflow-hidden rounded-[2rem] border-4 border-white/15 bg-white/10 shadow-2xl">
                  {trainer.image ? (
                    <Image
                      src={trainer.image}
                      alt={`${trainer.name}, ${trainer.role} at Archer Infotech, Pune`}
                      fill
                      className="object-cover object-top"
                      sizes="(min-width: 768px) 240px, 192px"
                      priority
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-5xl font-bold">
                      {trainer.name.split(" ").map((n) => n[0]).join("")}
                    </span>
                  )}
                </div>
                {isFounder && (
                  <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground shadow-lg">
                    <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                    Founder
                  </span>
                )}
              </div>

              <div className="text-center lg:text-left">
                <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary-bright mb-3">
                  Archer Infotech trainer
                </p>
                <h1
                  id="trainer-name"
                  className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-3"
                >
                  {trainer.name}
                </h1>
                <p className="text-lg md:text-xl text-white/85 mb-5">{trainer.role}</p>

                <ul className="flex flex-wrap justify-center lg:justify-start gap-2 mb-6 text-sm">
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1.5">
                    <Award className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
                    {trainer.experience} experience
                  </li>
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1.5">
                    <MapPin className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
                    Kothrud, Pune · online &amp; classroom
                  </li>
                  {trainer.alumniOf?.[0] && (
                    <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1.5">
                      <GraduationCap className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
                      {trainer.alumniOf[0]}
                    </li>
                  )}
                </ul>

                <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3">
                  <TrackedLink
                    href="/contact"
                    className={heroPrimaryButton}
                    event="cta_clicked"
                    properties={{ cta: "book_demo", location: "trainer_hero", trainer_id: trainer.id }}
                  >
                    Book a demo with {firstName}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TrackedLink>
                  {trainer.linkedin && (
                    <TrackedAnchor
                      href={trainer.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={heroSecondaryButton}
                      event="team_linkedin_clicked"
                      properties={{ member_name: trainer.name, location: "trainer_hero" }}
                    >
                      <LinkedinIcon className="h-4 w-4" />
                      LinkedIn Profile
                    </TrackedAnchor>
                  )}
                </div>
                <LastUpdated
                  iso={EVERGREEN_LAST_REVIEWED}
                  className="mt-5 text-xs md:text-sm text-white/60"
                />
              </div>
            </div>
          </div>
        </header>

        <StatBand label={`${trainer.name} at a glance`} stats={glance} />

        <section aria-label="Profile details" className="py-14 md:py-16">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-3 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-2 space-y-10">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">About {firstName}</h2>
                  <div className="relative rounded-2xl border bg-background p-6 md:p-8">
                    <Quote className="absolute right-6 top-6 hidden h-10 w-10 text-primary/10 md:block" aria-hidden="true" />
                    <p className="relative text-base md:text-lg text-muted-foreground leading-relaxed md:pr-10">
                      {trainer.bio}
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
                    Areas of Expertise
                    <span className="ml-2 align-middle rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
                      {trainer.expertise.length}
                    </span>
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {trainer.expertise.map((skill, i) => (
                      <li
                        key={skill}
                        className={`rounded-xl border px-3.5 py-2 text-sm font-medium ${i < 4 ? "border-primary/25 bg-primary/5 text-primary" : "bg-background"}`}
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>

                {trainer.credentials && trainer.credentials.length > 0 && (
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">Certifications</h2>
                    <ul className="grid sm:grid-cols-2 gap-3">
                      {trainer.credentials.map((c) => (
                        <li key={c.name} className="flex gap-3 rounded-xl border bg-background p-4">
                          <BadgeCheck className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                          <div>
                            <div className="font-semibold text-sm">
                              {c.url ? (
                                <a href={c.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">
                                  {c.name}
                                </a>
                              ) : (
                                c.name
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {c.issuer}
                              {c.dateEarned ? ` · ${c.dateEarned}` : ""}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {courses.length > 0 && (
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
                      Courses Taught by {firstName} ({courses.length})
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {courses.map((course) => {
                        const href =
                          course.categorySlug === "bootcamps"
                            ? `/bootcamps/${course.slug.replace("-bootcamp", "")}`
                            : `/courses/${course.categorySlug}/${course.slug}`;
                        return (
                          <Link
                            key={course.id}
                            href={href}
                            className="group flex flex-col rounded-2xl border bg-background p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
                          >
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <span className="rounded-full bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-secondary">
                                {course.category}
                              </span>
                              <BookOpen className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                            </div>
                            <h3 className="font-semibold leading-snug group-hover:text-primary transition-colors">
                              {course.title}
                            </h3>
                            <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
                              {course.shortDescription}
                            </p>
                            <span className="mt-auto pt-4 inline-flex items-center text-sm font-semibold text-primary">
                              View course
                              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <aside className="space-y-6 lg:sticky lg:top-24">
                <div className="overflow-hidden rounded-2xl border bg-background shadow-lg shadow-primary/5">
                  <div className="relative overflow-hidden gradient-hero px-6 py-5 text-white">
                    <HeroBackdrop glow={false} />
                    <h2 className="relative font-bold text-lg">Why learn from {firstName}?</h2>
                  </div>
                  <div className="p-6">
                    <ul className="space-y-3 text-sm text-muted-foreground">
                      {[
                        `${trainer.experience} of hands-on industry experience`,
                        "Real-world projects and code reviews in every batch",
                        "Career and interview preparation included",
                        "Available for online and classroom batches in Pune",
                      ].map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <CheckCircle className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 grid gap-2">
                      <TrackedLink
                        href="/contact"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/90 transition-colors"
                        event="cta_clicked"
                        properties={{ cta: "enquire", location: "trainer_sidebar", trainer_id: trainer.id }}
                      >
                        Enquire about a course
                      </TrackedLink>
                      <TrackedAnchor
                        href={phoneHref}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold text-primary hover:bg-muted transition-colors"
                        event="contact_method_clicked"
                        properties={{ method: "phone", location: "trainer_sidebar" }}
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        {siteConfig.contact.phone}
                      </TrackedAnchor>
                    </div>
                  </div>
                </div>

                {otherTrainers.length > 0 && (
                  <div className="rounded-2xl border bg-background p-6">
                    <h2 className="font-bold mb-4">Other trainers</h2>
                    <ul className="space-y-3">
                      {otherTrainers.map((t) => (
                        <li key={t.id}>
                          <Link href={`/trainers/${t.id}`} className="group flex items-center gap-3">
                            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-muted">
                              {t.image && (
                                <Image src={t.image} alt="" fill sizes="44px" className="object-cover object-top" />
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold group-hover:text-primary transition-colors">
                                {t.name}
                              </span>
                              <span className="block truncate text-xs text-muted-foreground">{t.role}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/trainers"
                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-secondary"
                    >
                      All trainers <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </section>
      </article>

      {/* Definitive answer + FAQ, both assembled purely from fields the
          trainer record already holds — name, role, experience, expertise,
          bio. Nothing here is invented. Before this, trainer pages were the
          weakest section on the site (AEO 36): no summary block, no
          question-shaped headings, no FAQ payload, and the whole profile sat
          in one prose paragraph that no extractor could chunk usefully.
          Audit 2026-08-08. */}
      <DefinitiveAnswer eyebrow={`Who is ${trainer.name}?`}>
        {`${trainer.name} is ${trainer.role} at Archer Infotech, the IT training institute in Kothrud, Pune, with ${trainer.experience} of industry experience. ${trainer.name.split(" ")[0]} specialises in ${trainer.expertise.slice(0, 6).join(", ")}. ${trainer.bio}`}
      </DefinitiveAnswer>

      <FaqSection
        heading={`${trainer.name} — frequently asked`}
        items={trainerFaqs}
      />

      <SourceCitations
        heading="Curriculum references"
        intro={`Official documentation for the technologies ${trainer.name.split(" ")[0]} teaches.`}
        items={sourcesForTopics(trainer.expertise)}
      />
    </>
  );
}
