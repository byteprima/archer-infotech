import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { CoursesFilter } from "@/components/courses/courses-filter";
import { buildPageMetadata } from "@/lib/seo";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { coursesFaqs } from "@/data/faqs";
import { categories, courses } from "@/data/courses";
import { audiences } from "@/data/audiences";
import { courseLocations } from "@/data/course-locations";
import { CategoryCollectionJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { COURSE_CATALOG_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopics } from "@/data/authoritative-sources";
import { LastUpdated } from "@/components/seo/last-updated";
import { siteConfig } from "@/data/site-config";
import { ArrowRight, BookOpen, Building2, GraduationCap, Layers, MapPin, Wallet } from "lucide-react";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { categoryTheme, catVar } from "@/lib/category-theme";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { SectionHeading } from "@/components/page/section-heading";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { StatBand } from "@/components/page/stat-band";

export const metadata: Metadata = buildPageMetadata({
  // Hub owns the high-intent commercial head term "IT courses in Pune"
  // with the modifiers users actually search (placement, fees). Individual
  // course pages target the long-tail; this page is the category-level net.
  title: "IT Training Courses in Pune with Placement & Fees",
  description: `Explore ${siteConfig.stats.courses} IT training courses in Pune with placement assistance — Java, Python, AWS, DevOps, Full Stack, Data Science & AI/ML. Fees from ₹15,000.`,
  path: "/courses",
  lastModified: COURSE_CATALOG_LAST_REVIEWED,
});

export default function CoursesPage() {
  // Track families for the hero legend: name, colour, course count, and
  // the first category in the family (the legend links jump to it).
  const families = (() => {
    const map = new Map<string, { family: string; color: string; count: number; firstSlug: string }>();
    for (const cat of categories) {
      const n = courses.filter((c) => c.categorySlug === cat.slug).length;
      if (n === 0) continue;
      const t = categoryTheme(cat.slug);
      const f = map.get(t.family);
      if (f) f.count += n;
      else map.set(t.family, { family: t.family, color: t.color, count: n, firstSlug: cat.slug });
    }
    return [...map.values()];
  })();

  return (
    <>
      {/* P8-04 wave 4 — CollectionPage of categories. The full server-rendered
          course list lives below the fold inside the existing courses-filter
          fallback; here we expose the *category* level so AI engines see
          /courses as a curated index of training tracks. */}
      <CategoryCollectionJsonLd
        name="IT Training Courses in Pune"
        description={`${siteConfig.stats.courses} classroom and online IT training courses in Pune across Programming, Full Stack, Cloud, Data and AI, Testing, and Database tracks.`}
        url="/courses"
        items={categories.map((cat) => ({
          name: cat.name,
          url: `/courses/${cat.slug}`,
          description: cat.description,
        }))}
      />

      {/* BreadcrumbList — site convention is a breadcrumb on every non-home
          page; the /courses hub was the one indexed surface still missing it.
          Gives Google a Home › Courses trail (eligible for breadcrumb rich
          results) and reinforces this page as the category root. */}
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Courses", url: "/courses" },
        ]}
      />

      {/* ───────────────────────── Hero ───────────────────────── */}
      <section className="relative overflow-hidden gradient-hero text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 pt-10 pb-24 md:pt-12 md:pb-32">
          <Breadcrumbs variant="light" items={[{ name: "Courses" }]} />
          <div className="mt-6 grid lg:grid-cols-[1.3fr_1fr] gap-12 items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white/90 mb-6">
                <GraduationCap className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
                Kothrud, Pune · classroom &amp; live online
              </p>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] mb-6 text-balance">
                IT Training Courses in Pune | {siteConfig.stats.courses} Programs with Placement Assistance
              </h1>
              <p className="text-lg text-white/80 max-w-2xl leading-relaxed">
                Explore our comprehensive range of industry-relevant IT courses.
                Learn from expert trainers and get placement assistance.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <a href="#all-courses-index" className={heroPrimaryButton}>
                  Browse all courses
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link href="/contact" prefetch={false} className={heroSecondaryButton}>
                  Help me choose
                </Link>
              </div>
              <LastUpdated
                iso={COURSE_CATALOG_LAST_REVIEWED}
                className="mt-6 text-xs md:text-sm text-white/60"
              />
            </div>

            {/* Track families — the colour legend used on every course card. */}
            <div className="hidden lg:block">
              <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm shadow-2xl">
                <p className="mb-4 text-sm font-semibold text-white/80">Pick a track family</p>
                <ul className="space-y-2.5">
                  {families.map((f) => (
                    <li key={f.family}>
                      <a
                        href={`#cat-${f.firstSlug}`}
                        className="group flex items-center gap-3 rounded-xl bg-white/[0.06] px-4 py-3 transition-colors hover:bg-white/[0.12]"
                      >
                        <span className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/60" style={{ background: f.color }} />
                        <span className="flex-1 font-medium">{f.family}</span>
                        <span className="text-sm text-white/60">{f.count} courses</span>
                        <ArrowRight className="h-4 w-4 text-white/50 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatBand
        label="The catalogue at a glance"
        stats={[
          { value: siteConfig.stats.courses, label: "IT courses", icon: BookOpen, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
          { value: String(siteConfig.stats.courseCategories), label: "Course categories", icon: Layers, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
          { value: "₹15,000", label: "Fees start from, EMI available", icon: Wallet, tone: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
          { value: siteConfig.stats.corporatePartners, label: "Hiring partners", icon: Building2, tone: "bg-primary/10 text-primary", bar: "bg-primary/70" },
        ]}
      />

      {/* Definitive Answer Paragraph — citation-friendly factual opening
          before the JS-hydrated filter. AI engines lift this when answering
          "IT courses Pune / Archer Infotech courses". P8-07. */}
      <div className="pt-6">
        <DefinitiveAnswer eyebrow="IT Training Courses at Archer Infotech, Pune">
          Archer Infotech offers {siteConfig.stats.courses} IT training courses across Programming
          (Java, Python, C, C++), Full Stack Development (Java Full Stack,
          MERN, Spring Boot, .NET), Cloud and DevOps (AWS, Azure, Kubernetes,
          Docker, Terraform), Data and AI (Data Science, Machine Learning,
          Generative AI, Power BI), Testing (Selenium, Manual Testing) and
          Database (MySQL, PostgreSQL, MongoDB). Most single-technology courses
          run 2–3 months, while full-stack tracks typically run 4–6 months,
          with weekday, weekend and online schedules starting at ₹15,000 with
          EMI plans. Every paid program includes
          lifetime LMS access, an industry-recognised certificate and
          placement assistance with 100+ corporate hiring partners — no
          separate placement fee.
        </DefinitiveAnswer>
      </div>

      {/* Server-rendered all-courses directory — grouped by category, every
          course gets a real <a href> in initial HTML. The CoursesFilter
          below is client-hydrated so Googlebot's first crawl pass sees only
          its fallback shell; explicit anchor links here pass PageRank from
          /courses (indexed) to every child course page immediately.
          Directly addresses the 2026-06-04 finding that 3 course pages
          (prompt-engineering, mongodb, oracle-database) were "Unknown to
          Google" despite indexed parent categories — discovery signal,
          not robots/canonical, was the missing piece. */}
      <section
        id="all-courses-index"
        aria-labelledby="all-courses-index-heading"
        className="py-16 md:py-20 scroll-mt-24"
      >
        <div className="container mx-auto px-4 max-w-6xl">
          <SectionHeading
            id="all-courses-index-heading"
            eyebrow="Course directory"
            title={`Browse all ${siteConfig.stats.courses} IT training courses`}
            intro="Quick directory of every course we run, grouped by track. Use the filter below for fees, duration and batch timings — or jump straight to any course."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
            {categories.map((cat) => {
              const catCourses = courses.filter((c) => c.categorySlug === cat.slug);
              if (catCourses.length === 0) return null;
              const Icon = CATEGORY_ICONS[cat.icon];
              const theme = categoryTheme(cat.slug);
              return (
                <div
                  key={cat.slug}
                  id={`cat-${cat.slug}`}
                  className="group scroll-mt-24 overflow-hidden rounded-2xl border bg-background shadow-sm transition-shadow hover:shadow-lg"
                  style={catVar(cat.slug)}
                >
                  <h3 className="relative">
                    <Link
                      href={cat.slug === "bootcamps" ? "/bootcamps" : `/courses/${cat.slug}`}
                      className="flex items-center gap-3 bg-[var(--cat)] px-5 py-4 text-white transition-[filter] hover:brightness-110"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-bold leading-tight">{cat.name}</span>
                        <span className="block text-xs font-medium text-white/75">
                          {theme.family} · {catCourses.length} course{catCourses.length === 1 ? "" : "s"}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </h3>
                  <ul className="divide-y text-sm list-none p-0">
                    {catCourses.map((c) => {
                      const href =
                        c.categorySlug === "bootcamps"
                          ? `/bootcamps/${c.slug.replace("-bootcamp", "")}`
                          : `/courses/${c.categorySlug}/${c.slug}`;
                      return (
                        <li key={c.id}>
                          <Link
                            href={href}
                            className="flex items-center gap-2 px-5 py-2.5 text-foreground/80 transition-colors hover:bg-muted/60 hover:text-[var(--cat)]"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--cat)] opacity-60" aria-hidden="true" />
                            {c.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Server-rendered directory of audience-intent landing pages
          (/courses/for/[audience]). Same discovery-signal rationale as the
          all-courses index above. */}
      <section
        aria-labelledby="courses-by-audience-heading"
        className="py-16 md:py-20 bg-muted/40 border-y"
      >
        <div className="container mx-auto px-4 max-w-6xl">
          <SectionHeading
            id="courses-by-audience-heading"
            eyebrow="Start where you are"
            title="Courses for your background"
            intro="Not sure where to start? Pick the path built for your situation — each one maps the right course and batch to where you are now."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {audiences.map((a, i) => (
              <Link
                key={a.slug}
                href={`/courses/for/${a.slug}`}
                className="group relative flex items-start gap-3 overflow-hidden rounded-xl border bg-background p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1 ${["bg-primary", "bg-secondary", "bg-accent"][i % 3]}`}
                />
                <span className="min-w-0 flex-1 pl-1">
                  <span className="block text-sm font-semibold group-hover:text-primary">{a.name}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{a.tagline}</span>
                </span>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Server-rendered directory of course × Pune-location landing pages
          (/courses/in/[slug]). Explicit anchors from the indexed /courses
          hub make them crawlable. */}
      <section aria-labelledby="courses-by-location-heading" className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <SectionHeading
            id="courses-by-location-heading"
            eyebrow="Near you"
            title="IT courses by Pune location"
            intro="Targeting a specific Pune IT hub — Hinjewadi, Baner, Kharadi, Kothrud and more? These pages map our flagship tracks to the companies hiring in each area."
          />
          <div className="flex flex-wrap gap-2.5">
            {courseLocations.map((c) => (
              <Link
                key={c.slug}
                href={`/courses/in/${c.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3.5 py-2 text-sm text-foreground/80 transition-colors hover:border-accent hover:bg-accent/10 hover:text-accent"
              >
                <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                {c.shortLabel}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/*
        Reserve vertical space for the client-side CoursesFilter (filter sidebar
        + course grid) so it doesn't snap into place after JS hydration.
        Empty Suspense fallback was causing /courses desktop CLS = 0.735 (failing).
        See SEO baselines/2026-05-07-psi/.
      */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="container mx-auto px-4 py-12 min-h-[1200px]"
          />
        }
      >
        <CoursesFilter />
      </Suspense>

      {/* FAQ block + FAQPage JSON-LD — broad PAA-style course questions,
          server-rendered so AI crawlers see the answers in initial HTML.
          P8-08. */}
      <FaqSection
        heading="IT Courses in Pune — FAQs"
        intro="Choosing the right course, fees, duration, online vs offline, certificates and placement support — answered."
        items={coursesFaqs}
        variant="tiles"
      />

      {/* Aggregated across the full catalogue — derived, not hand-curated,
          so it cannot drift from the courses actually offered. */}
      <SourceCitations
        heading="Curriculum references"
        intro="Official documentation and certification bodies behind the technologies we teach."
        items={sourcesForTopics(courses.map((c) => c.slug))}
        variant="cards"
      />
    </>
  );
}
