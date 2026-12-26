import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

interface RelatedReadingPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
}

interface RelatedReadingProps {
  posts: RelatedReadingPost[];
  /**
   * Course title — used in the section heading so each course page
   * shows a context-appropriate intro. e.g. "Related reading on Python".
   */
  courseTitle: string;
}

/**
 * "Related reading from the blog" block — links from a course detail
 * page to 2–3 contextually relevant blog posts. Pillar 5 P5-28.
 *
 * Why this matters:
 *   - Builds course → blog → other-course internal-link chains the
 *     topic-cluster web Google rewards.
 *   - Gives prospective learners a soft, trust-building entry point
 *     ("read this guide first") instead of a hard "enrol now" CTA.
 *   - Each blog post earns inbound links from every course page whose
 *     keywords match — distributes link equity across the topic.
 *
 * Renders nothing if there are no matched posts so courses without a
 * matching blog yet don't show an empty section.
 */
/** One colour per card, cycling navy → teal → amber. */
const TONES = [
  { band: "from-primary to-[oklch(0.42_0.1_262)]", hover: "group-hover:text-primary", link: "text-primary" },
  { band: "from-accent to-[oklch(0.48_0.1_200)]", hover: "group-hover:text-accent", link: "text-accent" },
  { band: "from-secondary to-[oklch(0.5_0.17_45)]", hover: "group-hover:text-secondary", link: "text-secondary" },
];

export function RelatedReading({ posts, courseTitle }: RelatedReadingProps) {
  if (posts.length === 0) return null;

  return (
    <section
      aria-labelledby="related-reading-heading"
      className="border-t bg-muted/20 py-16 md:py-20"
    >
      <div className="container mx-auto px-4">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary">
            Related Reading
          </p>
          <h2
            id="related-reading-heading"
            className="mt-3 text-2xl md:text-3xl font-bold text-balance"
          >
            From the Archer Infotech blog: {courseTitle}
          </h2>
          <p className="mt-3 text-base text-muted-foreground leading-relaxed">
            Long-form guides, career advice and tutorials our trainers
            have written on topics relevant to this course.
          </p>
        </div>

        <ul className="grid gap-6 list-none p-0 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => {
            const tone = TONES[i % TONES.length]!;
            return (
              <li key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {/* Colour band standing in for a cover image. */}
                  <span className={`relative flex h-20 items-end overflow-hidden bg-gradient-to-br ${tone.band} px-6 pb-3`}>
                    <span aria-hidden="true" className="absolute -right-6 -top-8 h-28 w-28 rounded-full border-[14px] border-white/15 transition-transform duration-500 motion-safe:group-hover:scale-110" />
                    <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {post.category ?? "Blog"}
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-6">
                    <h3 className={`text-base md:text-lg font-bold text-foreground transition-colors line-clamp-2 ${tone.hover}`}>
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-2 flex-grow text-sm leading-6 text-muted-foreground line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                    <span className={`mt-5 inline-flex items-center text-sm font-semibold ${tone.link}`}>
                      Read article
                      <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-lg border bg-background px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-muted"
          >
            Browse all blog posts
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
