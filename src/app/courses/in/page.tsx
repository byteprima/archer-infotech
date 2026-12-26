import { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { PageEvent } from "@/components/analytics/page-event";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { BreadcrumbJsonLd, CategoryCollectionJsonLd } from "@/components/seo/json-ld";
import { LastUpdated } from "@/components/seo/last-updated";
import { courseLocations } from "@/data/course-locations";
import { getNeighbourhood } from "@/data/locations";
import { buildPageMetadata } from "@/lib/seo";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { SourceCitations } from "@/components/seo/source-citations";
import { sourcesForTopics } from "@/data/authoritative-sources";
import { FaqSection } from "@/components/seo/faq-section";
import { courseLocationsHubFaqs } from "@/data/hub-faqs";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { catVar } from "@/lib/category-theme";
import { courses } from "@/data/courses";

/** Course slug → category slug, so each link carries its track colour. */
const courseCategory = new Map(courses.map((c) => [c.slug, c.categorySlug]));

export const metadata: Metadata = buildPageMetadata({
  title: "IT Courses in Pune by Area — Hinjewadi, Baner, Kothrud & More",
  description:
    "Find Archer Infotech IT courses close to you — Java Full Stack, Python, DevOps, AWS, Data Science, MERN, Generative AI and Machine Learning training mapped to Hinjewadi, Baner, Kothrud, Wakad, Aundh and Pimpri-Chinchwad.",
  path: "/courses/in",
});

// Hub index for the /courses/in/[slug] course×location cluster. These combo
// pages were the most orphaned in the set — reachable only from the tail of
// /courses. This hub groups them by Pune area for a crawlable, human-usable
// entry point and is linked from the footer.
export default function CourseLocationHubPage() {
  // Group combos by their resolved Pune neighbourhood.
  const groups = new Map<string, { area: string; items: typeof courseLocations }>();
  for (const combo of courseLocations) {
    const area = getNeighbourhood(combo.locationSlug)?.name ?? "Across Pune";
    if (!groups.has(area)) groups.set(area, { area, items: [] });
    groups.get(area)!.items.push(combo);
  }
  const grouped = [...groups.values()].sort((a, b) => a.area.localeCompare(b.area));

  return (
    <>
      <PageEvent event="course_location_hub_viewed" />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Courses", url: "/courses" },
          { name: "By Pune Area", url: "/courses/in" },
        ]}
      />
      <CategoryCollectionJsonLd
        name="IT Courses in Pune by Area"
        description="Course-and-location landing pages mapping Archer Infotech's job-focused IT courses to the Pune areas where those roles are hiring."
        url="/courses/in"
        items={courseLocations.map((c) => ({
          name: c.shortLabel,
          url: `/courses/in/${c.slug}`,
          description: c.metaDescription,
        }))}
      />

      <header className="relative overflow-hidden gradient-hero text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 pt-10 pb-14 md:pt-12 md:pb-20">
          <Breadcrumbs
            variant="light"
            items={[{ name: "Courses", href: "/courses" }, { name: "By Pune Area" }]}
          />
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white/90 mb-6">
            <MapPin className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
            {grouped.length} Pune areas · {courseLocations.length} course pages
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] mb-5 max-w-4xl text-balance">
            IT Courses in Pune, by Area
          </h1>
          <p className="text-lg text-white/85 max-w-3xl">
            Every course runs online and in our Kothrud classroom. These pages
            map each job-focused track to the Pune area where it hires most —
            Hinjewadi, Baner, Wakad, Aundh, Pimpri-Chinchwad and Kothrud — with
            the local employers and commute in mind.
          </p>
        </div>
      </header>

      <section className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-6xl mx-auto grid gap-6 md:grid-cols-2 items-start">
          {grouped.map((g) => (
            <div key={g.area} className="overflow-hidden rounded-2xl border bg-background shadow-sm">
              <h2 className="flex items-center gap-3 gradient-hero px-5 py-4 text-xl font-bold text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <MapPin className="h-5 w-5 text-secondary-bright" aria-hidden="true" />
                </span>
                {g.area}
                <span className="ml-auto rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                  {g.items.length}
                </span>
              </h2>
              <div className="divide-y">
                {g.items.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/courses/in/${c.slug}`}
                    style={catVar(courseCategory.get(c.courseSlug) ?? "")}
                    className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/50"
                  >
                    <span aria-hidden="true" className="h-8 w-1.5 shrink-0 rounded-full bg-[var(--cat)]" />
                    <h3 className="flex-1 font-semibold group-hover:text-[var(--cat)] transition-colors">
                      {c.shortLabel}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-sm text-[var(--cat)] font-semibold">
                      View course
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-5xl">
          <LastUpdated iso={EVERGREEN_LAST_REVIEWED} />
        </div>
      </section>
      <SourceCitations
        heading="Curriculum references"
        intro="Official documentation for the technologies taught across these course and location combinations."
        items={sourcesForTopics(courseLocations.map((c) => c.courseSlug))}
        variant="cards"
      />
      {/* Hub-level FAQ — gives this page question-shaped headings,
          adjacent answers and a FAQPage payload it previously had none
          of. Content is specific to this hub, not shared boilerplate.
          Audit 2026-08-09. */}
      <FaqSection heading="Course and area combinations — FAQs" items={courseLocationsHubFaqs} variant="tiles" />

    </>
  );
}
