"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { SpriteIcon } from "@/components/ui/icon-sprite";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { CourseImagePlaceholder } from "@/components/courses/course-image-placeholder";
import { cn } from "@/lib/utils";
// P-12 (2026-06-04) chunk-audit fix: import light-only data so the 79 KB
// full course catalogue doesn't leak into the home-page shared chunk.
import {
  getPopularCoursesSummary,
  type CourseSummary,
} from "@/data/courses-minimal";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

/**
 * Colour per technology, echoing each language's own brand colour (Java
 * orange, Python blue, C# violet, Spring green…) so a card is recognisable
 * at a glance. Matched on the slug; anything unmatched falls back to navy.
 * Class strings are written out in full so Tailwind can see them.
 */
type Theme = {
  bar: string;
  tint: string;
  chip: string;
  text: string;
  ring: string;
  button: string;
};

const THEMES: Array<{ match: RegExp; theme: Theme }> = [
  {
    match: /full-stack|java-full/,
    theme: {
      bar: "from-[#E76F00] to-secondary",
      tint: "from-[#E76F00]/15 to-secondary/5",
      chip: "bg-[#E76F00]/10 text-[#B45309]",
      text: "group-hover:text-[#B45309]",
      ring: "hover:border-[#E76F00]/40 hover:shadow-[#E76F00]/15",
      button: "hover:bg-[#E76F00] hover:border-[#E76F00]",
    },
  },
  {
    match: /mern/,
    theme: {
      bar: "from-[#16A34A] to-[#0D9488]",
      tint: "from-[#16A34A]/15 to-[#0D9488]/5",
      chip: "bg-[#16A34A]/10 text-[#15803D]",
      text: "group-hover:text-[#15803D]",
      ring: "hover:border-[#16A34A]/40 hover:shadow-[#16A34A]/15",
      button: "hover:bg-[#16A34A] hover:border-[#16A34A]",
    },
  },
  {
    match: /spring/,
    theme: {
      bar: "from-[#6DB33F] to-[#3F8A2B]",
      tint: "from-[#6DB33F]/15 to-[#3F8A2B]/5",
      chip: "bg-[#6DB33F]/12 text-[#3F7A22]",
      text: "group-hover:text-[#3F7A22]",
      ring: "hover:border-[#6DB33F]/40 hover:shadow-[#6DB33F]/15",
      button: "hover:bg-[#4E9A2E] hover:border-[#4E9A2E]",
    },
  },
  {
    match: /python/,
    theme: {
      bar: "from-[#3776AB] to-[#FFD43B]",
      tint: "from-[#3776AB]/15 to-[#FFD43B]/10",
      chip: "bg-[#3776AB]/10 text-[#2B5B84]",
      text: "group-hover:text-[#2B5B84]",
      ring: "hover:border-[#3776AB]/40 hover:shadow-[#3776AB]/15",
      button: "hover:bg-[#3776AB] hover:border-[#3776AB]",
    },
  },
  {
    match: /dotnet|csharp/,
    theme: {
      bar: "from-[#512BD4] to-[#9B4DCA]",
      tint: "from-[#512BD4]/15 to-[#9B4DCA]/5",
      chip: "bg-[#512BD4]/10 text-[#512BD4]",
      text: "group-hover:text-[#512BD4]",
      ring: "hover:border-[#512BD4]/40 hover:shadow-[#512BD4]/15",
      button: "hover:bg-[#512BD4] hover:border-[#512BD4]",
    },
  },
  {
    match: /java/,
    theme: {
      bar: "from-[#E76F00] to-[#5382A1]",
      tint: "from-[#E76F00]/12 to-[#5382A1]/10",
      chip: "bg-[#E76F00]/10 text-[#B45309]",
      text: "group-hover:text-[#B45309]",
      ring: "hover:border-[#E76F00]/40 hover:shadow-[#E76F00]/15",
      button: "hover:bg-[#E76F00] hover:border-[#E76F00]",
    },
  },
];

const DEFAULT_THEME: Theme = {
  bar: "from-primary to-accent",
  tint: "from-primary/10 to-primary/5",
  chip: "bg-primary/10 text-primary",
  text: "group-hover:text-primary",
  ring: "hover:border-primary/30 hover:shadow-primary/15",
  button: "hover:bg-primary hover:border-primary",
};

function themeFor(slug: string): Theme {
  return THEMES.find((t) => t.match.test(slug))?.theme ?? DEFAULT_THEME;
}

/** Three bars, filled up to the course level. */
function LevelBars({ level, className }: { level: string; className: string }) {
  const n = /adv/i.test(level) ? 3 : /inter/i.test(level) ? 2 : 1;
  return (
    <span className="flex items-end gap-0.5" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={`w-1 rounded-sm ${i <= n ? className : "bg-current opacity-20"}`}
          style={{ height: `${4 + i * 3}px` }}
        />
      ))}
    </span>
  );
}

function CourseCard({ course }: { course: CourseSummary }) {
  const t = themeFor(course.slug);
  return (
    <Card
      className={`group relative h-full flex flex-col gap-0 py-0 overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-2xl motion-safe:hover:-translate-y-1.5 ${t.ring}`}
    >
      {/* Colour bar along the top edge, one per technology. */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 z-20 h-1.5 bg-gradient-to-r ${t.bar}`} />
      <CardHeader className="p-0 flex-shrink-0">
        <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${t.tint}`}>
          <div className="h-full w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-105">
            <CourseImagePlaceholder course={course} />
          </div>
          {course.isPopular && (
            <Badge className="absolute top-4 right-3 z-10 bg-secondary text-secondary-foreground shadow-md">
              Popular
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6 flex-grow flex flex-col">
        <div className="mb-3">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${t.chip}`}>
            {course.category}
          </span>
        </div>
        <h3 className={`font-bold text-lg leading-snug mb-2 transition-colors ${t.text}`}>
          {course.title}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-5">
          {course.shortDescription}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${t.chip}`}>
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {course.duration}
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${t.chip}`}>
            <LevelBars level={course.level} className="bg-current" />
            {course.level}
          </span>
        </div>
      </CardContent>
      <CardFooter className="px-6 pb-6 pt-0 border-t-0 bg-transparent flex-shrink-0 mt-auto">
        <Link
          href={`/courses/${course.categorySlug}/${course.slug}`}
          className={`group/btn w-full inline-flex items-center justify-center h-11 px-4 rounded-lg border-2 border-input bg-background text-sm font-semibold transition-colors duration-300 hover:text-white ${t.button}`}
          onClick={() =>
            captureAnalyticsEvent("course_card_clicked", {
              course_slug: course.slug,
              course_title: course.title,
              category: course.category,
              location: "homepage_popular",
            })
          }
        >
          View Details
          <SpriteIcon
            name="arrow-right"
            className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
          />
        </Link>
      </CardFooter>
    </Card>
  );
}

export function CoursesSection() {
  const popularCourses = getPopularCoursesSummary().slice(0, 6);

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
              Most enrolled
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
              Popular <span className="text-primary">Courses</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Explore our most sought-after courses designed to help you succeed in
              today&apos;s competitive IT industry.
            </p>
          </div>
          <Link
            href="/courses"
            className={cn(buttonVariants({ variant: "outline" }))}
            onClick={() =>
              captureAnalyticsEvent("view_all_courses_clicked", {
                location: "homepage_popular_section",
              })
            }
          >
            View All Courses
            <SpriteIcon name="arrow-right" className="ml-2 h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}
