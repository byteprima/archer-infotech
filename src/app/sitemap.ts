import { MetadataRoute } from "next";
import { courses, categories } from "@/data/courses";
import { bootcamps } from "@/data/bootcamps";
import { publishedFoundationCourses } from "@/data/careercode-foundations";
import { FYI_LAST_REVIEWED, FYI_PATH } from "@/data/final-year-internship";
import { teamMembers } from "@/data/team";
import { neighbourhoods } from "@/data/locations";
import { studentCities } from "@/data/student-cities";
import { audiences } from "@/data/audiences";
import { courseLocations } from "@/data/course-locations";
import { comparisons } from "@/data/comparisons";
import { listicles } from "@/data/listicles";
import {
  getAllPublishedSlugsWithDates,
  getCategories,
} from "@/lib/actions/blog";
import { categoryToSlug } from "@/lib/blog/category-slug";
import {
  EVERGREEN_LAST_REVIEWED,
  HOME_LAST_REVIEWED,
  LOCATIONS_LAST_REVIEWED,
  COURSE_LAST_REVIEWED,
  BOOTCAMP_LAST_REVIEWED,
  NEW_ASSETS_LAST_REVIEWED,
  COURSE_CATALOG_LAST_REVIEWED,
  ENTITY_FACTS_LAST_REVIEWED,
  PRESS_LAST_REVIEWED,
  ABOUT_LAST_REVIEWED,
  STUDENT_CITIES_LAST_REVIEWED,
  isoToDate,
} from "@/lib/seo/content-dates";
import { questionCategories } from "@/data/questions";
import { courseVideos } from "@/data/course-videos";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://archerinfotech.in";

// Real content-review dates per route family. Previously every URL stamped
// `new Date()`, so Google saw every URL as "modified today, every day" — a
// well-known lastmod-discounting signal. Each route family now carries its
// actual editorial review date and only bumps when that review happens.
const EVERGREEN = isoToDate(EVERGREEN_LAST_REVIEWED);
const HOME = isoToDate(HOME_LAST_REVIEWED);
const COURSE = isoToDate(COURSE_LAST_REVIEWED);
const BOOTCAMP = isoToDate(BOOTCAMP_LAST_REVIEWED);
const NEW_ASSETS = isoToDate(NEW_ASSETS_LAST_REVIEWED);
const LOCATIONS = isoToDate(LOCATIONS_LAST_REVIEWED);
const COURSE_CATALOG = isoToDate(COURSE_CATALOG_LAST_REVIEWED);
const ENTITY_FACTS = isoToDate(ENTITY_FACTS_LAST_REVIEWED);
const PRESS = isoToDate(PRESS_LAST_REVIEWED);
const ABOUT = isoToDate(ABOUT_LAST_REVIEWED);
const STUDENT_CITIES = isoToDate(STUDENT_CITIES_LAST_REVIEWED);

// Render at request time, not build time. The production image is built
// without DATABASE_URL, so building this statically drops every DB-backed URL
// (blog posts + blog categories) from the sitemap. Generating on demand lets
// the DB-backed sections populate from the live database.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages use route-family review dates so a focused content update
  // does not claim unrelated evergreen pages changed too.
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: HOME, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/about`, lastModified: ABOUT, changeFrequency: "monthly", priority: 0.8 },
    // P8-30 (2026-06-06): /about/facts is the AI-Briefing fact sheet —
    // designed to be the canonical source LLMs cite for grounding queries.
    // Higher priority (0.6) than /press because it's the entity-defining
    // page for AI retrievers.
    { url: `${baseUrl}/about/facts`, lastModified: ENTITY_FACTS, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/courses`, lastModified: COURSE_CATALOG, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/placements`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
    // P7-26 flagship trust page (2026-06-10) — student reviews +
    // testimonials hub with Review schema + AggregateRating from the
    // Google review feed. Priority 0.8 to match /placements: both
    // are top-of-funnel proof surfaces.
    { url: `${baseUrl}/testimonials`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/corporate-training`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/internships`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}${FYI_PATH}`, lastModified: isoToDate(FYI_LAST_REVIEWED), changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/batch-schedule`, lastModified: EVERGREEN, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: EVERGREEN, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/press`, lastModified: PRESS, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/tools/pune-it-salary-calculator`, lastModified: NEW_ASSETS, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/tools/pune-it-career-roadmap`, lastModified: NEW_ASSETS, changeFrequency: "monthly", priority: 0.7 },
    // P6-13 — Pune IT Hiring Report 2026 landing page (live preview +
    // gated download). PDF lands early Q3 2026; the on-site page is the
    // crawlable asset today.
    { url: `${baseUrl}/reports`, lastModified: NEW_ASSETS, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/reports/pune-it-hiring-report-2026`, lastModified: NEW_ASSETS, changeFrequency: "monthly", priority: 0.7 },
    // Glossary — Pune IT term reference (2026-06-07).
    // High AI-engine-citation value: DefinedTermSet schema + per-term anchors.
    { url: `${baseUrl}/glossary`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.6 },
    // Interview questions bank (2026-06-07) — FAQPage schema, high AI-engine
    // citation value for "X interview questions" long-tail queries.
    { url: `${baseUrl}/interview-questions/pune-it-freshers-2026`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.7 },
    // P5-24 Q&A hub + 7 category pages (2026-06-10) — PAA-style queries
    // about Archer Infotech + Pune IT careers. FAQPage schema per category.
    { url: `${baseUrl}/questions`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.7 },
    // Legal pages — shipped 2026-05-08 (P4-22 canonicals) but were missing
    // from the sitemap. Low priority + yearly cadence — they rarely change,
    // but inclusion is a baseline trust signal for Google + AI crawlers
    // doing site-wide policy checks. 2026-06-04.
    { url: `${baseUrl}/privacy-policy`, lastModified: EVERGREEN, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms-of-service`, lastModified: EVERGREEN, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Category landing pages — refreshed with rich content in P4-11 (2026-05-08).
  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${baseUrl}/courses/${category.slug}`,
    lastModified: EVERGREEN,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Course pages — curriculum last reviewed COURSE_LAST_REVIEWED (Pillar 1 #6).
  // Bootcamp-category courses are EXCLUDED: their /courses/bootcamps/<slug>
  // URLs 301-redirect to the canonical /bootcamps/<slug> page (see
  // courses/[category]/[slug]/page.tsx). Listing redirecting URLs in the
  // sitemap wastes crawl budget and erodes sitemap trust — the canonical
  // versions are already emitted via bootcampPages below.
  const coursePages: MetadataRoute.Sitemap = courses
    .filter((course) => course.categorySlug !== "bootcamps")
    .map((course) => ({
      url: `${baseUrl}/courses/${course.categorySlug}/${course.slug}`,
      lastModified: COURSE,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

  // Dedicated watch pages are the canonical homes for VideoObject markup.
  // Course pages still show the embeds, but are not watch pages and therefore
  // must not claim video-indexing eligibility in structured data.
  const videoPages: MetadataRoute.Sitemap = Object.keys(courseVideos).map(
    (slug) => ({
      url: `${baseUrl}/videos/${slug}`,
      lastModified: COURSE,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    }),
  );

  // Blog post pages — each post's TRUE updatedAt (fallback publishedAt).
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const rows = await getAllPublishedSlugsWithDates();
    blogPages = rows.map(({ slug, updatedAt, publishedAt }) => ({
      url: `${baseUrl}/blog/${slug}`,
      lastModified: updatedAt ?? publishedAt ?? EVERGREEN,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));
  } catch (error) {
    console.log("Could not fetch blog slugs for sitemap:", error);
  }

  // Blog category pages — clean paths (P5-06, shipped 2026-05-25).
  let blogCategoryPages: MetadataRoute.Sitemap = [];
  try {
    const categories = await getCategories();
    blogCategoryPages = categories.map((name) => ({
      url: `${baseUrl}/blog/category/${categoryToSlug(name)}`,
      lastModified: NEW_ASSETS,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.log("Could not fetch blog categories for sitemap:", error);
  }

  // Bootcamps — BOOTCAMP_LAST_REVIEWED (P4-13 Related-Courses block).
  const bootcampListingPage: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/bootcamps`, lastModified: BOOTCAMP, changeFrequency: "weekly", priority: 0.9 },
  ];
  const bootcampPages: MetadataRoute.Sitemap = bootcamps.map((bootcamp) => ({
    url: `${baseUrl}/bootcamps/${bootcamp.slug}`,
    lastModified: BOOTCAMP,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  // CareerCode Foundational Track course pages (only the published ones).
  const careerCodeFoundationPages: MetadataRoute.Sitemap = publishedFoundationCourses.map((c) => ({
    url: `${baseUrl}/bootcamps/careercode/${c.slug}`,
    lastModified: BOOTCAMP,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Trainer pages — Pillar 1 #18 (E-E-A-T author bylines, evergreen cadence).
  const trainerListingPage: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/trainers`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.7 },
  ];
  const trainerPages: MetadataRoute.Sitemap = teamMembers.map((trainer) => ({
    url: `${baseUrl}/trainers/${trainer.id}`,
    lastModified: EVERGREEN,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Neighbourhood location pages (P4-15 + P4-21 refresh 2026-06-10).
  // Locations now have their own LOCATIONS_LAST_REVIEWED constant
  // independent of NEW_ASSETS — see content-dates.ts for the rationale.
  const locationListingPage: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/locations`, lastModified: LOCATIONS, changeFrequency: "monthly", priority: 0.7 },
  ];
  const locationPages: MetadataRoute.Sitemap = neighbourhoods.map((area) => ({
    url: `${baseUrl}/locations/${area.slug}`,
    lastModified: LOCATIONS,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  // Hub index pages for the city / audience / course-location clusters,
  // added 2026-07-03 to de-orphan those families (they previously had no hub
  // and stalled at "discovered / not indexed" in GSC).
  const cityFeederHub: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/it-training-in-pune-for`, lastModified: STUDENT_CITIES, changeFrequency: "monthly", priority: 0.7 },
  ];
  const cityFeederPages: MetadataRoute.Sitemap = studentCities.map((c) => ({
    url: `${baseUrl}/it-training-in-pune-for/${c.slug}`,
    lastModified: STUDENT_CITIES,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Audience-intent landing pages (P4-17, 2026-05-25).
  const audienceHub: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/courses/for`, lastModified: NEW_ASSETS, changeFrequency: "monthly", priority: 0.7 },
  ];
  const audiencePages: MetadataRoute.Sitemap = audiences.map((a) => ({
    url: `${baseUrl}/courses/for/${a.slug}`,
    lastModified: NEW_ASSETS,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // P4-16 course × location combo landing pages (2026-06-10).
  const courseLocationHub: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/courses/in`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/placement-drives`, lastModified: EVERGREEN, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/seminars`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.6 },
  ];
  const courseLocationPages: MetadataRoute.Sitemap = courseLocations.map(
    (c) => ({
      url: `${baseUrl}/courses/in/${c.slug}`,
      lastModified: EVERGREEN,
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  // Comparison pages (P8-10) + the /compare hub — 2026-05-25.
  const compareListingPage: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/compare`, lastModified: NEW_ASSETS, changeFrequency: "monthly", priority: 0.6 },
  ];
  const comparePages: MetadataRoute.Sitemap = comparisons.map((c) => ({
    url: `${baseUrl}/compare/${c.slug}`,
    lastModified: NEW_ASSETS,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // Listicle guide pages (P8-12) + the /guides hub — 2026-05-25.
  const guidesListingPage: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/guides`, lastModified: NEW_ASSETS, changeFrequency: "monthly", priority: 0.6 },
  ];
  const guidePages: MetadataRoute.Sitemap = listicles.map((l) => ({
    url: `${baseUrl}/guides/${l.slug}`,
    lastModified: NEW_ASSETS,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // Q&A category pages (P5-24, 2026-06-10) — 7 PAA-style categories
  // with 10 questions each = 70 Q&As + FAQPage schema per category.
  const questionCategoryPages: MetadataRoute.Sitemap = questionCategories.map(
    (c) => ({
      url: `${baseUrl}/questions/${c.slug}`,
      lastModified: EVERGREEN,
      changeFrequency: "monthly",
      priority: 0.7,
    })
  );

  // Career-path pillar pages (P5-18+, 2026-06-07). Hub + Python pillar live;
  // 3 more pillars (Full Stack, Data Science / AI, First IT Job) ship in
  // future sessions. High priority — these are the deepest content surfaces.
  const careerPathsPages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/career-paths`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/career-paths/java-developer`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/career-paths/python-developer`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/career-paths/full-stack-developer`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/career-paths/data-science-ai`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/career-paths/first-it-job-pune`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/career-paths/cloud-devops-engineer`, lastModified: EVERGREEN, changeFrequency: "monthly", priority: 0.8 },
  ];

  return [
    ...staticPages,
    ...categoryPages,
    ...coursePages,
    ...videoPages,
    ...bootcampListingPage,
    ...bootcampPages,
    ...careerCodeFoundationPages,
    ...trainerListingPage,
    ...trainerPages,
    ...locationListingPage,
    ...locationPages,
    ...cityFeederHub,
    ...cityFeederPages,
    ...audienceHub,
    ...audiencePages,
    ...courseLocationHub,
    ...courseLocationPages,
    ...compareListingPage,
    ...comparePages,
    ...guidesListingPage,
    ...guidePages,
    ...careerPathsPages,
    ...questionCategoryPages,
    ...blogPages,
    ...blogCategoryPages,
  ];
}
