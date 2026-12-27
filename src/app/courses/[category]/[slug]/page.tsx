import { Metadata } from "next";
import { catVar } from "@/lib/category-theme";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { CompanyTiles } from "@/components/common/company-tiles";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { LinkedinIcon } from "@/components/common/social-icons";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  ChevronLeft,
  Clock,
  BarChart,
  Users,
  CheckCircle,
  Award,
  Briefcase,
  GraduationCap,
  Phone,
  Calendar,
  Calculator,
  Scale,
  ListChecks,
  ArrowRight,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { PageEvent } from "@/components/analytics/page-event";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CourseJsonLd, FAQJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { FaqSection } from "@/components/seo/faq-section";
import { SourceCitations } from "@/components/seo/source-citations";
import { getCourseCitations } from "@/data/course-citations";
import { ReviewRibbon } from "@/components/seo/review-ribbon";
import { getCourseTestimonials } from "@/lib/actions/public-testimonials";
import { getCoursePlacements } from "@/lib/actions/public-placements";
import { CoursePlacementSlider } from "@/components/placements/course-placement-slider";
import { Star, Quote } from "lucide-react";
import { courses, getCourse, getCategory, getRelatedCourses } from "@/data/courses";
import { getTrainersForCourse } from "@/data/team";
import {
  siteConfig,
  MIN_COURSE_RATINGS_FOR_SCHEMA,
} from "@/data/site-config";
import { getDisplayRating } from "@/lib/reviews/rating";
import { resolveCourseMetaDescription } from "@/lib/seo/course-seo-description";
import {
  buildCourseDefinitiveAnswer,
  buildCourseDefinitiveAnswerEyebrow,
  buildCourseKeyTakeaway,
} from "@/lib/seo/course-definitive-answer";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { buildPageMetadata } from "@/lib/seo";
import { getNextBatchForCourse } from "@/lib/actions/public-batches";
import { getCourseRichContent } from "@/data/course-content";
import {
  RichCourseContentAboveFold,
  RichCourseContentBelowFold,
} from "@/components/courses/rich-course-content";
import Image from "next/image";
import { LastUpdated } from "@/components/seo/last-updated";
import { COURSE_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { RelatedReading } from "@/components/courses/related-reading";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import { VideoEmbed } from "@/components/seo/video-embed";
import { getCourseVideo } from "@/data/course-videos";
import { getRelatedBlogPosts } from "@/lib/actions/blog";
import { deriveCourseKeywords } from "@/lib/seo/course-keywords";
import { getRelatedAssetsForCourse } from "@/lib/seo/course-related-assets";
import { CounselorDialogLazy } from "@/components/common/counselor-dialog-lazy";
import { getCareerSkillsCourseBySlug } from "@/data/career-skills";
import { CareerSkillsCoursePage } from "@/components/courses/career-skills/career-skills-course-page";

interface CoursePageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  // Bootcamp-category courses are excluded: this route only redirects them to
  // /bootcamps/<slug>, so prerendering them produced build artefacts (title,
  // canonical, robots) for pages that are never served. Those artefacts were
  // misleading enough to read as duplicate indexable content during the
  // 2026-08-06 audit. The redirect still works for anyone hitting the URL —
  // it is just resolved at request time now.
  return courses
    .filter((course) => course.categorySlug !== "bootcamps")
    .map((course) => ({
      category: course.categorySlug,
      slug: course.slug,
    }));
}

export async function generateMetadata({
  params,
}: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourse(slug);

  if (!course) {
    return { title: "Course Not Found" };
  }

  // Canonical is built from the course's OWN category, never the requested one.
  // A course has exactly one home; see the category-mismatch redirect below.
  // Career & Employability Skills courses carry their own title/description
  // (no "with Placement" suffix: these courses make no placement claim).
  const careerSkills = getCareerSkillsCourseBySlug(slug);
  if (careerSkills) {
    return buildPageMetadata({
      title: careerSkills.seoTitle,
      description: careerSkills.metaDescription,
      path: `/courses/${course.categorySlug}/${slug}`,
      lastModified: course.lastReviewed ?? COURSE_LAST_REVIEWED,
    });
  }

  return buildPageMetadata({
    title: course.seoTitle ?? `${course.title} Training in Pune with Placement`,
    // Composed from the course's real duration/mode/EMI fields rather than
    // `course.description`, which is hero marketing copy — see
    // lib/seo/course-seo-description.ts for why.
    description: resolveCourseMetaDescription(course),
    path: `/courses/${course.categorySlug}/${slug}`,
    lastModified: COURSE_LAST_REVIEWED,
  });
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { category: categorySlug, slug } = await params;
  const course = getCourse(slug);
  const category = getCategory(categorySlug);

  if (!course || !category) {
    notFound();
  }

  // Bootcamp-category courses live at /bootcamps/<slug>; this route is the
  // legacy path and only redirects.
  //
  // permanentRedirect (308), not redirect (307). `redirect()` issues a
  // TEMPORARY 307, which tells Google to keep the old URL indexed and NOT to
  // consolidate signals onto the destination — so both URLs stayed eligible
  // to rank against each other. sitemap.ts has described these as "301" since
  // they were added, so permanent was always the intent; the helper simply
  // did not match it. Fixed 2026-08-06.
  if (course.categorySlug === "bootcamps") {
    const bootcampSlug = course.slug.replace("-bootcamp", "");
    permanentRedirect(`/bootcamps/${bootcampSlug}`);
  }

  // Category-mismatch guard. `getCourse()` resolves by slug alone and
  // `getCategory()` only checks that the category exists, so ANY valid
  // category paired with ANY valid course rendered a full 200 page — 12
  // categories x 51 courses = 612 crawlable URLs for 51 real pages, each
  // self-canonicalising to whatever category the crawler happened to request.
  // GSC flagged the first casualty on 2026-08-05:
  //   /courses/cloud-devops/aws-solutions-architect-training-in-pune
  // as "Duplicate, Google chose different canonical than user" against the
  // real page under /courses/cloud-certifications/. No internal link or
  // sitemap entry ever produced the bad URL (every link builds from
  // `course.categorySlug`), so these are externally discovered or guessed —
  // which means the shape has to be closed at the route, not at the links.
  //
  // 308, matching the bootcamp redirect above: permanent, so Google drops the
  // duplicate and consolidates its signals onto the real page.
  if (categorySlug !== course.categorySlug) {
    permanentRedirect(`/courses/${course.categorySlug}/${slug}`);
  }

  // The two Career & Employability Skills courses have their own template:
  // curriculum hours, sample lessons, assessment rubric, and no placement,
  // rating or fee claims borrowed from the technical tracks.
  const careerSkills = getCareerSkillsCourseBySlug(slug);
  if (careerSkills) {
    const batch = await getNextBatchForCourse(slug);
    return (
      <CareerSkillsCoursePage
        course={careerSkills}
        lastReviewed={course.lastReviewed ?? COURSE_LAST_REVIEWED}
        nextBatch={batch}
      />
    );
  }

  const nextBatch = await getNextBatchForCourse(slug);
  const nextBatchDateLabel = nextBatch
    ? new Date(nextBatch.startDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const trainers = getTrainersForCourse(slug);
  const rich = getCourseRichContent(slug);
  // Per-course editorial date when this course had its own refresh, else the
  // shared constant. Resolved once so `dateModified` and the visible
  // "Curriculum last reviewed" stamp cannot drift apart.
  const lastReviewed = course.lastReviewed ?? COURSE_LAST_REVIEWED;
  // Prefer the long-form FAQ when available — feeds both visible accordion
  // and FAQPage schema so AI engines and Google see the same questions.
  const effectiveFaqs = rich?.faqs ?? course.faqs;

  // "Related reading" — find up to 3 blog posts whose tags or category
  // overlap with this course's keyword footprint. Builds course → blog
  // internal-link chains. P5-28.
  const relatedKeywords = deriveCourseKeywords(slug, course.category);
  const relatedReading = await getRelatedBlogPosts(relatedKeywords, 3);

  // P7-33 — course-matched testimonials feed both the visible
  // "Student feedback" panel below and the per-course aggregateRating +
  // review[] block inside CourseJsonLd above.
  //
  // The schema rating is withheld below MIN_COURSE_RATINGS_FOR_SCHEMA. The
  // old threshold was 1, which put a spotless `ratingValue: 5,
  // ratingCount: 1` on six course pages — Java, Python, JavaScript, MERN,
  // .NET Full Stack and React. A perfect score off a single review is the
  // exact pattern review-snippet guidance treats as manufactured, and the
  // penalty lands on the domain, not the snippet. The visible testimonial
  // panel still renders from one card; only the machine-readable claim
  // waits for a real distribution.
  const orgRating = await getDisplayRating();
  const courseTestimonials = await getCourseTestimonials(course.slug, course.title);
  // Ranked, this course first. Returns [] while the placement record is
  // switched off, so the strip simply does not render.
  const coursePlacements = await getCoursePlacements(
    course.title,
    course.categorySlug,
  );
  const courseAggregateRating =
    courseTestimonials.length >= MIN_COURSE_RATINGS_FOR_SCHEMA
      ? {
          ratingValue:
            Math.round(
              (courseTestimonials.reduce(
                (sum, t) => sum + (t.rating ?? 5),
                0,
              ) /
                courseTestimonials.length) *
                10,
            ) / 10,
          ratingCount: courseTestimonials.length,
        }
      : undefined;
  /**
   * THE INVARIANT: reviews and aggregateRating are emitted together or not
   * at all.
   *
   * Google errors with "Multiple reviews without aggregateRating object" when
   * a page carries two or more Review objects and no aggregate. That is
   * exactly what happened here — Search Console flagged 22 items, traced to
   * this file: the rating above is gated behind MIN_COURSE_RATINGS_FOR_SCHEMA
   * while the reviews below were emitted unconditionally.
   *
   * Tying them to the same gate closes the whole error class. Below the
   * threshold the page still SHOWS its testimonials to readers — only the
   * markup is withheld, because a rating drawn from fewer than five opinions
   * is not a rating (see MIN_COURSE_RATINGS_FOR_SCHEMA) and a lone Review
   * without an aggregate earns no rich result to pay for the risk.
   */
  const courseReviewsForSchema = courseAggregateRating
    ? courseTestimonials.slice(0, 5).map((t) => ({
        id: t.id,
        authorName: t.name,
        authorRole: t.role,
        body: t.content,
        rating: t.rating ?? 5,
      }))
    : [];

  return (
    <>
      <PageEvent
        event="course_page_viewed"
        properties={{
          category_slug: categorySlug,
          course_slug: slug,
          course_title: course.title,
          course_category: course.category,
        }}
      />

      {/* Schema.org Structured Data */}
      <CourseJsonLd
        name={course.title}
        description={course.description}
        /* Same array the visible Sources block renders, so a reader and a
           crawler are shown the same list. */
        citations={getCourseCitations(slug)}
        duration={course.duration}
        url={`/courses/${categorySlug}/${slug}`}
        category={course.category}
        nextBatchStartDate={nextBatch ? new Date(nextBatch.startDate).toISOString() : undefined}
        nextBatchMode={nextBatch?.mode === "online" ? "online" : nextBatch ? "offline" : undefined}
        dateModified={lastReviewed}
        educationalLevel={course.level}
        teaches={course.highlights}
        coursePrerequisites={course.prerequisites}
        educationalCredentialAwarded={course.certifications}
        /* The curriculum as structure, not just prose — module order and
           topics, sourced from the same array the page renders. */
        syllabusSections={rich?.curriculum.map((module) => ({
          title: module.title,
          topics: module.topics,
        }))}
        aggregateRating={courseAggregateRating}
        reviews={courseReviewsForSchema}
      />
      <FAQJsonLd faqs={effectiveFaqs} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Courses", url: "/courses" },
          { name: category.name, url: `/courses/${categorySlug}` },
          { name: course.title, url: `/courses/${categorySlug}/${slug}` },
        ]}
      />

      {/*
        Semantic structure: the course detail page is a single article. Layout
        already wraps {children} in <main>, so we wrap the page-level visible
        content in <article> and use <header> for the hero (rather than a
        generic <section>) so screen readers, Googlebot, and AI crawlers see a
        clean Article > Header > body. Related Courses sits OUTSIDE the article
        because it's sibling navigation, not part of the article content.
        Pillar 3 P3-09.
      */}
      <article aria-labelledby="course-title" style={catVar(categorySlug)}>
      {/* Hero / article header — tinted with the category colour. */}
      <header className="relative overflow-hidden gradient-hero text-white">
        <HeroBackdrop glow={false} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-[var(--cat)] opacity-40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-secondary opacity-15 blur-3xl"
        />
        <div className="relative container mx-auto px-4 py-10 md:py-14">
          <Breadcrumbs
            variant="light"
            items={[
              { name: "Courses", href: "/courses" },
              { name: category.name, href: `/courses/${categorySlug}` },
              { name: course.title },
            ]}
          />
          <Link
            href={`/courses/${categorySlug}`}
            className="inline-flex items-center text-white/80 hover:text-white mb-4 transition-colors"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to {category.name}
          </Link>

          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <div className="flex flex-wrap gap-2 mb-4">
                <Link href={`/courses/${categorySlug}`}>
                  <Badge className="bg-[var(--cat)] text-white ring-1 ring-white/30 hover:brightness-110">{course.category}</Badge>
                </Link>
                {course.isPopular && (
                  <Badge className="bg-secondary text-secondary-foreground">
                    Popular
                  </Badge>
                )}
                {course.isFeatured && (
                  <Badge className="bg-white text-primary">Featured</Badge>
                )}
              </div>
              <h1
                id="course-title"
                className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] mb-4 text-balance"
              >
                {course.heroHeading ?? `${course.title} Training in Pune with Placement`}
              </h1>
              {/* Variant-rich subheading so every course page naturally
                  carries all four head-keyword variants — "training" (in
                  the H1 above), "course" (in the description below),
                  "classes" (here), "institute" (here). Applies to all 42
                  course pages from a single template edit. P4-06. */}
              <p className="text-base md:text-lg text-white/85 mb-3 leading-snug">
                Pune&apos;s trusted{" "}
                <strong className="font-semibold text-white">
                  {course.shortTitle}
                </strong>{" "}
                classes at the Archer Infotech institute, Kothrud — weekday,
                weekend and online batches with placement assistance.
              </p>
              {nextBatchDateLabel && (
                <div className="inline-flex items-center gap-2 bg-secondary/15 text-white border border-secondary/40 rounded-full px-4 py-1.5 text-sm mb-4">
                  <Calendar className="h-4 w-4 text-secondary" />
                  <span>
                    Next batch starts: <strong className="font-semibold">{nextBatchDateLabel}</strong>
                    {nextBatch?.mode && ` (${nextBatch.mode === "online" ? "Online" : "Classroom"})`}
                  </span>
                </div>
              )}
              <p className="text-lg text-white/80 mb-4">{course.description}</p>
              {/* P7-33 — trust ribbon: verified GBP rating from site-config,
                  routes to /testimonials. Visible signal that pairs with
                  the per-course aggregateRating in CourseJsonLd. */}
              <ReviewRibbon variant="light" className="mb-4" />
              {/* Trust-numbers strip — surfaces the same proof competitors
                  lead with (students trained, placed, placement rate, years)
                  using the canonical site-config stats. Pairs with the
                  ReviewRibbon above so the hero carries rating + scale, the
                  two signals every page-1 Pune institute foregrounds. */}
              <dl className="mb-6 grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[
                  { value: siteConfig.stats.studentsTrained, label: "Trained" },
                  { value: siteConfig.stats.studentsPlaced, label: "Placed" },
                  { value: siteConfig.stats.placementRate, label: "Placement rate" },
                  // Course-specific batch count (e.g. Java batches run) when set.
                  ...(course.batchesCompleted
                    ? [{ value: course.batchesCompleted, label: "Batches" }]
                    : []),
                  { value: `Since ${siteConfig.foundingYear}`, label: "17+ years" },
                ].map((stat) => (
                  <div key={stat.label} className="flex flex-col rounded-xl border border-white/10 bg-white/[0.07] px-3 py-2.5">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="text-lg md:text-xl font-bold leading-none">
                      {stat.value}
                    </dd>
                    <span className="text-xs text-white/70 mt-1">{stat.label}</span>
                  </div>
                ))}
              </dl>
              {/* The placement rate is a measured figure with a condition
                  attached. The condition travels with it — see
                  siteConfig.stats.placementRateBasis. */}
              <p className="-mt-3 mb-6 text-xs text-white/60">
                Placement rate measured {siteConfig.stats.placementRateBasis}.
              </p>
              {/* Outcome + financing pills — salary proof and EMI, the two
                  desire/affordability levers competitors foreground. Each
                  renders only when the course carries a real, verified value
                  (see courses.ts); never synthesised. */}
              {(course.highestPackageLpa ||
                course.avgPackageThisYearLpa ||
                course.emiAvailable) && (
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  {course.highestPackageLpa && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/20 border border-secondary/40 px-3 py-1.5 text-sm font-medium">
                      <TrendingUp className="h-4 w-4 text-secondary" />
                      Highest package ₹{course.highestPackageLpa} LPA
                    </span>
                  )}
                  {course.avgPackageThisYearLpa && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium">
                      Avg this year ₹{course.avgPackageThisYearLpa} LPA
                    </span>
                  )}
                  {course.emiAvailable && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium">
                      <CreditCard className="h-4 w-4" />
                      EMI available
                    </span>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5">
                  <Clock className="h-4 w-4 text-secondary-bright" />
                  {course.duration}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5">
                  <BarChart className="h-4 w-4 text-secondary-bright" />
                  {course.level}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5">
                  <Users className="h-4 w-4 text-secondary-bright" />
                  {course.mode.join(" & ")}
                </span>
              </div>
              {/* Freshness signal — visible "Last updated" stamp paired
                  with dateModified in CourseJsonLd above. P3-18. */}
              <LastUpdated
                iso={lastReviewed}
                label="Curriculum last reviewed"
                className="mt-5 text-xs md:text-sm text-white/70 [&_time]:text-white/90"
              />
              {/* Visible counterpart to Course.reviewedBy in the JSON-LD.
                  A reviewer named only in markup is a claim a reader cannot
                  see or check; Google's own guidance is that the credit
                  should be on the page. Links to his profile so it resolves
                  to a person rather than a name. */}
              <p className="mt-1 text-xs md:text-sm text-white/70">
                Reviewed by{" "}
                <Link
                  href="/trainers/yogesh-patil"
                  className="underline underline-offset-2 hover:text-white"
                >
                  Yogesh Patil
                </Link>
                , Founder &amp; Director
              </p>
            </div>
            {/* Enquiry Card */}
            <div className="overflow-hidden rounded-2xl bg-white text-foreground shadow-2xl lg:sticky lg:top-24">
              <div className="h-1.5 bg-gradient-to-r from-[var(--cat)] via-secondary to-accent" aria-hidden="true" />
              <div className="p-6">
              {/* Not a heading: this is a CTA widget, not a section of the
                  document. As an <h3> directly under the page <h1> it created
                  the only heading-level skip on the page (h1 -> h3). Rendered
                  as a styled <p> so the visual is unchanged and the outline
                  goes h1 -> h2. */}
              <p className="font-bold text-xl mb-2">Interested in this course?</p>
              <p className="text-muted-foreground text-sm mb-4">
                Get in touch with us to learn more about the curriculum, batch
                timings, and fees.
              </p>
              <div className="space-y-3">
                <TrackedLink
                  href="/contact"
                  className="block w-full text-center bg-secondary text-secondary-foreground py-3 rounded-lg font-semibold shadow-md hover:bg-secondary/90 transition-colors"
                  event="course_enquiry_clicked"
                  properties={{
                    category_slug: categorySlug,
                    course_slug: slug,
                    course_title: course.title,
                    location: "course_hero_card",
                  }}
                >
                  Enquire Now
                </TrackedLink>
                <TrackedAnchor
                  href={`tel:${siteConfig.contact.phone}`}
                  className="flex items-center justify-center gap-2 w-full border py-3 rounded-lg font-medium hover:bg-muted transition-colors"
                  event="contact_method_clicked"
                  properties={{
                    method: "phone",
                    location: "course_hero_card",
                    course_slug: slug,
                  }}
                >
                  <Phone className="h-4 w-4" />
                  {siteConfig.contact.phone}
                </TrackedAnchor>
                <CounselorDialogLazy
                  location="course_hero_card"
                  defaultCourse={course.title}
                  triggerLabel="Ask a Counsellor"
                  triggerClassName="flex items-center justify-center gap-2 w-full border py-3 rounded-lg font-medium hover:bg-muted transition-colors"
                />
              </div>
              <div className="mt-4 pt-4 border-t text-center text-sm text-muted-foreground">
                <p>Next batch starting soon!</p>
              </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Definitive answer — the quotable factual summary AI engines lift.
          Sits directly below the hero so the first body content a crawler
          reads is a self-contained answer, not marketing copy. This template
          was the only major one on the site missing the block (39 other
          routes had it); a third-party AEO/GEO audit flagged the omission
          four separate ways on 2026-08-09. Composed from the course's own
          duration/level/mode/module/role fields — see
          lib/seo/course-definitive-answer.ts. */}
      <DefinitiveAnswer
        eyebrow={buildCourseDefinitiveAnswerEyebrow(course)}
        keyTakeaway={buildCourseKeyTakeaway(course)}
        variant="feature"
      >
        {buildCourseDefinitiveAnswer(course, rich?.curriculum.length)}
      </DefinitiveAnswer>

      {/* Hiring-partner strip — the recruiter-logo row every page-1
          competitor (Kiran, Technogeeks, SevenMentor) leads with. We render
          partner names (logo assets aren't in the repo) in the same text
          treatment as the homepage CompaniesSection. Reinforces the
          placement claim with concrete, recognisable employer names right
          below the hero. Applies to all course pages from one template edit. */}
      <section aria-label="Companies that hire our students" className="border-y bg-muted/40 py-12">
        <div className="container mx-auto px-4">
          <p className="text-center text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--cat)] mb-2">
            Hiring partners
          </p>
          <p className="text-center text-xl md:text-2xl font-bold tracking-tight mb-8">
            Our {course.shortTitle} students get placed at
          </p>
          <CompanyTiles />
        </div>
      </section>

      {/* Course Content (article body) */}
      <section aria-label="Course details" className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          {rich ? (
            // Rich layout — split into a synchronous above-the-fold half
            // (intro + why-learn + who-for) and an async below-the-fold half
            // (curriculum onward) wrapped in <Suspense>. The Suspense
            // boundary lets Next/React flush the hero + above-fold in the
            // first response chunk; the heavy ~350 lines below stream after.
            // Course FAQ joins the same boundary so it streams too rather
            // than blocking initial paint.
            <>
              {/* P5-26 — course intro video. Lazy-loaded YouTube iframe +
                  VideoObject JSON-LD. Renders nothing when no video is
                  mapped for this slug (see src/data/course-videos.ts). */}
              {(() => {
                const courseVideo = getCourseVideo(slug);
                if (!courseVideo) return null;
                return (
                  <div className="container mx-auto px-4 max-w-3xl">
                    <VideoEmbed
                      youtubeId={courseVideo.youtubeId}
                      title={courseVideo.title}
                      description={courseVideo.description}
                      uploadDate={courseVideo.uploadDate}
                      duration={courseVideo.duration}
                      schemaId={`course-intro-${slug}`}
                      pagePath={`/courses/${categorySlug}/${slug}`}
                      includeSchema={false}
                    />
                    <div className="-mt-2 mb-8 text-center">
                      <Link
                        href={`/videos/${slug}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                      >
                        Watch this lesson on its dedicated video page
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })()}

              <RichCourseContentAboveFold rich={rich} courseName={course.title} />
              {/* No <Suspense> here. The boundary existed only because
                  RichCourseContentBelowFold was artificially async; these
                  pages are SSG, so it bought no streaming benefit and put
                  the entire course body — curriculum, fees, placement,
                  FAQ — after the footer in the raw HTML, behind a "Loading
                  course details…" placeholder. JS-executing crawlers coped;
                  the AI crawlers this site targets read raw HTML and did
                  not. See the note on RichCourseContentBelowFold. */}
              <>
                <RichCourseContentBelowFold
                  rich={rich}
                  courseName={course.shortTitle}
                />
                {/* FAQ from rich content — server-rendered, AI-citable.
                    Rendered through the shared FaqSection, the same component
                    the trainers and location pages use. The bespoke
                    <details> markup this replaces put each question inside a
                    <span> in a <summary>, so the page emitted FAQPage schema
                    for every question while having no question-shaped
                    headings at all, and each answer was a sibling of
                    <summary> rather than of a heading. FaqSection makes the
                    question a real <h3> with the answer immediately after it,
                    and leads with the direct answer sentence.
                    withSchema is off because this page already emits
                    FAQJsonLd from effectiveFaqs above — two FAQPage payloads
                    on one URL is a validation error. Audit 2026-08-17. */}
                {effectiveFaqs.length > 0 && (
                  <div className="mt-12">
                    <FaqSection
                      heading="Frequently Asked Questions"
                      items={effectiveFaqs}
                      anchorId="faqs"
                      withSchema={false}
                      variant="tiles"
                    />
                  </div>
                )}
              </>
            </>
          ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Course Highlights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-secondary" />
                    Course Highlights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid md:grid-cols-2 gap-3">
                    {course.highlights.map((highlight, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-accent shrink-0 mt-1" />
                        <span className="text-sm">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Curriculum */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-secondary" />
                    Course Curriculum
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion className="w-full">
                    {course.modules.map((module, index) => (
                      <AccordionItem key={index} value={`module-${index}`}>
                        <AccordionTrigger className="hover:no-underline">
                          <span className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-medium">
                              {index + 1}
                            </span>
                            {module.title}
                          </span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="space-y-2 pl-11">
                            {module.topics.map((topic, topicIndex) => (
                              <li
                                key={topicIndex}
                                className="flex items-center gap-2 text-sm text-muted-foreground"
                              >
                                <span className="w-1.5 h-1.5 bg-secondary rounded-full" />
                                {topic}
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>

              {/* Projects */}
              {course.projects && course.projects.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-secondary" />
                      Projects You Will Build
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-5">
                      {course.projects.map((project, index) => (
                        <div
                          key={index}
                          className="rounded-lg border bg-muted/30 p-4"
                        >
                          <h3 className="font-semibold mb-2">
                            {project.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-3">
                            {project.description}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {project.skills.map((skill) => (
                              <Badge key={skill} variant="outline">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Target Audience */}
              {course.targetAudience && course.targetAudience.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-secondary" />
                      Who Can Join
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid md:grid-cols-2 gap-3">
                      {course.targetAudience.map((audience, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-accent shrink-0 mt-1" />
                          <span className="text-sm">{audience}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* FAQs */}
              {course.faqs.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Frequently Asked Questions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Accordion className="w-full">
                      {course.faqs.map((faq, index) => (
                        <AccordionItem key={index} value={`faq-${index}`}>
                          <AccordionTrigger className="text-left hover:no-underline">
                            {faq.question}
                          </AccordionTrigger>
                          <AccordionContent className="text-muted-foreground">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Prerequisites */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Prerequisites</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {course.prerequisites.map((prereq, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                        {prereq}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Tools & Technologies */}
              {course.tools && course.tools.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Tools & Technologies</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {course.tools.map((tool) => (
                        <Badge key={tool} variant="outline">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Career Opportunities */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-secondary" />
                    Career Opportunities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {course.careerOpportunities.map((career, index) => (
                      <Badge key={index} variant="outline">
                        {career}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Placement Support */}
              {course.placementSupport && course.placementSupport.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Placement Support</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {course.placementSupport.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-sm text-muted-foreground"
                        >
                          <CheckCircle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Certifications */}
              {course.certifications && course.certifications.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Award className="h-5 w-5 text-secondary" />
                      Certifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {course.certifications.map((cert, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-sm text-muted-foreground"
                        >
                          <Award className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                          {cert}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Training Modes */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Training Modes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {course.mode.includes("Offline") && (
                      <div className="group flex items-start gap-3 rounded-lg bg-muted p-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center transition-colors group-hover:bg-primary">
                          <Users className="h-5 w-5 text-primary transition-colors group-hover:text-primary-foreground" />
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">Classroom Training</h4>
                          <p className="text-xs text-muted-foreground">
                            In-person classes at our Pune center
                          </p>
                        </div>
                      </div>
                    )}
                    {course.mode.includes("Online") && (
                      <div className="group flex items-start gap-3 rounded-lg bg-muted p-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center transition-colors group-hover:bg-primary">
                          <BarChart className="h-5 w-5 text-primary transition-colors group-hover:text-primary-foreground" />
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">Online Training</h4>
                          <p className="text-xs text-muted-foreground">
                            Live virtual classes via Zoom/Meet
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          )}
        </div>
      </section>

      {/* Online-mode + registration strip — full-width CTA placed right
          after the course content/syllabus. Mirrors the /placements bottom
          strip styling (gradient-hero). Calls out that the course also runs
          in live online mode (only when course.mode actually includes
          "Online" — never a false claim) and drives registration/enquiry.
          Single insertion here applies to every course detail page. */}
      <section className="relative overflow-hidden py-16 md:py-20 gradient-hero text-white">
        <HeroBackdrop glow={false} />
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[var(--cat)] opacity-40 blur-3xl" />
        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            {course.mode.includes("Online")
              ? `Learn ${course.shortTitle} Online or at Our Pune Centre`
              : `Start Your ${course.shortTitle} Journey Today`}
          </h2>
          <p className="text-white/80 mb-6 max-w-2xl mx-auto">
            {course.mode.includes("Online")
              ? `Good news — ${course.shortTitle} is available in live online mode as well as classroom training at our Kothrud, Pune centre. Learn from anywhere with the same trainers, curriculum and placement assistance. Register now or send us your enquiry.`
              : `Join Archer Infotech and launch your IT career with expert trainers and placement assistance. Register now or send us your enquiry.`}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <TrackedLink
              href="/contact"
              className={heroPrimaryButton}
              event="course_enquiry_clicked"
              properties={{
                course_slug: slug,
                course_title: course.title,
                location: "course_online_strip",
                cta: "register_now",
              }}
            >
              Register Now
            </TrackedLink>
            <TrackedLink
              href="/contact"
              className={heroSecondaryButton}
              event="course_enquiry_clicked"
              properties={{
                course_slug: slug,
                course_title: course.title,
                location: "course_online_strip",
                cta: "enquire_now",
              }}
            >
              Enquire Now
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* Taught By — trainer attribution for E-E-A-T (Pillar 1 #18) */}
      {trainers.length > 0 && (
        <section className="py-14 md:py-16 border-t bg-muted/40">
          <div className="container mx-auto px-4">
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--cat)] mb-3">
              Your trainers
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
              Taught by {trainers.length === 1 ? "an Industry Expert" : "Industry Experts"}
            </h2>
            <p className="text-muted-foreground mb-8">
              Every batch is led by a working professional with years of MNC experience.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 list-none p-0">
              {trainers.map((trainer) => {
                const isFounder = trainer.id === "yogesh-patil";
                return (
                  <li key={trainer.id}>
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-background shadow-sm transition-all duration-300 hover:border-[var(--cat)]/40 hover:shadow-xl motion-safe:hover:-translate-y-1">
                      {/* Band in the track colour (amber for the founder). */}
                      <div className={`relative h-20 ${isFounder ? "bg-secondary" : "bg-[var(--cat)]"}`}>
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 opacity-[0.12]"
                          style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "18px 18px" }}
                        />
                        <span aria-hidden="true" className="absolute -right-8 -top-10 h-32 w-32 rounded-full border-[16px] border-white/15" />
                        {isFounder && (
                          <span className="absolute right-4 top-3 inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold text-white">
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            Founder
                          </span>
                        )}
                      </div>
                      <div className="relative -mt-12 flex flex-1 flex-col px-6 pb-6">
                        <div className="flex items-end justify-between gap-3">
                          {trainer.image ? (
                            <div className="relative h-24 w-24 overflow-hidden rounded-full bg-muted ring-4 ring-background shadow-md">
                              <Image
                                src={trainer.image}
                                alt={`${trainer.name}, ${trainer.role} at Archer Infotech, Pune`}
                                fill
                                className="object-cover object-top"
                                sizes="96px"
                              />
                            </div>
                          ) : (
                            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--cat)] text-2xl font-bold text-white ring-4 ring-background shadow-md">
                              {trainer.name.split(" ").map((n) => n[0]).join("")}
                            </div>
                          )}
                          {trainer.linkedin && (
                            <TrackedAnchor
                              href={trainer.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`${trainer.name} on LinkedIn`}
                              className="relative z-10 mb-1 flex h-9 w-9 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:border-[#0077B5] hover:text-[#0077B5]"
                              event="team_linkedin_clicked"
                              properties={{ member_name: trainer.name, location: "course_trainers", course_slug: slug }}
                            >
                              <LinkedinIcon className="h-4 w-4" />
                            </TrackedAnchor>
                          )}
                        </div>
                        <h3 className="mt-4 text-lg font-bold leading-tight">{trainer.name}</h3>
                        <p className="mt-1 text-sm font-medium text-secondary">{trainer.role}</p>
                        <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--cat)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--cat)]">
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          {trainer.experience} experience
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {trainer.expertise.slice(0, 3).map((skill) => (
                            <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                              {skill}
                            </span>
                          ))}
                          {trainer.expertise.length > 3 && (
                            <span className="rounded-full border border-dashed px-2.5 py-1 text-xs text-muted-foreground">
                              +{trainer.expertise.length - 3} more
                            </span>
                          )}
                        </div>
                        <Link
                          href={`/trainers/${trainer.id}`}
                          className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--cat)] after:absolute after:inset-0 after:content-['']"
                        >
                          View profile
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
      </article>

      {/* Related Courses — internal linking for discoverability + SEO */}
      {(() => {
        // Six, not four: curated `relatedSlugs` fill the first slots, and at
        // four they pushed out the same-category siblings that were some
        // pages' only internal links from indexed course pages.
        const related = getRelatedCourses(slug, 6);
        if (related.length === 0) return null;
        return (
          <section className="relative overflow-hidden py-16 md:py-20 border-t bg-muted/30" style={catVar(categorySlug)}>
            {/* Decoration: faint dot grid fading out, two soft colour glows,
                and a large outlined ring. All behind the content. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_65%)]"
              style={{ backgroundImage: "radial-gradient(oklch(0.33 0.08 250 / 0.25) 1px, transparent 1px)", backgroundSize: "20px 20px" }}
            />
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--cat)] opacity-[0.12] blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-secondary opacity-[0.10] blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute right-[8%] top-10 hidden h-40 w-40 rounded-full border-[18px] border-[var(--cat)]/10 lg:block" />

            <div className="relative container mx-auto px-4">
              <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="mb-3 inline-flex items-center gap-2 text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary">
                    <span className="h-px w-8 bg-secondary" aria-hidden="true" />
                    Keep exploring
                  </p>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">Related Courses</h2>
                  <p className="text-muted-foreground">
                    Students who joined {course.shortTitle} also explored these:
                  </p>
                </div>
                {/* Colour key for the tracks in this list. */}
                <ul className="flex flex-wrap gap-2 list-none p-0" aria-label="Tracks in this list">
                  {[...new Map(related.map((r) => [r.categorySlug, r.category])).entries()].map(([cs, cn]) => (
                    <li
                      key={cs}
                      style={catVar(cs)}
                      className="inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-foreground/70 backdrop-blur-sm"
                    >
                      <span className="h-2 w-2 rounded-full bg-[var(--cat)]" aria-hidden="true" />
                      {cn}
                    </li>
                  ))}
                </ul>
              </div>
              {/* One panel, rows divided by hairlines — reads as a curated
                  list rather than a wall of cards. Two columns on desktop. */}
              {/* Gradient hairline frame: track colour → amber → teal. */}
              <div className="rounded-2xl bg-gradient-to-r from-[var(--cat)]/60 via-secondary/50 to-accent/60 p-px shadow-lg shadow-primary/5">
              <ul className="grid overflow-hidden rounded-[15px] bg-background md:grid-cols-2 list-none p-0 [&>li]:border-b md:[&>li:nth-child(odd)]:border-r [&>li:last-child]:border-b-0 md:[&>li:nth-last-child(2):nth-child(odd)]:border-b-0">
                {related.map((rc, ri) => {
                  const href =
                    rc.categorySlug === "bootcamps"
                      ? `/bootcamps/${rc.slug.replace("-bootcamp", "")}`
                      : `/courses/${rc.categorySlug}/${rc.slug}`;
                  return (
                    <li key={rc.id}>
                      <Link
                        href={href}
                        style={catVar(rc.categorySlug)}
                        className="group relative flex items-center gap-4 px-6 py-5 transition-colors hover:bg-[var(--cat)]/[0.04]"
                      >
                        {/* Track-colour rail that grows on hover. */}
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-4 left-0 w-1 rounded-r-full bg-[var(--cat)] opacity-60 transition-all duration-300 group-hover:inset-y-0 group-hover:opacity-100"
                        />
                        <span className="w-7 shrink-0 text-2xl font-bold tabular-nums text-[var(--cat)]/30 transition-colors group-hover:text-[var(--cat)]">
                          {String(ri + 1).padStart(2, "0")}
                        </span>
                        {(() => {
                          const RcIcon = CATEGORY_ICONS[getCategory(rc.categorySlug)?.icon ?? "Code"];
                          return (
                            <span
                              aria-hidden="true"
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--cat)]/10 text-[var(--cat)] transition-colors group-hover:bg-[var(--cat)] group-hover:text-white"
                            >
                              <RcIcon className="h-5 w-5" />
                            </span>
                          );
                        })()}
                        <span className="min-w-0 flex-1">
                          <h3 className="font-semibold leading-snug text-foreground transition-colors group-hover:text-[var(--cat)]">
                            {rc.title}
                          </h3>
                          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground/70">
                              <span className="h-2 w-2 rounded-full bg-[var(--cat)]" aria-hidden="true" />
                              {rc.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{rc.duration}</span>
                            <span aria-hidden="true">·</span>
                            <span>{rc.level}</span>
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-muted-foreground transition-all group-hover:border-[var(--cat)] group-hover:bg-[var(--cat)] group-hover:text-white"
                        >
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Outbound citations for the claims this page makes.
          These pages are the longest on the site and were the only major
          template with no citation block — every statement about a framework,
          an exam's structure or a salary band was an uncorroborated assertion.
          Renders nothing for a course with no mapped sources rather than
          padding the list to look complete. */}
      {(() => {
        const citations = getCourseCitations(slug);
        if (citations.length === 0) return null;
        return (
          <SourceCitations
            heading={`Sources behind this ${course.shortTitle} page`}
            intro="Every claim below links to the primary source that backs it — vendor documentation and official exam guides, not summaries of them."
            items={citations}
            variant="cards"
          />
        );
      })()}

      {/* Related reading — blog posts matched against course keywords.
          Renders nothing when no posts overlap. P5-28. */}
      <RelatedReading posts={relatedReading} courseTitle={course.shortTitle} />

      {/* Placement strip, this course's records first. Sits directly above
          the testimonials so the two social-proof blocks read together:
          where people ended up, then what they said about getting there. */}
      {coursePlacements.length > 0 && (
        <section className="border-t bg-background">
          <div className="container mx-auto px-4">
            <CoursePlacementSlider
              placements={coursePlacements}
              courseTitle={course.title}
            />
          </div>
        </section>
      )}

      {/* P7-33 — course-matched student feedback. Pairs with the
          aggregateRating + review[] block embedded in CourseJsonLd above
          so the visible signal and structured-data signal say the same
          thing. Renders nothing when no testimonials match. */}
      {courseTestimonials.length > 0 && (
        <section
          aria-labelledby="course-feedback-heading"
          className="py-14 md:py-16 bg-muted/40 border-t"
          style={catVar(categorySlug)}
        >
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-8">
              <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--cat)] mb-3">
                Student Feedback
              </p>
              <h2
                id="course-feedback-heading"
                className="text-2xl md:text-3xl font-bold mb-3"
              >
                What {course.shortTitle} students say
              </h2>
              <p className="text-muted-foreground text-sm">
                {courseTestimonials.length}{" "}
                published testimonial
                {courseTestimonials.length !== 1 && "s"} from{" "}
                {course.shortTitle} students, alongside our overall{" "}
                {orgRating.ratingValue.toFixed(1)}★ rating from{" "}
                {orgRating.ratingCount} Google reviews.{" "}
                <Link
                  href="/testimonials"
                  className="text-primary hover:underline font-medium"
                >
                  See all
                </Link>
                .
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
              {courseTestimonials.slice(0, 6).map((t, i) => {
                // Navy → amber → teal per card, as on the homepage.
                const tone = [
                  { band: "from-primary to-[oklch(0.42_0.1_262)]", ring: "ring-primary/25", avatar: "bg-primary", quote: "text-primary/40" },
                  { band: "from-secondary to-[oklch(0.5_0.17_45)]", ring: "ring-secondary/25", avatar: "bg-secondary", quote: "text-secondary/50" },
                  { band: "from-accent to-[oklch(0.48_0.1_200)]", ring: "ring-accent/25", avatar: "bg-accent", quote: "text-accent/50" },
                ][i % 3]!;
                const placedAt = [t.role, t.company].filter(Boolean).join(" — placed at ");
                return (
                  <article
                    key={t.id}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1"
                  >
                    <div className={`flex items-center justify-between gap-3 bg-gradient-to-r px-5 py-3 text-white ${tone.band}`}>
                      <span className="flex items-center gap-0.5" aria-label={`${t.rating ?? 5} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, si) => (
                          <Star
                            key={si}
                            aria-hidden="true"
                            className={`h-4 w-4 ${si < (t.rating ?? 5) ? "fill-white text-white" : "text-white/40"}`}
                          />
                        ))}
                      </span>
                      <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold">
                        {course.shortTitle} student
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <Quote className={`mb-3 h-8 w-8 shrink-0 transition-transform duration-500 motion-safe:group-hover:-rotate-6 ${tone.quote}`} aria-hidden="true" />
                      <p className="flex-grow text-[15px] text-foreground/85 leading-relaxed line-clamp-6 [overflow-wrap:anywhere]">
                        {t.content}
                      </p>
                      <div className="mt-5 flex items-center gap-3 border-t pt-4">
                        <span
                          aria-hidden="true"
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold uppercase text-white ring-4 ${tone.avatar} ${tone.ring}`}
                        >
                          {t.name.split(/\s+/).map((n) => n[0]).join("").slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-bold capitalize">{t.name}</div>
                          {placedAt && (
                            <div className="truncate text-xs text-muted-foreground">
                              {t.role ? placedAt : `Placed at ${t.company}`}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Related tools, comparisons & guides — contextual cross-link block
          that pulls in the salary calculator + roadmap + topic-matched
          /compare/* and /guides/* pages. Compounds internal-link authority
          for the new SEO assets and improves the research journey. */}
      {(() => {
        const assets = getRelatedAssetsForCourse(course.slug, course.categorySlug);
        if (assets.length === 0) return null;
        const iconFor = (t: "tool" | "compare" | "guide") =>
          t === "tool" ? Calculator : t === "compare" ? Scale : ListChecks;
        const labelFor = (t: "tool" | "compare" | "guide") =>
          t === "tool" ? "Tool" : t === "compare" ? "Comparison" : "Guide";
        return (
          <section className="py-14 md:py-16 border-t bg-muted/40">
            <div className="container mx-auto px-4">
              <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
                Plan your path
              </p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
                Related tools, comparisons & guides
              </h2>
              <p className="text-muted-foreground mb-8">
                Plan your {course.shortTitle} path — see salaries, compare with
                alternatives, and pick up the practical guides students use.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {assets.map((a) => {
                  const Icon = iconFor(a.type);
                  return (
                    <Link
                      key={a.href}
                      href={a.href}
                      className="group relative flex items-start gap-3 overflow-hidden rounded-xl border p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${a.type === "tool" ? "bg-secondary" : a.type === "compare" ? "bg-accent" : "bg-primary"}`} />
                      <span className={`flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${a.type === "tool" ? "bg-secondary/10 text-secondary" : a.type === "compare" ? "bg-accent/15 text-accent" : "bg-primary/10 text-primary"}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="flex-grow">
                        <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">
                          {labelFor(a.type)}
                        </span>
                        <span className="block font-semibold text-sm group-hover:text-primary transition-colors">
                          {a.title}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1 text-xs text-primary font-medium">
                          Open <ArrowRight className="h-3 w-3" />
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

      {/* P5-17 — newsletter banner. Positioned before the high-commitment
          CTA so the lower-commitment ask (free monthly briefing) catches
          considering-but-not-ready visitors. Source-tagged per course for
          analytics. Single insertion here applies to all ~45 course detail
          pages. */}
      <section className="py-8 bg-background border-t">
        <div className="container mx-auto px-4 max-w-3xl">
          <NewsletterSignupForm
            placement={`course-detail:${slug}`}
            variant="banner"
            headline={`${course.shortTitle} careers in Pune — monthly briefing`}
            subhead="Hiring updates, salary movements, and an employer spotlight every month. Free, unsubscribe anytime."
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden py-16 md:py-20 gradient-hero text-white" style={catVar(categorySlug)}>
        <HeroBackdrop glow={false} />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[var(--cat)] opacity-40 blur-3xl" />
        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Ready to Start Your {course.shortTitle} Journey?
          </h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto">
            Enroll now and take the first step towards a successful IT career.
            Our expert trainers and placement assistance will help you achieve
            your goals.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <TrackedLink
              href="/contact"
              className={heroPrimaryButton}
              event="course_enquiry_clicked"
              properties={{
                course_slug: slug,
                course_title: course.title,
                location: "course_bottom_cta",
              }}
            >
              Enquire Now
            </TrackedLink>
            <TrackedLink
              href="/batch-schedule"
              className={heroSecondaryButton}
              event="view_batch_schedule_clicked"
              properties={{
                course_slug: slug,
                course_title: course.title,
                location: "course_bottom_cta",
              }}
            >
              View Batch Schedule
            </TrackedLink>
            <CounselorDialogLazy
              location="course_bottom_cta"
              defaultCourse={course.title}
              triggerLabel="Ask a Counsellor"
              triggerClassName="inline-flex items-center justify-center gap-2 rounded-lg border border-secondary-bright/60 bg-white/5 px-6 py-3 font-semibold text-white transition-colors hover:bg-secondary hover:text-secondary-foreground"
            />
          </div>
        </div>
      </section>
    </>
  );
}
