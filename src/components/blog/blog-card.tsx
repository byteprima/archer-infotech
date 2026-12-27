import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar } from "lucide-react";
import { catVar } from "@/lib/category-theme";

interface BlogCardProps {
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage?: string | null;
  category?: string | null;
  author?: string | null;
  publishedAt?: Date | null;
  createdAt: Date;
  /** Large horizontal card for the lead post on the blog index. */
  featured?: boolean;
}

/**
 * Blog categories are free text ("Programming", "AI & GenAI", "Data & AI",
 * "Career Guide"). Map them onto the course track families so a post wears
 * the same colour as the courses it relates to.
 */
export function blogCategoryTrack(category?: string | null): string {
  const c = (category ?? "").toLowerCase();
  if (c.includes("genai") || c.includes("ai &") || c === "ai") return "generative-ai";
  if (c.includes("data")) return "data-ai";
  if (c.includes("cloud") || c.includes("devops")) return "cloud-devops";
  if (c.includes("career") || c.includes("placement") || c.includes("interview")) return "testing-qa";
  if (c.includes("web") || c.includes("full stack")) return "full-stack-development";
  return "programming";
}

/** "programming" → "Programming"; leaves "AI & GenAI" as written. */
export function tidyCategory(category: string): string {
  return category === category.toLowerCase()
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : category;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function BlogCard({
  title,
  slug,
  excerpt,
  featuredImage,
  category,
  author,
  publishedAt,
  createdAt,
  featured = false,
}: BlogCardProps) {
  const displayDate = publishedAt || createdAt;
  const label = category ? tidyCategory(category) : null;
  const byline = author || "Archer Infotech";

  return (
    <Link
      href={`/blog/${slug}`}
      style={catVar(blogCategoryTrack(category))}
      className={`group relative flex h-full overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:border-[var(--cat)]/40 hover:shadow-xl motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
        featured ? "flex-col md:flex-row" : "flex-col"
      }`}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-1 bg-[var(--cat)]" />

      {/* Cover */}
      <div
        className={`relative shrink-0 overflow-hidden bg-gradient-to-br from-[var(--cat)]/20 to-secondary/10 ${
          featured ? "aspect-video md:aspect-auto md:w-[55%]" : "aspect-video"
        }`}
      >
        {featuredImage ? (
          <Image
            src={featuredImage}
            alt={`${title} — Archer Infotech blog${label ? `, ${label}` : ""}${
              author ? `, by ${author}` : ""
            }`}
            fill
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            sizes={
              featured
                ? "(max-width: 768px) 100vw, 55vw"
                : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            }
            priority={featured}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl font-bold text-[var(--cat)]/30">
              {title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {label && (
          <span className="absolute left-3 top-4 z-10 rounded-full bg-[var(--cat)] px-2.5 py-1 text-xs font-semibold text-white shadow-md">
            {label}
          </span>
        )}
        {featured && (
          <span className="absolute right-3 top-4 z-10 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-foreground shadow-md">
            Latest
          </span>
        )}
      </div>

      {/* Body */}
      <div className={`flex flex-1 flex-col ${featured ? "p-6 md:p-8" : "p-5"}`}>
        <h3
          className={`font-bold leading-snug text-foreground transition-colors group-hover:text-[var(--cat)] ${
            featured ? "text-xl md:text-2xl line-clamp-3" : "text-lg line-clamp-2"
          }`}
        >
          {title}
        </h3>
        {excerpt && (
          <p
            className={`mt-2 text-muted-foreground leading-relaxed ${
              featured ? "text-[15px] line-clamp-4" : "text-sm line-clamp-3"
            }`}
          >
            {excerpt}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center gap-3 border-t pt-4">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--cat)]/10 text-xs font-bold text-[var(--cat)]"
            >
              {initials(byline)}
            </span>
            <span className="min-w-0 flex-1 text-xs">
              <span className="block truncate font-semibold text-foreground">{byline}</span>
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <time dateTime={displayDate.toISOString()}>
                  {displayDate.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
              </span>
            </span>
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-muted-foreground transition-all group-hover:border-[var(--cat)] group-hover:bg-[var(--cat)] group-hover:text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
          <span className="sr-only">Read article</span>
        </div>
      </div>
    </Link>
  );
}
