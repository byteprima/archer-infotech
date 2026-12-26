import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, BarChart, Briefcase, IndianRupee, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { CourseImagePlaceholder } from "@/components/courses/course-image-placeholder";
import { BreadcrumbJsonLd, CategoryCollectionJsonLd } from "@/components/seo/json-ld";
import { categories, courses, getCategory, type Course } from "@/data/courses";
import { buildPageMetadata } from "@/lib/seo";
import { getCategoryContent } from "@/data/category-content";
import { FaqSection } from "@/components/seo/faq-section";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import { getRelatedAssetsForCategory } from "@/lib/seo/course-related-assets";
import { Calculator, Scale, ListChecks } from "lucide-react";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopics } from "@/data/authoritative-sources";
import { LastUpdated } from "@/components/seo/last-updated";
import { COURSE_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { categoryTheme, catVar } from "@/lib/category-theme";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { HeroBackdrop } from "@/components/page/hero-backdrop";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = getCategory(categorySlug);
  if (!category) return { title: "Category Not Found" };
  const rich = getCategoryContent(categorySlug);

  return buildPageMetadata({
    // P3-22 — prefer metaTitle (≤60-char SERP cut) over h1 when set.
    title: rich?.metaTitle ?? rich?.h1 ?? `${category.name} Training in Pune`,
    description:
      rich?.subhead ??
      `Explore ${category.name} courses at Archer Infotech, Pune — classroom and online batches, expert trainers, and placement assistance. ${category.description ?? ""}`.trim(),
    path: `/courses/${categorySlug}`,
  });
}

/**
 * One course tile. Extracted so the grouped and ungrouped grids render
 * identical cards — previously the markup lived inline in a single map, and
 * adding a second grid would have meant duplicating forty lines of JSX.
 */
function CourseCard({ course }: { course: Course }) {
  const href =
    course.categorySlug === "bootcamps"
      ? `/bootcamps/${course.slug.replace("-bootcamp", "")}`
      : `/courses/${course.categorySlug}/${course.slug}`;
  return (
    <Link href={href} className="group block h-full" style={catVar(course.categorySlug)}>
      <Card className="relative h-full flex flex-col gap-0 py-0 overflow-hidden rounded-2xl cursor-pointer transition-all duration-300 hover:border-[var(--cat)]/40 hover:shadow-xl motion-safe:group-hover:-translate-y-1">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-1.5 bg-[var(--cat)]" />
        <CardHeader className="p-0 flex-shrink-0">
          <div className="relative h-40 overflow-hidden bg-muted/40">
            <div className="h-full w-full transition-transform duration-500 motion-safe:group-hover:scale-105">
              <CourseImagePlaceholder course={course} />
            </div>
            {course.isPopular && (
              <Badge className="absolute top-3.5 right-3 bg-secondary text-secondary-foreground z-10 shadow-sm">
                Popular
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-5 flex-grow flex flex-col">
          <h3 className="font-bold text-lg leading-snug mb-2 transition-colors group-hover:text-[var(--cat)]">
            {course.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
            {course.shortDescription}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cat)]/10 px-2.5 py-1 text-[var(--cat)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {course.duration}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cat)]/10 px-2.5 py-1 text-[var(--cat)]">
              <BarChart className="h-3.5 w-3.5" aria-hidden="true" /> {course.level}
            </span>
          </div>
        </CardContent>
        <CardFooter className="px-5 pb-5 pt-0 border-t-0 bg-transparent flex-shrink-0 mt-auto">
          <span className="w-full inline-flex items-center justify-center h-10 px-4 rounded-lg border-2 border-input bg-background text-sm font-semibold transition-colors duration-300 group-hover:bg-[var(--cat)] group-hover:border-[var(--cat)] group-hover:text-white">
            View Details <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: categorySlug } = await params;
  const category = getCategory(categorySlug);
  if (!category) notFound();

  const categoryCourses = courses.filter((c) => c.categorySlug === categorySlug);
  const CategoryIcon = CATEGORY_ICONS[category.icon];

  // Built from the catalogue, not written per category — see the comment at
  // the render site below.
  const courseNames = categoryCourses.map((c) => c.shortTitle || c.title);
  const derivedCategoryFaqs = [
    {
      question: `Which ${category.name} courses does Archer Infotech offer in Pune?`,
      answer: `Archer Infotech runs ${categoryCourses.length} ${category.name.toLowerCase()} ${
        categoryCourses.length === 1 ? "course" : "courses"
      }: ${courseNames.join(", ")}. All are taught from the Kothrud centre in Pune and are also available as live online batches.`,
    },
    {
      question: `How long do the ${category.name} courses take?`,
      answer: `Durations run from ${
        categoryCourses
          .map((c) => c.duration)
          .filter(Boolean)
          .join(" to ") || "a few months"
      }, depending on the track and the batch pace you choose. Weekday, weekend and live-online schedules run in parallel, so the same course can be completed faster or spread across evenings and weekends.`,
    },
    {
      question: `What do ${category.name} courses cost at Archer Infotech?`,
      answer: `Course fees across the catalogue run from ₹15,000 to ₹90,000 depending on duration and curriculum depth, and every course supports EMI plans. Lifetime LMS access, certification and placement assistance are included with no separate charge — call +91 9850 678451 for the exact fee for a specific track.`,
    },
    {
      question: `Is placement assistance included with ${category.name} courses?`,
      answer: `Yes, at no separate fee. Placement assistance covers resume building, mock interviews, soft-skills training and direct referrals to 100+ corporate hiring partners. Archer Infotech has trained 10,000+ students and placed 5,000+ since 2009.`,
    },
    {
      question: `Can I attend a free demo before enrolling?`,
      answer: `Yes. Free demo classes run for every course. Book one through the contact page or call +91 9850 678451, Monday to Saturday between 9 AM and 8 PM, and sit in before committing to a batch.`,
    },
  ];
  // Rich category content (overview paragraphs, career outcomes, FAQs)
  // — present for the 9 main categories; falls back to the legacy
  // minimal layout when not configured (e.g. bootcamps category).
  // P4-11.
  const rich = getCategoryContent(categorySlug);

  /**
   * Resolve declared groups to real courses. Anything in the category that no
   * group names still renders, in a trailing "More courses" group — so adding
   * a course to the data file can never silently drop it off the page.
   */
  const courseGroups = (() => {
    if (!rich?.courseGroups?.length) return null;
    const bySlug = new Map(categoryCourses.map((c) => [c.slug, c]));
    const claimed = new Set<string>();
    const groups = rich.courseGroups.map((g) => {
      const courses = g.slugs
        .map((slug) => bySlug.get(slug))
        .filter((c) => c !== undefined);
      courses.forEach((c) => claimed.add(c.slug));
      return { ...g, courses };
    });
    const leftover = categoryCourses.filter((c) => !claimed.has(c.slug));
    if (leftover.length > 0) {
      groups.push({ heading: "More courses", blurb: undefined, slugs: [], courses: leftover });
    }
    return groups.filter((g) => g.courses.length > 0);
  })();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Courses", url: "/courses" },
          { name: category.name, url: `/courses/${categorySlug}` },
        ]}
      />
      {/* CollectionPage + ItemList schema — feeds rich-result
          eligibility for category queries like "programming courses
          in Pune". Lists every course in the category as a structured
          item. P4-11. */}
      <CategoryCollectionJsonLd
        name={rich?.h1 ?? `${category.name} Training in Pune`}
        description={rich?.subhead ?? category.description}
        url={`/courses/${categorySlug}`}
        items={categoryCourses.map((c) => ({
          name: c.title,
          url:
            c.categorySlug === "bootcamps"
              ? `/bootcamps/${c.slug.replace("-bootcamp", "")}`
              : `/courses/${c.categorySlug}/${c.slug}`,
          description: c.shortDescription,
        }))}
      />

      {/* ───────── Hero, tinted with the category colour ───────── */}
      <section className="relative overflow-hidden gradient-hero text-white" style={catVar(categorySlug)}>
        <HeroBackdrop glow={false} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[var(--cat)] opacity-40 blur-3xl"
        />
        <div className="relative container mx-auto px-4 pt-10 pb-16 md:pt-12 md:pb-20">
          <Breadcrumbs
            variant="light"
            items={[{ name: "Courses", href: "/courses" }, { name: category.name }]}
          />
          <div className="mt-6 grid lg:grid-cols-[1.4fr_1fr] gap-12 items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white/90 mb-6">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--cat)]">
                  <CategoryIcon className="h-3 w-3 text-white" aria-hidden="true" />
                </span>
                {categoryTheme(categorySlug).family} · {categoryCourses.length} course{categoryCourses.length === 1 ? "" : "s"}
              </p>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] mb-5 text-balance">
                {rich?.h1 ?? `${category.name} Training in Pune`}
              </h1>
              {/* Variant-rich subhead — naturally weaves the four
                  head-keyword variants (training in H1; courses, classes,
                  institute here) so every category page picks up keyword
                  surface area without keyword stuffing. P4-06. */}
              <p className="text-base md:text-lg text-white/85 mb-3 leading-snug">
                {rich?.subhead ??
                  `Explore ${category.name.toLowerCase()} courses, classes and specialisation tracks at the Archer Infotech institute in Kothrud, Pune.`}
              </p>
              {category.description && (
                <p className="text-lg text-white/75">{category.description}</p>
              )}
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <a href="#category-courses" className={heroPrimaryButton}>
                  See the {categoryCourses.length} course{categoryCourses.length === 1 ? "" : "s"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link href="/contact" prefetch={false} className={heroSecondaryButton}>
                  Book a free demo
                </Link>
              </div>
              <LastUpdated iso={COURSE_LAST_REVIEWED} className="mt-6 text-xs md:text-sm text-white/60 [&_time]:text-white/90" />
            </div>

            {/* Quick list of the courses in this category. */}
            {categoryCourses.length > 0 && (
              <div className="hidden lg:block">
                <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm shadow-2xl">
                  <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-white/80">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cat)] ring-2 ring-white/60" />
                    In this category
                  </p>
                  <ul className="space-y-2">
                    {categoryCourses.slice(0, 7).map((c) => (
                      <li key={c.id}>
                        <Link
                          href={
                            c.categorySlug === "bootcamps"
                              ? `/bootcamps/${c.slug.replace("-bootcamp", "")}`
                              : `/courses/${c.categorySlug}/${c.slug}`
                          }
                          className="group flex items-center justify-between gap-3 rounded-xl bg-white/[0.06] px-4 py-2.5 text-sm transition-colors hover:bg-white/[0.12]"
                        >
                          <span className="truncate">{c.shortTitle || c.title}</span>
                          <span className="shrink-0 text-xs text-white/60">{c.duration}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {categoryCourses.length > 7 && (
                    <a href="#category-courses" className="mt-3 inline-block text-sm font-semibold text-secondary-bright">
                      +{categoryCourses.length - 7} more →
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Opening summary — the category's first overview paragraph, lifted
          into the definitive-answer block so the page leads with a
          self-contained answer. P-05. Audit 2026-08-07. */}
      {(rich?.paragraphs?.[0] || categoryCourses.length > 0) && (
        <DefinitiveAnswer eyebrow={`${category.name} at Archer Infotech, in short`} variant="feature">
          {rich?.paragraphs?.[0] ??
            `Archer Infotech runs ${categoryCourses.length} ${category.name} ${
              categoryCourses.length === 1 ? "course" : "courses"
            } from its Kothrud centre in Pune — ${categoryCourses
              .map((c) => c.shortTitle || c.title)
              .join(", ")}. ${category.description ?? ""} Every track runs in weekday, weekend and live-online batches, and includes certification and placement assistance.`}
        </DefinitiveAnswer>
      )}

      {/* Courses — moved up to sit right after the summary: it is what a
          visitor on a category page came for. */}
      <section
        id="category-courses"
        className="py-14 md:py-20 bg-muted/40 border-y scroll-mt-24"
        style={catVar(categorySlug)}
      >
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-10">
            <div>
              <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--cat)] mb-3">
                The courses
              </p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                {category.name} Courses ({categoryCourses.length})
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              View all categories <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Grouped when the category declares courseGroups, otherwise one
              flat grid. Both paths render the same <CourseCard>, so the two
              layouts cannot drift apart. */}
          {courseGroups ? (
            <div className="space-y-14">
              {courseGroups.map((group) => (
                <div key={group.heading}>
                  <h3 className="flex items-center gap-3 text-xl md:text-2xl font-bold mb-1">
                    <span aria-hidden="true" className="h-7 w-1.5 rounded-full bg-[var(--cat)]" />
                    {group.heading}
                  </h3>
                  {group.blurb && (
                    <p className="text-muted-foreground mb-6 max-w-3xl pl-[1.125rem]">{group.blurb}</p>
                  )}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {group.courses.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {categoryCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Long-form category overview — only renders when rich content
          is configured for this slug. Pushes category page word count
          past the 800-word spec floor. P4-11. */}
      {rich && rich.paragraphs.length > 0 && (
        <section
          aria-labelledby="category-overview-heading"
          className="py-16 md:py-20"
          style={catVar(categorySlug)}
        >
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.6fr] gap-10 lg:gap-16">
              <div className="lg:sticky lg:top-28 self-start">
                <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--cat)] mb-3">
                  Overview
                </p>
                <h2
                  id="category-overview-heading"
                  className="text-3xl md:text-4xl font-bold tracking-tight"
                >
                  {category.name} at Archer Infotech, Pune
                </h2>
                <span aria-hidden="true" className="mt-5 block h-1.5 w-16 rounded-full bg-[var(--cat)]" />
              </div>
              <div className="space-y-5 text-muted-foreground leading-relaxed text-base md:text-lg">
                {rich.paragraphs.slice(1).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Structured sections — question-shaped H2s with a lead answer, an
          optional list and an optional diagram. Separate from `paragraphs`
          above because answer engines lift a heading plus its first sentence,
          which a flat prose run cannot express. */}
      {rich?.sections?.length ? (
        <section className="py-16 md:py-20 bg-muted/40 border-y" style={catVar(categorySlug)}>
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto space-y-6">
              {rich.sections.map((sec) => (
                <div
                  key={sec.id}
                  id={sec.id}
                  className="relative scroll-mt-24 overflow-hidden rounded-2xl border bg-background p-6 md:p-8 shadow-sm"
                >
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-[var(--cat)]" />
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
                    {sec.heading}
                  </h2>
                  {sec.lead && (
                    <p className="text-base md:text-lg text-foreground/90 leading-relaxed mb-4">
                      {sec.lead}
                    </p>
                  )}
                  {sec.body?.map((para, i) => (
                    <p
                      key={i}
                      className="text-base md:text-lg text-muted-foreground leading-relaxed mb-4"
                    >
                      {para}
                    </p>
                  ))}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {sec.bullets.map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-base text-muted-foreground"
                        >
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--cat)]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {sec.figure && (
                    <figure className="mt-6">
                      <picture>
                        <source
                          srcSet={sec.figure.src.replace(/\.webp$/, ".avif")}
                          type="image/avif"
                        />
                        <img
                          src={sec.figure.src}
                          alt={sec.figure.alt}
                          width={sec.figure.width}
                          height={sec.figure.height}
                          loading="lazy"
                          decoding="async"
                          className="w-full rounded-xl border shadow-sm"
                        />
                      </picture>
                      {sec.figure.caption && (
                        <figcaption className="mt-3 text-sm text-muted-foreground">
                          {sec.figure.caption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Career Outcomes — typical roles the category leads to. Cards
          carry attributed salary bands per the P8-09 source-attribution
          discipline. P4-11. */}
      {rich && rich.careerOutcomes.length > 0 && (
        <section
          aria-labelledby="category-careers-heading"
          className="py-16 md:py-20"
          style={catVar(categorySlug)}
        >
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto mb-10">
              <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--cat)] mb-3">
                Career Outcomes
              </p>
              <h2
                id="category-careers-heading"
                className="text-3xl md:text-4xl font-bold mb-3"
              >
                Where {category.name} courses lead at Pune IT companies
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Typical roles Archer Infotech alumni take after completing
                a {category.name} programme, with fresher salary bands
                from placement-team data (last 12 months of offers).
                Actual offers depend on role, company tier, and prior
                experience.
              </p>
            </div>

            <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 list-none p-0 max-w-5xl mx-auto">
              {rich.careerOutcomes.map((c) => (
                <li
                  key={c.role}
                  className="relative overflow-hidden rounded-2xl border border-border bg-background p-6 flex flex-col shadow-sm transition-all duration-300 hover:shadow-lg motion-safe:hover:-translate-y-0.5"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[var(--cat)]" />
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--cat)]">
                    <Briefcase className="h-4 w-4" aria-hidden="true" />
                    Role
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {c.role}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-grow">
                    {c.description}
                  </p>
                  {c.band && (
                    <div className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--cat)]/10 px-3 py-1 text-sm font-semibold text-[var(--cat)]">
                      <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                      {c.band.replace(/^₹/, "")}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* DevOps outcome push — surface cluster spokes (guides,
          compares, tools) on the category hub so the topic-cluster
          link graph compounds. Currently scoped to cloud-devops /
          cloud-certifications where KPI data showed 134 impressions
          / 0 clicks at depth-of-funnel positions 55-91. Renders
          nothing on categories without a curated cluster beyond the
          two universal tools. */}
      {(() => {
        const assets = getRelatedAssetsForCategory(categorySlug);
        if (assets.length <= 2) return null; // tools-only = skip
        const iconFor = (t: "tool" | "compare" | "guide") =>
          t === "tool" ? Calculator : t === "compare" ? Scale : ListChecks;
        const labelFor = (t: "tool" | "compare" | "guide") =>
          t === "tool" ? "Tool" : t === "compare" ? "Comparison" : "Guide";
        return (
          <section className="py-14 md:py-16 border-y bg-muted/40">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold mb-2">
                  Plan your {category.name} path
                </h2>
                <p className="text-muted-foreground">
                  Comparisons, salary tools, and hands-on guides that pair
                  with {category.name.toLowerCase()} courses at Archer Infotech.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
                {assets.map((a) => {
                  const Icon = iconFor(a.type);
                  return (
                    <Link
                      key={a.href}
                      href={a.href}
                      className={`group relative flex items-start gap-3 overflow-hidden rounded-xl border p-4 bg-background transition-all hover:-translate-y-0.5 hover:shadow-md`}
                    >
                      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${a.type === "tool" ? "bg-secondary" : a.type === "compare" ? "bg-accent" : "bg-primary"}`} />
                      <span className={`flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${a.type === "tool" ? "bg-secondary/10 text-secondary" : a.type === "compare" ? "bg-accent/15 text-accent" : "bg-primary/10 text-primary"}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="flex-grow">
                        <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">
                          {labelFor(a.type)}
                        </span>
                        <span className="block font-medium text-foreground group-hover:text-primary transition-colors mt-0.5 text-sm">
                          {a.title}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}

      {/* Category-level FAQs — paired with FAQPage JSON-LD via the
          existing FaqSection component. AI engines lift these
          verbatim. P4-11 + P8-08. */}
      {/* Falls back to a data-derived FAQ when a category has no rich content
          authored yet. Three hubs (salesforce, testing-qa, bootcamps) had no
          FAQ, no question headings and no FAQPage payload at all, and were the
          site's only remaining thin pages. Every answer below is built from
          the catalogue itself — course names, counts, the canonical fee band
          and the standard batch modes — so it cannot drift from what is
          actually offered. Audit 2026-08-09. */}
      {rich && rich.faqs.length === 0 && categoryCourses.length > 0 && (
        <FaqSection
          heading={`${category.name} courses — Frequently Asked Questions`}
          items={derivedCategoryFaqs}
          variant="tiles"
        />
      )}
      {!rich && categoryCourses.length > 0 && (
        <FaqSection
          heading={`${category.name} courses — Frequently Asked Questions`}
          items={derivedCategoryFaqs}
          variant="tiles"
        />
      )}

      {rich && rich.faqs.length > 0 && (
        <FaqSection
          heading={`${category.name} courses — Frequently Asked Questions`}
          intro={`The most-asked questions about Archer Infotech's ${category.name.toLowerCase()} courses — choosing the right track, prerequisites, online vs offline, fees, and placement support.`}
          items={rich.faqs}
          variant="tiles"
        />
      )}

      {/* P5-17 — newsletter banner. */}
      {/* Outbound citations aggregated across every course in this category,
          deduped by href and capped so the block stays a citation list and
          not a link farm. Audit 2026-08-06. */}
      <SourceCitations
        heading="Curriculum references"
        intro={`Official documentation for the technologies taught across our ${category.name} courses.`}
        items={sourcesForTopics(
          categorySlug === "bootcamps"
            ? // Bootcamp slugs carry no technology token; cite the tracks the
              // bootcamps actually advertise (Web Dev, Python, AI/Data Science).
              ["python", "javascript", "data-science"]
            : categoryCourses.map((c) => c.slug),
        )}
        variant="cards"
      />

      <section className="py-8 bg-background border-t">
        <div className="container mx-auto px-4 max-w-3xl">
          <NewsletterSignupForm
            placement={`category:${category.slug}`}
            variant="banner"
            headline={`Pune ${category.name} hiring — monthly briefing`}
            subhead="Hiring updates, salary movements, and an employer spotlight every month. Free."
          />
        </div>
      </section>
    </>
  );
}
