// ISR — testimonials are cached for 10 min so the rendered HTML can be
// Cloudflare-cached and Googlebot-served without a per-request DB hit.
// Admin edits push instantly via revalidateTag("testimonials").
export const revalidate = 600;

import { Metadata } from "next";
import {
  Star,
  Quote,
  ShieldCheck,
  Award,
  Users,
  ExternalLink,
  ArrowRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { LinkedinIcon, GitHubIcon } from "@/components/common/social-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { LastUpdated } from "@/components/seo/last-updated";
import {
  BreadcrumbJsonLd,
  ReviewSourceRatingsJsonLd,
} from "@/components/seo/json-ld";
import { getAllPublishedTestimonials } from "@/lib/actions/public-testimonials";
import { siteConfig } from "@/data/site-config";
import { getDisplayRating, getPublicReviews } from "@/lib/reviews/rating";
import { GoogleReviewsWall } from "@/components/seo/google-reviews-wall";
import { testimonialsFaqs } from "@/data/testimonial-faqs";
import { buildPageMetadata } from "@/lib/seo";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { SectionHeading } from "@/components/page/section-heading";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { StatBand, type Stat } from "@/components/page/stat-band";

// generateMetadata rather than a static `metadata` const: the title and
// description quote the live rating, which is resolved asynchronously and
// cannot be read at module scope.
export async function generateMetadata(): Promise<Metadata> {
  const rating = await getDisplayRating();
  return buildPageMetadata({
    // P3-22 — original 85-char title was over the 60-char Google
    // snippet budget. Brand stays in the title since the page IS the
    // brand's review hub; the buildPageMetadata auto-skip suffix logic
    // detects "Archer Infotech" and won't double it.
    title: `Archer Infotech Reviews — ${rating.ratingValue.toFixed(1)}★ from ${rating.ratingCount} Google Reviews`,
    description: `Read ${rating.ratingValue.toFixed(1)}-star Google-verified reviews + placement testimonials from Archer Infotech students. Names, courses, hiring companies and LinkedIn profiles — all verifiable, none fabricated. Rating verified ${rating.verifiedOn}.`,
    path: "/testimonials",
    lastModified: EVERGREEN_LAST_REVIEWED,
  });
}

/**
 * Course → track-grouping map. Reduces the full catalogue to ~8 buckets so
 * the "filter by track" UX is usable. Anything not matched falls into
 * "Other Tracks". The grouping is content-only — IDs in this list are
 * substrings matched case-insensitively against the testimonial's
 * `courseTaken` field.
 */
const TRACK_GROUPS: Array<{
  slug: string;
  label: string;
  matches: string[];
}> = [
  { slug: "java", label: "Java Full Stack", matches: ["java"] },
  { slug: "python", label: "Python", matches: ["python"] },
  { slug: "mern", label: "MERN / MEAN Stack", matches: ["mern", "mean", "react", "node"] },
  { slug: "dotnet", label: ".NET Full Stack", matches: [".net", "dotnet"] },
  { slug: "data-ai", label: "Data Science & AI", matches: ["data", "machine learning", "ml", "ai", "analytics"] },
  { slug: "cloud-devops", label: "Cloud & DevOps", matches: ["aws", "azure", "devops", "cloud", "kubernetes"] },
  { slug: "testing", label: "Software Testing", matches: ["testing", "selenium", "qa"] },
];

function classifyTrack(courseTaken: string | null): string {
  if (!courseTaken) return "other";
  const c = courseTaken.toLowerCase();
  for (const g of TRACK_GROUPS) {
    if (g.matches.some((m) => c.includes(m))) return g.slug;
  }
  return "other";
}

/**
 * Build the alt text for a testimonial avatar. Mirrors the home-page
 * P3-14 alt template so AI engines see consistent semantic alt across
 * surfaces.
 */
function buildTestimonialAlt(
  name: string,
  company: string | null,
  courseTaken: string | null,
): string {
  const parts = [name];
  if (company && courseTaken) {
    parts.push(`placed at ${company} after ${courseTaken}`);
  } else if (company) {
    parts.push(`placed at ${company}`);
  } else if (courseTaken) {
    parts.push(`student of ${courseTaken}`);
  } else {
    parts.push("Archer Infotech alumnus");
  }
  return `${parts.join(", ")} at Archer Infotech, Pune`;
}

export default async function TestimonialsPage() {
  const dbTestimonials = await getAllPublishedTestimonials();

  // Group by track for the by-track section. Falls back to a single
  // "all" group when the DB is empty (build-time prerender) so the page
  // still renders without crashing.
  const grouped = TRACK_GROUPS.map((g) => ({
    ...g,
    items: dbTestimonials.filter((t) => classifyTrack(t.courseTaken) === g.slug),
  })).filter((g) => g.items.length > 0);

  const otherTrack = dbTestimonials.filter(
    (t) => classifyTrack(t.courseTaken) === "other",
  );

  // Headline aggregate — resolved from the GBP mirror, falling back to the
  // hand-verified constant. These were literals here (126 / 5.0) that drifted
  // out of step with both the live profile and the AggregateRating in the
  // JSON-LD. Everything that renders the rating now derives it from one
  // resolver, so no two surfaces can disagree.
  const rating = await getDisplayRating();
  const googleReviewCount = rating.ratingCount;
  const googleRatingValue = rating.ratingValue;
  // Mirrored GBP reviews for the wall further down the page.
  const googleReviewRows = await getPublicReviews();
  const onSiteTestimonialCount = dbTestimonials.length;
  const uniqueCompanies = new Set(
    dbTestimonials
      .map((t) => t.company)
      .filter((c): c is string => Boolean(c)),
  ).size;

  // Star distribution from the mirrored Google reviews, for the hero card.
  const starCounts = [5, 4, 3, 2, 1].map((n) => ({
    stars: n,
    count: googleReviewRows.filter((r) => r.starRating === n).length,
  }));
  const mirroredTotal = googleReviewRows.length;

  const stats: Stat[] = [
    { value: googleRatingValue.toFixed(1), label: "Google rating, out of 5", icon: Star, tone: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
    { value: `${googleReviewCount}+`, label: "Verified Google reviews", icon: ShieldCheck, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
    { value: `${onSiteTestimonialCount}`, label: "Published testimonials", icon: Quote, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
    { value: `${uniqueCompanies}+`, label: "Placement companies represented", icon: Award, tone: "bg-primary/10 text-primary", bar: "bg-primary/70" },
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Testimonials", url: "/testimonials" },
        ]}
      />
      {/* No Review schema for the on-site testimonials: reviews a business
          hosts about itself are self-serving under Google's review-snippet
          policy, and the seeded rows carried invented dates (audit
          2026-12-20, SPAM-002). */}

      {/* One AggregateRating node per rated platform, each attributed to
          the platform that published it and carrying the listing URL so
          the figure is checkable from the structured data alone. Rendered
          here only — this is the page about reviews. */}
      <ReviewSourceRatingsJsonLd />

      {/* ───────────────────────── Hero ───────────────────────── */}
      <section className="relative overflow-hidden gradient-hero text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 pt-10 pb-24 md:pt-12 md:pb-32">
          <Breadcrumbs variant="light" items={[{ name: "Testimonials" }]} />
          <div className="mt-6 grid lg:grid-cols-[1.35fr_1fr] gap-12 items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white/90 mb-6">
                <ShieldCheck className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
                Verified Google &amp; LinkedIn-cross-checked
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] mb-6 text-balance">
                Archer Infotech Reviews &amp; Student Testimonials
              </h1>
              <p className="text-lg text-white/80 max-w-2xl leading-relaxed">
                {googleRatingValue.toFixed(1)}-star average across{" "}
                {googleReviewCount} verified Google reviews, from students placed
                at TCS, Infosys, Tech Mahindra, Capgemini, Persistent and 100+
                other hiring partners since 2009. Every name, course and
                placement on this page is verifiable.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <TrackedLink
                  href="/review"
                  className={heroPrimaryButton}
                  event="leave_review_clicked"
                  properties={{ location: "testimonials_hero" }}
                >
                  <Star className="h-4 w-4" aria-hidden="true" />
                  Leave a Google review
                </TrackedLink>
                <TrackedLink
                  href={siteConfig.googleMaps.url}
                  className={heroSecondaryButton}
                  event="external_link_clicked"
                  properties={{
                    destination: "google_business_profile",
                    location: "testimonials_hero",
                  }}
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  View all on Google
                </TrackedLink>
              </div>
              <LastUpdated
                iso={EVERGREEN_LAST_REVIEWED}
                className="mt-6 text-xs md:text-sm text-white/60"
              />
            </div>

            {/* Rating card — the one number a reader can check on Google. */}
            <div className="relative hidden lg:block">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-secondary/40 via-transparent to-accent/30 blur-2xl"
              />
              <div className="relative rounded-3xl border border-white/15 bg-white/10 p-7 backdrop-blur-sm shadow-2xl">
                <p className="text-sm font-semibold text-white/80">Google Business Profile</p>
                <div className="mt-3 flex items-end gap-4">
                  <span className="text-7xl font-bold leading-none tracking-tight">
                    {googleRatingValue.toFixed(1)}
                  </span>
                  <span className="mb-1">
                    <span className="flex" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="h-5 w-5 fill-secondary-bright text-secondary-bright" />
                      ))}
                    </span>
                    <span className="text-sm text-white/75">{googleReviewCount} reviews</span>
                  </span>
                </div>
                {mirroredTotal > 0 && (
                  <ul className="mt-6 space-y-2" aria-label="Rating breakdown">
                    {starCounts.map((s) => (
                      <li key={s.stars} className="flex items-center gap-3 text-sm">
                        <span className="w-8 shrink-0 text-white/80">{s.stars} ★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
                          <span
                            className="block h-full rounded-full bg-secondary-bright"
                            style={{ width: `${(s.count / mirroredTotal) * 100}%` }}
                          />
                        </span>
                        <span className="w-6 shrink-0 text-right text-white/70">{s.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-5 border-t border-white/15 pt-4 text-xs text-white/60">
                  Read from the live profile on {rating.verifiedOn}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatBand label="Reviews at a glance" stats={stats} />

      {/* Definitive answer — proof-first opening AI engines lift verbatim */}
      <div className="pt-6">
        <DefinitiveAnswer eyebrow="Archer Infotech Review Summary">
          Archer Infotech holds a {googleRatingValue.toFixed(1)}-star average
          across {googleReviewCount} verified Google reviews on its Kothrud
          Business Profile (read from the live profile on{" "}
          {rating.verifiedOn}). The institute was founded in 2009 by
          Yogesh Patil. Reviews are unmoderated on Google — the institute does
          not run paid-review schemes, incentivise feedback, or pre-screen
          submissions, which is why the review count is smaller than at
          institutes that solicit at scale. Independent listings on JustDial
          and Sulekha carry separate multi-year rating histories.
          Testimonials surfaced on this page are a curated cross-section from
          students who completed flagship tracks (Java Full Stack, MERN,
          Python, Data Science / ML, AWS / DevOps) and were placed at TCS,
          Infosys, Wipro, Tech Mahindra, Capgemini, Persistent Systems,
          Cognizant, Accenture, L&amp;T Infotech and 100+ other hiring
          partners. Names, courses, placement companies and LinkedIn / GitHub
          profile links (where shared) are all verifiable independently.
        </DefinitiveAnswer>
      </div>

      {/* Mirrored Google reviews — the actual review text, which is what
          AI engines can cite and what a sceptical reader came to read.
          Moved up: it is the page's main content. Renders nothing until
          the mirror has rows. */}
      {googleReviewRows.length > 0 && (
        <section id="google-reviews-wall" className="py-16 md:py-20 scroll-mt-24">
          <div className="container mx-auto px-4">
            <GoogleReviewsWall
              reviews={googleReviewRows}
              totalReviewCount={googleReviewCount}
            />
          </div>
        </section>
      )}

      {/* Testimonials grouped by track */}
      <section id="testimonials-by-track" className="py-16 md:py-20 bg-muted/40 border-y scroll-mt-24">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="By Programme Track"
            title="Testimonials by course track"
            intro="Skip to the track you're considering. Each block surfaces published student feedback for that programme, with placement company and (where shared) LinkedIn / GitHub profile."
            center
          />

          {/* Track-jump nav — improves UX + helps Google understand
              the section hierarchy. */}
          {grouped.length > 0 && (
            <nav
              aria-label="Jump to track"
              className="flex flex-wrap justify-center gap-2 max-w-5xl mx-auto mb-12"
            >
              {grouped.map((g) => (
                <a
                  key={g.slug}
                  href={`#track-${g.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm font-medium shadow-sm hover:border-primary hover:text-primary transition-colors"
                >
                  {g.label}
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {g.items.length}
                  </span>
                </a>
              ))}
              {otherTrack.length > 0 && (
                <a
                  href="#track-other"
                  className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm font-medium shadow-sm hover:border-primary hover:text-primary transition-colors"
                >
                  Other Tracks
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {otherTrack.length}
                  </span>
                </a>
              )}
            </nav>
          )}

          <div className="space-y-16 max-w-6xl mx-auto">
            {[...grouped, ...(otherTrack.length > 0 ? [{ slug: "other", label: "Other Tracks", items: otherTrack }] : [])].map((g) => (
              <div key={g.slug} id={`track-${g.slug}`} className="scroll-mt-24">
                <h3 className="mb-6 flex items-center gap-3 text-2xl font-bold">
                  <span className="h-8 w-1.5 rounded-full bg-secondary" aria-hidden="true" />
                  {g.label}
                  <span className="rounded-full border bg-background px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                    {g.items.length} testimonial{g.items.length !== 1 && "s"}
                  </span>
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {g.items.map((t) => (
                    <TestimonialCard key={t.id} testimonial={t} />
                  ))}
                </div>
              </div>
            ))}

            {dbTestimonials.length === 0 && (
              <div className="text-center text-muted-foreground py-12">
                <p>
                  Testimonials are loaded from the database. If you&apos;re
                  seeing this on the live site, please try again in a
                  moment.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Where reviews come from — review distribution + verification trail */}
      <section
        id="review-platforms"
        aria-labelledby="review-platforms-heading"
        className="py-16 md:py-20 scroll-mt-24"
      >
        <div className="container mx-auto px-4">
          <SectionHeading
            id="review-platforms-heading"
            eyebrow="Where Reviews Come From"
            title="Verify our reputation across three platforms"
            intro="No single source can be gamed without leaving a paper trail — we surface our reviews on every major platform Pune learners actually check."
            center
          />

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: "Google Business Profile",
                href: siteConfig.googleMaps.url,
                rating: `${googleRatingValue.toFixed(1)} ★`,
                count: `${googleReviewCount} reviews`,
                detail:
                  "Canonical source. Unmoderated. Verifiable by anyone with a Google account.",
                cta: "View on Google Maps",
                band: "bg-primary",
              },
              {
                name: "JustDial",
                href: "https://www.justdial.com/Pune/Archer-Infotech-Kothrud/020PXX20-XX20-200101100200-D2J1_BZDET",
                // No rating asserted: the JustDial figure has not been read
                // off the live listing on a recorded date, and quoting an
                // unverified star value here is the same failure that put a
                // stale count into the Google AggregateRating.
                rating: "Independent listing",
                count: "Verified profile",
                detail:
                  "Independent Indian local-business listing platform with multi-year review history.",
                cta: "View JustDial listing",
                band: "bg-secondary",
              },
              {
                name: "LinkedIn alumni",
                href: siteConfig.social.linkedin,
                rating: "Public profiles",
                count: "Cross-verifiable",
                detail:
                  "Many testimonials link to the student's actual LinkedIn profile — verify employment history independently.",
                cta: "View company page",
                band: "bg-[#0A66C2]",
              },
            ].map((p) => (
              <a
                key={p.name}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-2xl border bg-background transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className={`flex items-center justify-between px-6 py-3 text-white ${p.band}`}>
                  <h3 className="font-semibold">{p.name}</h3>
                  <ExternalLink className="h-4 w-4 opacity-80" aria-hidden="true" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-2 text-2xl font-bold text-foreground">{p.rating}</div>
                  <div className="mb-3 text-sm font-medium text-muted-foreground">{p.count}</div>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{p.detail}</p>
                  <span className="mt-auto text-sm text-primary font-semibold inline-flex items-center gap-1">
                    {p.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Where to go next — internal-link distribution */}
      <section
        id="related"
        aria-labelledby="related-heading"
        className="py-16 md:py-20 bg-muted/40 border-y scroll-mt-24"
      >
        <div className="container mx-auto px-4">
          <SectionHeading
            id="related-heading"
            eyebrow="Keep checking"
            title="Verify the rest of the story"
            intro="Testimonials are one signal. Cross-check the placement record, the trainer roster, and the actual centre on the pages below."
            center
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {[
              {
                href: "/placements",
                icon: Award,
                title: "Placement record",
                detail:
                  "5,000+ placed since 2009, 90% rate, hiring partners, salary bands.",
              },
              {
                href: "/trainers",
                icon: Users,
                title: "Meet the trainers",
                detail:
                  "6-person faculty, 54+ combined years of industry experience.",
              },
              {
                href: "/locations/it-training-in-kothrud",
                icon: MapPin,
                title: "Visit the Kothrud centre",
                detail:
                  "Address, directions, neighbourhood notes — see us in person.",
              },
              {
                href: "/about/facts",
                icon: ShieldCheck,
                title: "Verified facts sheet",
                detail:
                  "Every number, date and claim — sourced and AI-citable.",
              },
            ].map((c) => (
              <TrackedLink
                key={c.href}
                href={c.href}
                className="group flex flex-col rounded-2xl border bg-background p-6 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
                event="related_link_clicked"
                properties={{
                  destination: c.href,
                  location: "testimonials_related",
                }}
              >
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <c.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                  {c.title}
                </h3>
                <p className="text-sm text-muted-foreground">{c.detail}</p>
              </TrackedLink>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs about reviews + credibility — own the trust queries */}
      <FaqSection
        heading="Testimonial &amp; Review FAQs"
        intro="The most-asked credibility questions about Archer Infotech's reviews and student testimonials — verification, authenticity, how to leave one, and what we publish vs. what stays private."
        items={testimonialsFaqs}
        anchorId="testimonial-faqs"
      />

      {/* Bottom CTA */}
      <section className="relative overflow-hidden py-16 md:py-20 gradient-hero text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Ready to become the next testimonial?
          </h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto">
            Book a free demo class, meet a trainer, and pick the batch that
            fits. Most students complete training in 3-6 months and join the
            placement pipeline that produced every review on this page.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <TrackedLink
              href="/contact"
              className={heroPrimaryButton}
              event="cta_clicked"
              properties={{
                cta: "enquire_now",
                location: "testimonials_bottom",
              }}
            >
              Book a Free Demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
            <TrackedLink
              href="/courses"
              className={heroSecondaryButton}
              event="cta_clicked"
              properties={{
                cta: "explore_courses",
                location: "testimonials_bottom",
              }}
            >
              Explore Courses
            </TrackedLink>
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * Inline TestimonialCard — rich card with photo, rating, content,
 * course, placement company, and optional LinkedIn / GitHub badges.
 * Server-rendered for SEO; no client interaction so analytics are
 * attached at the anchor level only.
 */
function TestimonialCard({
  testimonial: t,
}: {
  testimonial: Awaited<
    ReturnType<typeof getAllPublishedTestimonials>
  >[number];
}) {
  return (
    <article className="relative flex h-full min-w-0 flex-col rounded-2xl border bg-background p-6 shadow-sm transition-shadow hover:shadow-lg">
      <Quote className="absolute right-5 top-5 h-9 w-9 text-secondary/20" aria-hidden="true" />
      <div className="flex items-center gap-0.5" aria-label={`${t.rating ?? 5} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            aria-hidden="true"
            className={`h-4 w-4 ${i < (t.rating ?? 5) ? "fill-secondary text-secondary" : "text-muted-foreground/40"}`}
          />
        ))}
      </div>
      <p className="mt-4 flex-grow text-[15px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere]">
        &ldquo;{t.content}&rdquo;
      </p>
      {(t.courseTaken || t.company) && (
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          {t.courseTaken && (
            <span className="rounded-full bg-muted px-2.5 py-1 font-medium">{t.courseTaken}</span>
          )}
          {t.company && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Placed at {t.company}
            </span>
          )}
        </div>
      )}
      <div className="mt-5 flex items-center gap-3 border-t pt-4">
        <Avatar className="h-11 w-11">
          {t.photoUrl && (
            <AvatarImage
              src={t.photoUrl}
              alt={buildTestimonialAlt(t.name, t.company, t.courseTaken)}
            />
          )}
          <AvatarFallback className="bg-primary text-primary-foreground">
            {t.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-grow min-w-0">
          <div className="font-semibold truncate">{t.name}</div>
          {(t.role || t.company) && (
            <div className="text-xs text-muted-foreground truncate">
              {t.role}
              {t.role && t.company && " at "}
              {t.company}
            </div>
          )}
        </div>
        {(t.linkedinUrl || t.githubUrl) && (
          <div className="flex gap-2 shrink-0">
            {t.linkedinUrl && (
              <a
                href={t.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`${t.name} on LinkedIn`}
                className="flex h-8 w-8 items-center justify-center rounded-full border text-muted-foreground hover:border-[#0077B5] hover:text-[#0077B5] transition-colors"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            )}
            {t.githubUrl && (
              <a
                href={t.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`${t.name} on GitHub`}
                className="flex h-8 w-8 items-center justify-center rounded-full border text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
