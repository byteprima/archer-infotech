import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { HeroBackdrop } from "./hero-backdrop";
import { LastUpdated } from "@/components/seo/last-updated";

interface PageHeroProps {
  /** Short pill above the heading, e.g. "Kothrud, Pune · Training since 2009". */
  badge?: ReactNode;
  /** Main heading text. Rendered as the page's only h1. */
  title: ReactNode;
  /**
   * Optional second line, rendered INSIDE the h1 in a lighter weight so the
   * heading text crawlers read stays the full sentence.
   */
  subtitle?: ReactNode;
  intro?: ReactNode;
  /** Buttons row. */
  actions?: ReactNode;
  /** Small row under the buttons (rating, last updated). */
  meta?: ReactNode;
  /** ISO date for the "Last updated" stamp. */
  lastUpdated?: string;
  /** Right-hand column on large screens (founder card, quick contacts…). */
  aside?: ReactNode;
  /**
   * Extra bottom padding when the next section overlaps the hero
   * (pulls up with a negative margin).
   */
  overlapBelow?: boolean;
}

/**
 * Standard dark hero for marketing pages. One layout, one type scale, one
 * backdrop, so every page opens the same way.
 */
export function PageHero({
  badge,
  title,
  subtitle,
  intro,
  actions,
  meta,
  lastUpdated,
  aside,
  overlapBelow = false,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden gradient-hero text-white">
      <HeroBackdrop />
      <div
        className={`relative container mx-auto px-4 pt-14 md:pt-20 ${overlapBelow ? "pb-24 md:pb-32" : "pb-14 md:pb-20"}`}
      >
        <div className={aside ? "grid lg:grid-cols-[1.35fr_1fr] gap-12 items-center" : "max-w-3xl"}>
          <div>
            {badge && (
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white/90 mb-6">
                <MapPin className="h-3.5 w-3.5 text-secondary-bright" aria-hidden="true" />
                {badge}
              </p>
            )}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] mb-6 text-balance">
              {title}
              {subtitle && (
                <>
                  {" "}
                  <span className="block mt-3 text-2xl md:text-3xl lg:text-[2.1rem] font-semibold leading-snug text-white/75">
                    {subtitle}
                  </span>
                </>
              )}
            </h1>
            {intro && <p className="text-lg text-white/80 max-w-2xl leading-relaxed">{intro}</p>}
            {actions && <div className="mt-8 flex flex-col sm:flex-row gap-3">{actions}</div>}
            {(meta || lastUpdated) && (
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
                {meta}
                {meta && lastUpdated && (
                  <span className="hidden sm:inline h-4 w-px bg-white/25" aria-hidden="true" />
                )}
                {lastUpdated && (
                  <LastUpdated
                    iso={lastUpdated}
                    className="text-xs md:text-sm text-white/60 [&_time]:text-white/90"
                  />
                )}
              </div>
            )}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}

/** Primary (amber) hero button styles. */
export const heroPrimaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-secondary px-6 py-3 font-semibold text-secondary-foreground shadow-lg shadow-black/20 hover:bg-secondary/90 transition-colors";

/** Secondary (outline) hero button styles. */
export const heroSecondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white hover:text-primary transition-colors";
