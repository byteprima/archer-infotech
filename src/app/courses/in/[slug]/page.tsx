import { Metadata } from "next";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { catVar } from "@/lib/category-theme";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  GraduationCap,
  MapPin,
  ArrowRight,
  CheckCircle,
  Phone,
} from "lucide-react";
import { PageEvent } from "@/components/analytics/page-event";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { BreadcrumbJsonLd, FAQJsonLd } from "@/components/seo/json-ld";
import { LastUpdated } from "@/components/seo/last-updated";
import { FaqSection } from "@/components/seo/faq-section";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import {
  courseLocations,
  getCourseLocationCombo,
} from "@/data/course-locations";
import { getCategory, getCourse } from "@/data/courses";
import { getNeighbourhood } from "@/data/locations";
import { siteConfig } from "@/data/site-config";
import { buildPageMetadata } from "@/lib/seo";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopic } from "@/data/authoritative-sources";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";

interface CourseLocationPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return courseLocations.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: CourseLocationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const combo = getCourseLocationCombo(slug);
  if (!combo) return { title: "Combo Not Found" };

  return buildPageMetadata({
    title: combo.metaTitle,
    description: combo.metaDescription,
    path: `/courses/in/${slug}`,
    lastModified: EVERGREEN_LAST_REVIEWED,
  });
}

export default async function CourseLocationPage({
  params,
}: CourseLocationPageProps) {
  const { slug } = await params;
  const combo = getCourseLocationCombo(slug);
  if (!combo) notFound();

  // Resolve the canonical course + location so we can link cleanly
  // and pull authoritative facts (duration, mode, etc) without
  // duplicating data.
  const course = getCourse(combo.courseSlug);
  const location = getNeighbourhood(combo.locationSlug);
  const category = course ? getCategory(course.categorySlug) : undefined;
  const courseHref = course
    ? `/courses/${course.categorySlug}/${course.slug}`
    : undefined;

  // The breadcrumb places this page UNDER its canonical course, not beside
  // it. With Home > Courses > combo, Google read the 125 area pages as peers
  // of the course pages and indexed the area variant instead: in Oct 2026 the
  // "data science" queries went to data-science-in-deccan while the main Data
  // Science page sat in "Crawled - currently not indexed".
  const trail = [
    ...(category
      ? [{ name: category.name, href: `/courses/${category.slug}` }]
      : []),
    ...(course && courseHref ? [{ name: course.title, href: courseHref }] : []),
  ];

  // Build the opening summary from as many intro paragraphs as it takes to
  // carry a real answer (~40 words). Some combos open with a single short
  // sentence, which is too thin to work as the page's highest-weighted
  // chunk. Whatever is consumed here is not repeated below. P-05.
  const summaryParas: string[] = [];
  let summaryWords = 0;
  for (const para of combo.intro) {
    if (summaryWords >= 40) break;
    summaryParas.push(para);
    summaryWords += para.split(/\s+/).length;
  }
  const restParas = combo.intro.slice(summaryParas.length);

  // Sibling cross-links so each combo sits inside a crawlable graph rather
  // than being reachable only from the /courses tail. Two axes: the same
  // course in other Pune areas, and other courses in this same area.
  const sameCourseElsewhere = courseLocations
    .filter((c) => c.courseSlug === combo.courseSlug && c.slug !== combo.slug)
    .slice(0, 4);
  const otherCoursesHere = courseLocations
    .filter((c) => c.locationSlug === combo.locationSlug && c.slug !== combo.slug)
    .slice(0, 4);

  return (
    <>
      <PageEvent
        event="course_location_page_viewed"
        properties={{
          combo_slug: slug,
          course_slug: combo.courseSlug,
          location_slug: combo.locationSlug,
        }}
      />

      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Courses", url: "/courses" },
          ...trail.map((t) => ({ name: t.name, url: t.href })),
          { name: combo.shortLabel, url: `/courses/in/${combo.slug}` },
        ]}
      />
      <FAQJsonLd faqs={combo.faqs} />

      {/* Hero */}
      <article aria-labelledby="combo-title" style={course ? catVar(course.categorySlug) : undefined}>
        <header className="relative overflow-hidden gradient-hero text-white">
          <HeroBackdrop glow={false} />
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-[var(--cat,var(--secondary))] opacity-35 blur-3xl" />
          <div className="relative container mx-auto px-4 pt-10 pb-14 md:pt-12 md:pb-16">
            <Breadcrumbs
              variant="light"
              items={[
                { name: "Courses", href: "/courses" },
                ...trail,
                { name: combo.shortLabel },
              ]}
            />
            <div className="flex items-center gap-2 text-white/80 text-sm mb-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium text-white/90">
                <MapPin className="h-4 w-4 text-secondary-bright" />
                {location?.fullName ?? "Pune"}
              </span>
            </div>
            <h1
              id="combo-title"
              className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] mb-4 max-w-4xl text-balance"
            >
              {combo.h1}
            </h1>
            <div className="flex flex-wrap gap-3 mt-6">
              <TrackedLink
                href="/contact"
                className={heroPrimaryButton}
                event="course_enquiry_clicked"
                properties={{
                  combo_slug: slug,
                  location: "course_location_hero",
                }}
              >
                Book a Free Demo
              </TrackedLink>
              <TrackedAnchor
                href={`tel:${siteConfig.contact.phone}`}
                className={heroSecondaryButton}
                event="contact_method_clicked"
                properties={{
                  method: "phone",
                  location: "course_location_hero",
                  combo_slug: slug,
                }}
              >
                <Phone className="h-4 w-4" />
                {siteConfig.contact.phone}
              </TrackedAnchor>
            </div>
          </div>
        </header>

        {/* Intro */}
        <div className="container mx-auto px-4 py-12 md:py-16 max-w-4xl space-y-14">
          {summaryParas.length > 0 && (
            <DefinitiveAnswer eyebrow={`${combo.shortLabel} — in short`} variant="feature">
              {summaryParas.join(" ")}
            </DefinitiveAnswer>
          )}

          <section className="prose prose-slate max-w-none space-y-4">
            <LastUpdated
              iso={EVERGREEN_LAST_REVIEWED}
              className="text-xs md:text-sm text-muted-foreground !mt-0 !mb-2"
            />
            {/* In-body link to the canonical course, with the query it should
                rank for as the anchor. The card further down links there too,
                but a card's anchor is its whole text block. */}
            {course && courseHref && (
              <p className="text-lg leading-relaxed text-foreground">
                This page covers {course.title} for students in{" "}
                {location?.name ?? "this area"}. The full curriculum, fees and
                batch dates are on the main{" "}
                <Link href={courseHref} className="text-primary font-medium hover:underline">
                  {course.title} training in Pune
                </Link>{" "}
                page.
              </p>
            )}
            {/* First intro paragraph is promoted to the definitive-answer
                block so this page opens with a self-contained summary in its
                highest-weighted chunk, instead of leading with narrative.
                P-05. Audit 2026-08-07. */}
            {restParas.map((p, i) => (
              <p
                key={i}
                className="text-lg leading-relaxed text-foreground"
              >
                {p}
              </p>
            ))}
          </section>

          {/* Why this combo */}
          <section id="why-here" className="space-y-5 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Why this combination works
            </h2>
            <ul className="space-y-3">
              {combo.whyHere.map((point, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-foreground leading-relaxed">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Anchor pages — canonical course + canonical location */}
          <section
            id="canonical-pages"
            className="grid md:grid-cols-2 gap-5 scroll-mt-24"
          >
            {course && (
              <Link
                href={`/courses/${course.categorySlug}/${course.slug}`}
                className="group relative overflow-hidden rounded-2xl border bg-background p-5 md:p-6 pt-7 shadow-sm transition-all hover:border-[var(--cat,var(--primary))]/40 hover:shadow-lg motion-safe:hover:-translate-y-0.5"
              >
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[var(--cat,var(--primary))]" />
                <p className="text-[11px] uppercase tracking-wide font-semibold text-[var(--cat,var(--primary))] mb-1">
                  Full course details
                </p>
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Curriculum, fee, batch schedule, trainer details and
                  outcomes — see the canonical course page.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm text-primary font-medium">
                  View course
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            )}

            {location && (
              <Link
                href={`/locations/${location.slug}`}
                className="group relative overflow-hidden rounded-2xl border bg-background p-5 md:p-6 pt-7 shadow-sm transition-all hover:border-[var(--cat,var(--primary))]/40 hover:shadow-lg motion-safe:hover:-translate-y-0.5"
              >
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-accent" />
                <p className="text-[11px] uppercase tracking-wide font-semibold text-accent mb-1">
                  Local area details
                </p>
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  IT Training in {location.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Commute, landmarks, and the popular courses for{" "}
                  {location.name} students — see the canonical location page.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm text-primary font-medium">
                  View location page
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            )}
          </section>

          {/* Quick-fact strip — pulled from canonical course data */}
          {course && (
            <section
              id="quick-facts"
              className="relative overflow-hidden rounded-2xl border bg-background p-5 md:p-6 shadow-sm scroll-mt-24 border-l-4 border-l-[var(--cat,var(--primary))]"
            >
              <h2 className="text-lg font-semibold mb-3">Quick facts</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Duration
                  </p>
                  <p className="font-semibold">{course.duration}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Level
                  </p>
                  <p className="font-semibold">{course.level}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Mode
                  </p>
                  <p className="font-semibold">
                    {course.mode.join(" & ")}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Placement
                  </p>
                  <p className="font-semibold">Yes — 100+ partners</p>
                </div>
              </div>
            </section>
          )}
        </div>
      </article>

      {/* Sibling cross-links — same course in other areas + other courses here */}
      {(sameCourseElsewhere.length > 0 || otherCoursesHere.length > 0) && (
        <section className="border-t bg-muted/20 py-12">
          <div className="container mx-auto px-4 max-w-4xl space-y-10">
            {sameCourseElsewhere.length > 0 && (
              <div>
                <h2 className="text-xl md:text-2xl font-bold mb-4">
                  {course?.shortTitle ?? combo.shortLabel} in other Pune areas
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {sameCourseElsewhere.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/courses/in/${c.slug}`}
                      className="rounded-full border bg-card px-4 py-1.5 text-sm transition-colors hover:border-[var(--cat,var(--primary))] hover:bg-[var(--cat,var(--primary))]/10 hover:text-[var(--cat,var(--primary))]"
                    >
                      {c.shortLabel}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {otherCoursesHere.length > 0 && (
              <div>
                <h2 className="text-xl md:text-2xl font-bold mb-4">
                  Other courses in {location?.name ?? "this area"}
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {otherCoursesHere.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/courses/in/${c.slug}`}
                      className="rounded-full border bg-card px-4 py-1.5 text-sm transition-colors hover:border-[var(--cat,var(--primary))] hover:bg-[var(--cat,var(--primary))]/10 hover:text-[var(--cat,var(--primary))]"
                    >
                      {c.shortLabel}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              Browse all{" "}
              <Link href="/courses/in" className="text-primary hover:underline font-medium">
                IT courses by Pune area
              </Link>
              .
            </p>
          </div>
        </section>
      )}

      {/* FAQs */}
      <FaqSection variant="tiles"
        heading={`${combo.shortLabel} — Frequently Asked Questions`}
        intro={`The most-asked questions about ${combo.shortLabel.toLowerCase()} — commute, format, employers, certification, cost.`}
        items={combo.faqs}
        anchorId="combo-faqs"
      />

      {/* Outbound citations for the technology this combo teaches. Resolved
          from the parent course slug, not from the course's rich-content
          salary sources — this page renders intro/whyHere/FAQs and makes no
          salary claim, so a salary citation would back nothing on it.
          Audit 2026-08-06. */}
      <SourceCitations
        heading="Curriculum references"
        intro={`Official documentation for the technologies covered in ${combo.shortLabel}.`}
        items={sourcesForTopic(combo.courseSlug)}
        variant="cards"
      />

      {/* P5-17 — newsletter banner. */}
      <section className="py-8 bg-background border-t">
        <div className="container mx-auto px-4 max-w-3xl">
          <NewsletterSignupForm
            placement={`combo:${combo.slug}`}
            variant="banner"
            headline={`${combo.shortLabel} — monthly briefing`}
            subhead="Hiring updates, salary movements, and an employer spotlight every month. Free."
          />
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative overflow-hidden py-16 md:py-20 gradient-hero text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Start with a free demo
          </h2>
          <p className="text-white/85 mb-6 max-w-2xl mx-auto">
            Meet the trainer, walk through the curriculum, and confirm the
            batch format that fits your{" "}
            {location?.name ?? "Pune"} schedule.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <TrackedLink
              href="/contact"
              className={heroPrimaryButton}
              event="course_enquiry_clicked"
              properties={{
                combo_slug: slug,
                location: "course_location_bottom",
              }}
            >
              Book a Free Demo
            </TrackedLink>
            <TrackedLink
              href="/batch-schedule"
              className={heroSecondaryButton}
              event="view_batch_schedule_clicked"
              properties={{
                combo_slug: slug,
                location: "course_location_bottom",
              }}
            >
              View Batch Schedule
            </TrackedLink>
          </div>
        </div>
      </section>
    </>
  );
}
