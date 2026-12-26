"use client";

import { useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Clock, BarChart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { CourseImagePlaceholder } from "@/components/courses/course-image-placeholder";
// P-12 (2026-06-04) chunk-audit fix: import light-only data so the 79 KB
// full course catalogue doesn't ship in the /courses client filter chunk —
// only fields used by the card UI (title, slug, level, duration, mode,
// shortDescription, image, categorySlug) are needed.
import {
  coursesSummary as courses,
  categories,
  type CourseSummary as Course,
} from "@/data/courses-minimal";
import { cn } from "@/lib/utils";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { catVar } from "@/lib/category-theme";

function getCourseHref(course: Course): string {
  if (course.categorySlug === "bootcamps") {
    return `/bootcamps/${course.slug.replace("-bootcamp", "")}`;
  }
  return `/courses/${course.categorySlug}/${course.slug}`;
}

// Category colours live in lib/category-theme.ts (same five families this
// file used to define locally), shared with the category and course pages.

/**
 * A course card is a specification, not an advertisement.
 *
 * The previous card gave badge, title, description, meta and a full-width
 * outlined button roughly equal weight, so nothing led and the two values a
 * student actually compares across courses — how long, what level — were the
 * quietest thing on it.
 *
 * Now: a coloured category eyebrow, the title as the one loud element, the
 * description held to two lines, then a labelled spec strip in tabular
 * figures. The strip is the signature: it makes 46 courses comparable at a
 * glance, which is the page's whole job.
 *
 * The full-width "View Details" button is gone. The entire card is already a
 * link, so it was a second affordance for the same action costing ~60px on
 * every one of 46 cards. The arrow keeps the affordance without the weight.
 */
function CourseCard({ course }: { course: Course }) {

  return (
    <Link href={getCourseHref(course)} className="block h-full group" style={catVar(course.categorySlug)}>
      <Card className="relative h-full flex flex-col gap-0 py-0 overflow-hidden cursor-pointer rounded-2xl border-border/80 transition-all duration-300 hover:border-[var(--cat)]/40 hover:shadow-xl motion-safe:group-hover:-translate-y-1">
        {/* Category colour bar — same colour as the category everywhere. */}
        <span aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-1.5 bg-[var(--cat)]" />
        <CardHeader className="p-0 flex-shrink-0">
          <div className="relative h-40 overflow-hidden bg-muted/40">
            {/* Scale the artwork, not the container — the badge above must
                stay put. motion-safe so reduced-motion users get none of it. */}
            <div className="h-full w-full transition-transform duration-300 motion-safe:group-hover:scale-[1.04]">
              <CourseImagePlaceholder course={course} />
            </div>
            {course.isPopular && (
              <Badge className="absolute top-3 right-3 bg-secondary text-secondary-foreground z-10 shadow-sm">
                Popular
              </Badge>
            )}
            {course.isFeatured && !course.isPopular && (
              <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground z-10 shadow-sm">
                Featured
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-5 pb-4 flex-grow flex flex-col">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-2 text-[var(--cat)]"
          >
            {course.category}
          </p>
          <h3 className="font-semibold text-[17px] leading-snug mb-2 text-foreground group-hover:text-[var(--cat)] transition-colors">
            {course.title}
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4">
            {course.shortDescription}
          </p>

          {/* Spec strip — the two values students compare across courses,
              labelled and set in tabular figures so the columns line up down
              the grid instead of jittering. */}
          {/* mt-auto, not mt-4: cards stretch to a common height, so with a
              short description the strip floated mid-card and left a gap
              above the CTA. Anchoring it to the bottom of the content puts
              the slack after the description, where it reads as breathing
              room rather than as a hole. */}
          <dl className="mt-auto pt-4 border-t grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70 mb-0.5">
                Duration
              </dt>
              <dd className="flex items-center gap-1.5 font-medium text-foreground tabular-nums">
                <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                {course.duration}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70 mb-0.5">
                Level
              </dt>
              <dd className="flex items-center gap-1.5 font-medium text-foreground">
                <BarChart className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                {course.level}
              </dd>
            </div>
          </dl>
        </CardContent>

        {/* CardFooter ships with border-t and bg-muted/50. The spec strip
            directly above already draws a rule, so the default gave the card
            two stacked rules and a grey band under them. Stripped to a plain
            row. */}
        <CardFooter className="px-5 pb-5 pt-3 flex-shrink-0 border-t-0 bg-transparent rounded-none">
          <span className="inline-flex items-center text-sm font-semibold text-[var(--cat)]">
            View course
            <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export function CoursesFilter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const categorySectionRef = useRef<HTMLElement>(null);
  const selectedCategory = searchParams.get("category");

  const setSelectedCategory = (category: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }
    router.replace(`/courses?${params.toString()}`, { scroll: false });
    categorySectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredCourses = selectedCategory
    ? courses.filter((course) => course.categorySlug === selectedCategory)
    : courses;

  return (
    <>
      {/* Categories Section */}
      <section ref={categorySectionRef} className="py-12 md:py-14 bg-muted/40 border-y scroll-mt-16">
        <div className="container mx-auto px-4">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-2">
            Filter
          </p>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-6">Browse by Category</h2>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setSelectedCategory(null)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                selectedCategory === null
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "bg-background hover:border-primary hover:text-primary"
              )}
            >
              All courses
              <span className={cn("rounded-full px-1.5 text-xs", selectedCategory === null ? "bg-white/20" : "bg-muted")}>
                {courses.length}
              </span>
            </button>
            {categories.map((category) => {
              const Icon = CATEGORY_ICONS[category.icon];
              const active = selectedCategory === category.slug;
              const count = courses.filter((c) => c.categorySlug === category.slug).length;
              return (
                <button
                  key={category.slug}
                  onClick={() => setSelectedCategory(category.slug)}
                  style={catVar(category.slug)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--cat)] text-white border-[var(--cat)] shadow-md"
                      : "bg-background hover:border-[var(--cat)] hover:text-[var(--cat)]"
                  )}
                >
                  <Icon className={cn("h-4 w-4", active ? "text-white" : "text-[var(--cat)]")} aria-hidden="true" />
                  {category.name}
                  <span className={cn("rounded-full px-1.5 text-xs", active ? "bg-white/20" : "bg-muted")}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              {selectedCategory
                ? `${categories.find((c) => c.slug === selectedCategory)?.name} Courses`
                : "All Courses"}{" "}
              ({filteredCourses.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
