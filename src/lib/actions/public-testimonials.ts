import { unstable_cache } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { matchesCourse } from "@/lib/courses/course-match";
import { testimonials as testimonialsTable } from "@/db/schema";
import { isSampleTestimonial } from "@/lib/testimonials/sample-testimonials";

/**
 * Cached, read-only testimonial fetchers for public pages. Home and
 * /placements previously forced dynamic rendering JUST to read this one
 * table — meaning every request hit the DB and Cloudflare couldn't cache
 * the HTML. Wrapping the lookup with unstable_cache lets the pages become
 * ISR (`revalidate = 600`) without losing freshness — edits show up
 * within ~10 minutes (or immediately via revalidateTag("testimonials")
 * from the admin write path).
 */

/** Home — up to 12 published testimonials, projected to the card-display columns. */
export const getHomeTestimonials = unstable_cache(
  async () => {
    try {
      return await db
        .select({
          id: testimonialsTable.id,
          name: testimonialsTable.name,
          role: testimonialsTable.role,
          company: testimonialsTable.company,
          courseTaken: testimonialsTable.courseTaken,
          content: testimonialsTable.content,
          rating: testimonialsTable.rating,
          photoUrl: testimonialsTable.photoUrl,
          linkedinUrl: testimonialsTable.linkedinUrl,
          githubUrl: testimonialsTable.githubUrl,
          // P8-04 — feeds Review.datePublished in the home-page
          // ReviewListJsonLd. Truthful date from the DB; never invented.
          createdAt: testimonialsTable.createdAt,
        })
        .from(testimonialsTable)
        .where(eq(testimonialsTable.isPublished, true))
        // Was 6 — exactly what the home carousel displays, so every visitor
        // saw the same six. The section now shuffles client-side for variety,
        // which needs a pool bigger than the view. 12 keeps the cached payload
        // a sensible size. Sample rows are dropped before the cap, so they
        // can't take up slots (audit SPAM-002).
        .then((rows) => rows.filter((t) => !isSampleTestimonial(t)).slice(0, 12));
    } catch (error) {
      // The production image is built without a populated SQLite file
      // (bind-mounted only at runtime), so the build-time prerender of `/`
      // would otherwise crash on `no such table`. Return [] → page builds
      // with an empty testimonials section; ISR regen on first real request
      // fills it from the live DB. Same shape as other DB-backed helpers.
      console.error("getHomeTestimonials failed (build-time prerender?)", error);
      return [];
    }
  },
  ["home-testimonials"],
  { revalidate: 600, tags: ["testimonials"] },
);

/** /placements — full row for all published testimonials. */
export const getAllPublishedTestimonials = unstable_cache(
  async () => {
    try {
      const rows = await db
        .select()
        .from(testimonialsTable)
        .where(eq(testimonialsTable.isPublished, true));
      return rows.filter((t) => !isSampleTestimonial(t));
    } catch (error) {
      console.error("getAllPublishedTestimonials failed (build-time prerender?)", error);
      return [];
    }
  },
  ["all-published-testimonials"],
  { revalidate: 600, tags: ["testimonials"] },
);

/**
 * P7-33 — testimonials matched to a specific course title for the
 * course detail page. Matching is exact and comma-aware (see
 * lib/courses/course-match.ts), so a testimonial recorded against
 * "AWS Cloud Computing, DevOps Engineering" appears on both pages and
 * one recorded against "C" appears only on the C page. Returned
 * testimonials feed both the
 * visible "Student feedback" panel and the per-course aggregateRating
 * + review[] block inside `CourseJsonLd` so each course page becomes
 * SERP star-snippet eligible against its own Course schema.
 */
export const getCourseTestimonials = unstable_cache(
  /**
   * Testimonials for one course, keyed on SLUG.
   *
   * Previously keyed on the course TITLE compared against the free-text
   * `courseTaken`. Titles are SEO surface and get rewritten; when "Java Full
   * Stack" became "Java Full Stack Development", eight of ten testimonials
   * detached and every course review snippet went dark. Slugs do not move.
   *
   * The title fallback below is transitional. It covers rows written before
   * migration 0012 backfilled `courseSlug`, and rows added by any path that
   * still only sets the label. Remove it once `courseSlug` is NOT NULL and
   * enforced at every write.
   */
  async (courseSlug: string, courseTitle: string) => {
    try {
      const all = await db
        .select()
        .from(testimonialsTable)
        .where(eq(testimonialsTable.isPublished, true));

      return all.filter(
        (t) =>
          !isSampleTestimonial(t) &&
          (t.courseSlug
            ? t.courseSlug === courseSlug
            : matchesCourse(t.courseTaken, courseTitle)),
      );
    } catch (error) {
      console.error("getCourseTestimonials failed (build-time prerender?)", error);
      return [];
    }
  },
  ["course-testimonials"],
  { revalidate: 600, tags: ["testimonials"] },
);
