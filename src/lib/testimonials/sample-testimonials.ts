/**
 * Demo testimonials that must never reach a public page.
 *
 * src/db/seed.ts inserted ten sample testimonials into the production
 * database in one batch on 2026-04-09. Eight of them are invented people
 * (generic names, one per big-name employer, all 5 stars) and were being
 * published on /, /testimonials, /placements and course pages, with Review
 * structured data. Audit 2026-12-20, finding SPAM-002 (P0).
 *
 * A row is treated as sample data only when BOTH the name matches the seed
 * list AND it was created in the seed batch window. A real student who
 * happens to share one of these common names, added later through /admin,
 * still shows.
 *
 * Amit Patil and Bhushan Patil were in the same batch but read like real
 * Google reviews, so they are not filtered here. The owner should confirm
 * them against the Google Business Profile.
 */
const SAMPLE_NAMES = new Set([
  "priya sharma",
  "rahul kulkarni",
  "sneha joshi",
  "vikram deshmukh",
  "anjali mehta",
  "karan singh",
  "neha pawar",
  "saurabh jadhav",
]);

// The seed batch ran on 2026-04-09. One day either side covers any
// timezone difference between the build machine and UTC.
const SEED_WINDOW_START = Date.UTC(2026, 3, 8);
const SEED_WINDOW_END = Date.UTC(2026, 3, 11);

export function isSampleTestimonial(row: {
  name: string;
  createdAt: Date | number | string | null;
}): boolean {
  if (!SAMPLE_NAMES.has(row.name.trim().toLowerCase())) return false;
  if (row.createdAt == null) return true;
  const t = new Date(row.createdAt).getTime();
  if (Number.isNaN(t)) return true;
  return t >= SEED_WINDOW_START && t < SEED_WINDOW_END;
}
