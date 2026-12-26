// ISR — re-render every 10 min instead of every request. Combined with the
// Cloudflare s-maxage headers in next.config, repeat visits hit the edge
// cache; LCP variance drops. revalidateTag("testimonials") in the admin
// write path makes edits show up immediately.
export const revalidate = 600;

import type { Metadata } from "next";
import Link from "next/link";
import nextDynamic from "next/dynamic";
import { HeroSection } from "@/components/home/hero-section";
import { USPSection } from "@/components/home/usp-section";
import { CompaniesSection } from "@/components/home/companies-section";
import { CTASection } from "@/components/home/cta-section";

/* Below-the-fold client components — lazy-imported so each ships in
 * its own chunk that hydrates on idle, not blocking initial paint /
 * TBT. ssr stays on (default) so HTML still renders for SEO + AI
 * crawlers. P-3 perf batch. */
const CoursesSection = nextDynamic(
  () => import("@/components/home/courses-section").then((m) => m.CoursesSection),
);
const BootcampsSection = nextDynamic(
  () => import("@/components/home/bootcamps-section").then((m) => m.BootcampsSection),
);
const TestimonialsSection = nextDynamic(
  () => import("@/components/home/testimonials-section").then((m) => m.TestimonialsSection),
);
import { getHomeTestimonials } from "@/lib/actions/public-testimonials";
import { siteConfig } from "@/data/site-config";
import { getDisplayRating, getPublicReviews } from "@/lib/reviews/rating";
import { buildPageMetadata } from "@/lib/seo";
import { WebSiteJsonLd } from "@/components/seo/json-ld";
import { IconSprite } from "@/components/ui/icon-sprite";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { LastUpdated } from "@/components/seo/last-updated";
import { HOME_LAST_REVIEWED } from "@/lib/seo/content-dates";
import {
  SourceCitations,
  type SourceCitation,
} from "@/components/seo/source-citations";
import { homeFaqs } from "@/data/faqs";

/* Outbound citations for the factual claims this page makes. Each entry
 * has to back something actually stated above it — the Google listing
 * carries the public rating and review count, and the vendor references
 * are the official syllabi/documentation behind the named course tracks.
 * NASSCOM and similar industry bodies were deliberately left out: the
 * homepage makes no national hiring-market claim for them to support, and
 * a citation that backs nothing is noise. Audit 2026-08-06. */
const homeSources: SourceCitation[] = [
  {
    label: "Archer Infotech on Google Maps",
    href: siteConfig.googleMaps.url,
    supports:
      "the public Google rating and student review count quoted on this page.",
  },
  {
    label: "Oracle Java SE documentation",
    href: "https://docs.oracle.com/en/java/javase/",
    supports:
      "the official Java language reference underpinning the Java and Java Full Stack tracks.",
  },
  {
    label: "Python Software Foundation documentation",
    href: "https://docs.python.org/3/",
    supports:
      "the official Python reference underpinning the Python, Data Science and AI/ML tracks.",
  },
  {
    label: "AWS Certification",
    href: "https://aws.amazon.com/certification/",
    supports:
      "the official AWS certification paths the Cloud and DevOps tracks prepare for.",
  },
  {
    label: "Microsoft Credentials",
    href: "https://learn.microsoft.com/en-us/credentials/",
    supports:
      "the official Azure certification paths the Cloud track prepares for.",
  },
];

// Pillar 1 #11 matched <title> to the visible <h1>; since 2026-12-04 the
// title is intentionally shorter than the h1 ("Pune's Most Trusted IT
// Training Institute Since 2009") so the brand suffix fits.
// Home title + description, rewritten 2026-12-04 after a homepage SEO check.
// Title: 40 chars, so buildPageMetadata appends " | Archer Infotech" (58
// total, under its 60-char budget). The old 52-char title was too long for
// the suffix, so the brand never appeared, and "Most Trusted" was an
// unprovable claim. "IT training institute in Pune" is the top
// non-brand query for this page (GSC 2026-11-04..12-01).
// Description: leads with the brand to disambiguate from Archer Aviation /
// Archer Daniels Midland. Kept to 150 chars because the old 174-char text
// was clipped by the 160-char budget to "...partners like…" in the SERP.
export const metadata: Metadata = buildPageMetadata({
  title: `IT Training Institute in Pune Since ${siteConfig.foundingYear}`,
  description:
    "Archer Infotech: IT training institute in Kothrud, Pune since 2009. Java, Python, Full Stack, Data Science, Cloud & AI courses with placement support.",
  path: "/",
});

export default async function HomePage() {
  const siteTestimonials = await getHomeTestimonials();
  const rating = await getDisplayRating();
  // Real Google reviews lead the carousel when the GBP mirror has them,
  // each labelled "Google review"; website testimonials follow. Review and
  // reply text use literal "<br>" for line breaks, converted here.
  const googleReviews = (await getPublicReviews())
    .filter((r) => r.comment)
    .slice(0, 12)
    .map((r, i) => ({
      id: -1 - i,
      name: r.reviewerName ?? "Google user",
      role: null,
      company: null,
      courseTaken: null,
      content: (r.comment ?? "").replace(/<br\s*\/?>/gi, "\n").trim(),
      rating: r.starRating,
      photoUrl: r.reviewerPhotoUrl ?? null,
      linkedinUrl: null,
      githubUrl: null,
      source: "google" as const,
      when: r.createTime ? r.createTime.toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : null,
    }));
  const testimonials = [
    ...googleReviews,
    ...siteTestimonials.map((t) => ({ ...t, source: "website" as const })),
  ];

  return (
    <>
      {/* Icon-sprite defs (star/check/arrow) — defined once here so the home
          sections below can reference them via <use> instead of re-inlining
          each lucide path dozens of times. See components/ui/icon-sprite. */}
      <IconSprite />

      {/* WebSite schema — Sitelinks Searchbox eligibility + brand entity
          anchor for the Knowledge Panel. Homepage only. Audit 2026-06-21. */}
      <WebSiteJsonLd />

      {/* No Review schema for on-site testimonials. Google's review-snippet
          policy treats reviews a business hosts about itself as
          self-serving, and the seeded rows carried invented dates
          (audit 2026-12-20, SPAM-002). The rating lives in the
          Organization schema, sourced from the Google Business Profile. */}

      <HeroSection rating={{ ratingValue: rating.ratingValue, ratingCount: rating.ratingCount }} />

      {/* Definitive Answer Paragraph — first body content the crawler reads.
          ~95 words, factual, every sentence stands alone, AI-citation
          ready. P8-07. */}
      <DefinitiveAnswer
        eyebrow="What is Archer Infotech?"
        variant="feature"
        footer={<LastUpdated iso={HOME_LAST_REVIEWED} label="Last reviewed" />}
      >
        Archer Infotech is an AI-first IT training institute in Kothrud, Pune,
        founded in 2009. It teaches modern full stack development — Java,
        Python, MERN and .NET — alongside Generative AI, Agentic AI, Data
        Science, AWS, DevOps and Cloud, with AI-assisted development built
        into the full stack curriculum rather than taught only as a separate
        subject: the Java, Python and MERN tracks each carry an AI-assisted
        development workflow module covering GitHub Copilot, Claude and
        Cursor. Over 17+ years, more than 10,000 students have been trained
        in these tracks, with 5,000+ placed at MNCs including TCS,
        Infosys, Wipro, Tech Mahindra, Persistent Systems and 100+ other
        hiring partners. The institute records a 90% placement rate across flagship batches
        whose students complete training and clear at least one mock
        interview, and a{" "}
        {rating.ratingValue.toFixed(1)}-star Google rating across{" "}
        {rating.ratingCount} reviews, and is led by trainers with 15+
        years of MNC
        experience. Courses run weekday, weekend and online with lifetime LMS
        access, certification and placement assistance.
      </DefinitiveAnswer>

      {/* Visible freshness stamp — now rendered inside the answer card's
          footer, directly under the claim it dates. */}

      <USPSection />
      <BootcampsSection />
      <CoursesSection />
      <TestimonialsSection
        testimonials={testimonials}
        rating={{ ratingValue: rating.ratingValue, ratingCount: rating.ratingCount }}
      />
      <CompaniesSection />

      {/* Server-rendered FAQ block + FAQPage JSON-LD. AI engines lift these
          Q&A pairs into responses; Google can surface them as Featured
          Snippets and in AI Overviews. P8-08. */}
      <FaqSection
        heading="Archer Infotech — Frequently Asked Questions"
        intro={`The most common questions about Pune’s ${siteConfig.foundingYear}-founded IT training institute, its courses, fees, trainers and placement support.`}
        items={homeFaqs}
        variant="tiles"
      />

      {/* Internal-link surface for high-value hub pages that are otherwise
          reachable only from the footer. The homepage is the most-crawled
          page, so linking here gives Googlebot a strong discovery path.
          Added 2026-07-11 after GSC showed /questions and the Python
          interview guide as "unknown to Google" despite existing footer/
          hub links. Placed after the FAQ block since it is topically the
          same "questions & guides" surface. */}
      <section aria-labelledby="resources-heading" className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <h2 id="resources-heading" className="text-2xl md:text-3xl font-bold tracking-tight">
              More free resources for Pune IT learners
            </h2>
          </div>
          <ul className="grid gap-5 md:grid-cols-3 max-w-5xl mx-auto list-none p-0">
            {[
              {
                href: "/questions",
                title: "IT career questions & answers",
                body: "Straight answers on courses, careers, salaries and placements in Pune.",
                tone: "from-primary to-[oklch(0.42_0.1_262)]",
              },
              {
                href: "/guides",
                title: "Free career guides",
                body: "Step-by-step guides for freshers and career-switchers.",
                tone: "from-secondary to-[oklch(0.5_0.17_45)]",
              },
              {
                href: "/guides/python-interview-questions-pune-freshers-2026",
                title: "Python interview questions for Pune freshers",
                body: "The questions Pune companies actually ask, with answers.",
                tone: "from-accent to-[oklch(0.48_0.1_200)]",
              },
            ].map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-background shadow-sm transition-all duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1"
                >
                  <span aria-hidden="true" className={`h-2 bg-gradient-to-r ${r.tone}`} />
                  <span className="flex flex-1 flex-col p-6">
                    <span className="text-lg font-bold leading-snug group-hover:text-primary transition-colors">
                      {r.title}
                    </span>
                    <span className="mt-2 text-sm text-muted-foreground">{r.body}</span>
                    <span className="mt-auto pt-5 text-sm font-semibold text-primary">
                      Read now <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SourceCitations
        intro="Third-party references for the ratings and certification paths cited above."
        items={homeSources}
        variant="cards"
      />

      <CTASection />
    </>
  );
}
