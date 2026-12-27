"use client";

import Link from "next/link";
import { Clock, Users, Rocket } from "lucide-react";
import { SpriteIcon } from "@/components/ui/icon-sprite";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
// P-12 (2026-06-04) chunk-audit fix: import light-only data so the 79 KB
// full course catalogue doesn't leak into the home-page shared chunk.
import {
  getCoursesByCategorySummary,
  type CourseSummary,
} from "@/data/courses-minimal";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

// Top-4 highlights for each bootcamp, inlined here to avoid carrying the
// full `highlights: string[]` field on every course in courses-minimal.
// Source of truth is `highlights[0..4]` in src/data/courses.ts under the
// `bootcamps` category — keep them in sync if a bootcamp's lead pitch
// changes. ~480 bytes of static strings vs ~13 KB if `highlights` were
// added to CourseSummary for all 45 courses. P-12 follow-up fix.
const BOOTCAMP_HIGHLIGHTS: Record<string, string[]> = {
  "codeleap-bootcamp": [
    "3 electives: C/C++ & DSA, Python & AI, Web & App Dev",
    "No prior coding experience required",
    "After HSC, MHT-CET or JEE, before college begins",
    "English communication modules included",
  ],
  "careercode-bootcamp": [
    "6 specialisation tracks available",
    "Runs alongside your engineering degree",
    "1-2 technologies per semester",
    "Communication & aptitude training included",
  ],
  "techready-bootcamp": [
    "10 specialised programs",
    "6 hours daily, full-time intensive",
    "placement assistance",
    "100+ company placement partners",
  ],
};

/**
 * One colour theme per bootcamp, so the three read as distinct stages of
 * one path (after 12th → during engineering → after graduation) rather
 * than three copies of the same card. Classes are written out in full so
 * Tailwind can see them.
 */
const THEMES: Record<
  string,
  {
    stage: string;
    step: number;
    header: string;
    check: string;
    chip: string;
    hoverRing: string;
    button: string;
  }
> = {
  "codeleap-bootcamp": {
    stage: "After 12th",
    step: 1,
    header: "from-accent via-[oklch(0.5_0.11_200)] to-primary",
    check: "text-accent",
    chip: "bg-accent/10 text-accent",
    hoverRing: "hover:border-accent/50 hover:shadow-accent/20",
    button: "hover:bg-accent hover:border-accent",
  },
  "careercode-bootcamp": {
    stage: "During engineering",
    step: 2,
    header: "from-primary via-[oklch(0.4_0.11_262)] to-[oklch(0.45_0.14_285)]",
    check: "text-primary",
    chip: "bg-primary/10 text-primary",
    hoverRing: "hover:border-primary/50 hover:shadow-primary/20",
    button: "hover:bg-primary hover:border-primary",
  },
  "techready-bootcamp": {
    stage: "After graduation",
    step: 3,
    header: "from-secondary via-[oklch(0.58_0.17_55)] to-[oklch(0.5_0.17_35)]",
    check: "text-secondary",
    chip: "bg-secondary/10 text-secondary",
    hoverRing: "hover:border-secondary/50 hover:shadow-secondary/20",
    button: "hover:bg-secondary hover:border-secondary",
  },
};

const DEFAULT_THEME = THEMES["careercode-bootcamp"]!;

function BootcampCard({ course }: { course: CourseSummary }) {
  const t = THEMES[course.slug] ?? DEFAULT_THEME;
  return (
    <Card
      className={`group relative h-full flex flex-col gap-0 py-0 overflow-hidden rounded-2xl border-2 transition-all duration-300 hover:shadow-2xl motion-safe:hover:-translate-y-1.5 ${t.hoverRing}`}
    >
      {/* Header: gradient drifts across on hover; decorative rings. */}
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${t.header} bg-[length:200%_200%] bg-left-top p-6 text-white transition-[background-position] duration-700 ease-out group-hover:bg-right-bottom`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border-[18px] border-white/10 transition-transform duration-700 motion-safe:group-hover:scale-125"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-16 h-24 w-24 rounded-full bg-white/10 blur-xl"
        />
        <div className="relative flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-foreground">
              {t.step}
            </span>
            {t.stage}
          </span>
          <Rocket
            className="h-6 w-6 text-white/85 transition-transform duration-500 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:rotate-12"
            aria-hidden="true"
          />
        </div>
        <h3 className="relative mt-4 text-xl font-bold leading-snug">{course.title}</h3>
        <p className="relative mt-1.5 text-sm text-white/85">{course.shortDescription}</p>
      </div>

      <CardContent className="p-6 flex-grow flex flex-col">
        <ul className="space-y-2.5 mb-5">
          {(BOOTCAMP_HIGHLIGHTS[course.slug] ?? []).map((highlight, i) => (
            <li
              key={highlight}
              className="flex items-start gap-2.5 text-sm transition-transform duration-300 motion-safe:group-hover:translate-x-1"
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <SpriteIcon name="check" className={`h-4 w-4 mt-0.5 shrink-0 ${t.check}`} />
              <span className="text-foreground/80">{highlight}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 border-t text-xs font-medium">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${t.chip}`}>
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {course.duration}
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${t.chip}`}>
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {course.mode.join(" & ")}
          </span>
        </div>
      </CardContent>
      <CardFooter className="px-6 pb-6 pt-0 flex-shrink-0 bg-transparent border-t-0">
        <Link
          href={`/bootcamps/${course.slug.replace("-bootcamp", "")}`}
          className={`group/btn w-full inline-flex items-center justify-center h-11 px-4 rounded-lg border-2 border-input bg-background text-sm font-semibold transition-colors duration-300 hover:text-white ${t.button}`}
          onClick={() =>
            captureAnalyticsEvent("bootcamp_card_clicked", {
              course_slug: course.slug,
              course_title: course.title,
              location: "homepage_bootcamps",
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

export function BootcampsSection() {
  const bootcamps = getCoursesByCategorySummary("bootcamps");

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <Badge variant="secondary" className="mb-3">
              <Rocket className="h-3 w-3 mr-1" />
              Career Launchpad
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Intensive <span className="text-primary">Bootcamps</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Fast-track your tech career with our intensive bootcamp programs.
              Hands-on training, real projects, and placement support included.
            </p>
          </div>
          <Link
            href="/bootcamps"
            className={cn(buttonVariants({ variant: "outline" }))}
            onClick={() =>
              captureAnalyticsEvent("view_all_bootcamps_clicked", {
                location: "homepage_bootcamps_section",
              })
            }
          >
            View All Bootcamps
            <SpriteIcon name="arrow-right" className="ml-2 h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...bootcamps]
            .sort((x, y) => (THEMES[x.slug]?.step ?? 9) - (THEMES[y.slug]?.step ?? 9))
            .map((bootcamp) => (
              <BootcampCard key={bootcamp.id} course={bootcamp} />
            ))}
        </div>
      </div>
    </section>
  );
}
