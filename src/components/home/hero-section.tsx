// Server Component — the hero holds the mobile LCP element (the H1), so
// keeping it off the client hydration path lets the text paint without
// waiting on JS. The only interactive bits (the two CTA clicks) are
// delegated to <TrackedLink>, a small client island that fires the same
// PostHog event. AnimatedCounter is a pure server component.
import { SpriteIcon } from "@/components/ui/icon-sprite";
import { siteConfig } from "@/data/site-config";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { CounselorDialogLazy } from "@/components/common/counselor-dialog-lazy";

/** "10000+" → "10,000+"; leaves "17+" and "100+" alone. */
function formatStat(value: string): string {
  return value.replace(/^\d{4,}/, (n) => Number(n).toLocaleString("en-IN"));
}

export function HeroSection({
  rating,
}: {
  /** Google rating, resolved by the page (this stays a sync server component). */
  rating?: { ratingValue: number; ratingCount: number };
}) {
  return (
    <section className="relative overflow-hidden gradient-hero text-white">
      {/* Background Pattern */}
      <div className="pointer-events-none absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 pt-10 pb-16 md:pt-14 md:pb-20 lg:pt-12 lg:pb-20 xl:pt-16 xl:pb-24 relative">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-5 lg:space-y-4 xl:space-y-6 max-w-[36rem]">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm border border-secondary/30 animate-border-pulse">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-secondary"></span>
              </span>
              <span className="font-medium animate-text-shimmer bg-gradient-to-r from-white via-secondary to-white bg-[length:200%_100%] bg-clip-text text-transparent">
                New Batches Starting Soon
              </span>
            </div>

            <h1 className="text-4xl md:text-[2.9rem] lg:text-[2.85rem] xl:text-[3.35rem] font-bold leading-[1.08]">
              Pune&apos;s Most Trusted{" "}
              <span className="text-secondary-bright whitespace-nowrap">IT Training</span>{" "}
              Institute Since {siteConfig.foundingYear}
            </h1>

            <p className="text-base md:text-lg lg:text-[1.05rem] xl:text-[1.15rem] text-white/80 max-w-xl">
              {siteConfig.stats.studentsTrained} students trained, {siteConfig.stats.studentsPlaced} placed.
              AI-first full stack training — build with Java, Python, React and cloud
              using the AI tools working developers actually use. Real projects,
              industry trainers, placement assistance.
            </p>

            {/* Key Points */}
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {[
                `${siteConfig.stats.yearsExperience} Years Experience`,
                `${siteConfig.stats.batchesCompleted} Batches Completed`,
                "Placement Assistance",
              ].map((point) => (
                <div key={point} className="flex items-center gap-2">
                  <SpriteIcon name="check" className="h-5 w-5 text-secondary" />
                  <span className="text-sm">{point}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="relative z-10 flex flex-wrap gap-2.5">
              <TrackedLink
                href="/courses"
                className="inline-flex items-center justify-center rounded-lg bg-secondary hover:bg-secondary/90 text-secondary-foreground px-6 py-3 text-sm font-semibold transition-all"
                event="hero_cta_clicked"
                properties={{ cta: "explore_courses", location: "homepage_hero" }}
              >
                Explore Courses
                <SpriteIcon name="arrow-right" className="ml-2 h-5 w-5" />
              </TrackedLink>
              <TrackedLink
                href="/contact"
                /* prefetch=false keeps the 215KB Zod+@hookform validation
                 * bundle out of the home-page chunk. /contact's own load
                 * fetches it on demand at click-time, which is the right
                 * tradeoff for a callback CTA most users don't click. */
                prefetch={false}
                className="inline-flex items-center justify-center rounded-lg border-2 border-white bg-transparent px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white hover:text-primary"
                event="hero_cta_clicked"
                properties={{ cta: "request_callback", location: "homepage_hero" }}
              >
                Request Callback
              </TrackedLink>
              <CounselorDialogLazy
                location="homepage_hero"
                triggerLabel="Ask a Counsellor"
                triggerClassName="inline-flex items-center gap-2 rounded-lg border-2 border-secondary bg-transparent px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-secondary hover:text-secondary-foreground"
              />
            </div>

            {/* Google rating — the one independently checkable number. Shown
                at every width (the stats panel is desktop-only). Below the
                H1 and intro, so it never competes for LCP. */}
            {rating && (
              <a
                href="/testimonials"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/85 hover:bg-white/15 transition-colors"
              >
                <span className="flex gap-0.5" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <SpriteIcon key={i} name="star" className="h-4 w-4 fill-secondary-bright text-secondary-bright" />
                  ))}
                </span>
                <span>
                  <strong className="text-white">{rating.ratingValue.toFixed(1)}</strong> on Google
                  · {rating.ratingCount} reviews
                </span>
              </a>
            )}
          </div>

          {/* Right Content - Stats */}
          <div className="hidden lg:block">
            <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm shadow-2xl xl:p-8">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: siteConfig.stats.studentsTrained, label: "Students Trained" },
                  { value: siteConfig.stats.studentsPlaced, label: "Students Placed" },
                  { value: siteConfig.stats.yearsExperience, label: "Years Experience" },
                  { value: siteConfig.stats.corporatePartners, label: "Corporate Partners" },
                ].map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`relative overflow-hidden rounded-2xl bg-white/10 p-5 xl:p-6 ${i === 1 ? "ring-1 ring-secondary-bright/40" : ""}`}
                  >
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-secondary-bright/70" />
                    <div className="text-4xl xl:text-[2.6rem] font-bold leading-none tracking-tight text-white">
                      {formatStat(stat.value)}
                    </div>
                    <div className="mt-2 text-sm text-white/75">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-white/10 px-5 py-4">
                <div>
                  <div className="text-2xl font-bold leading-none text-white">{siteConfig.stats.placementRate}</div>
                  <div className="mt-1 text-xs text-white/70">
                    Placement rate, measured {siteConfig.stats.placementRateBasis}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave Divider */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
        >
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="white"
            fillOpacity="0.1"
          />
          <path
            d="M0 120L60 115C120 110 240 100 360 95C480 90 600 90 720 92.5C840 95 960 100 1080 100C1200 100 1320 95 1380 92.5L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            className="fill-background"
          />
        </svg>
      </div>
    </section>
  );
}
