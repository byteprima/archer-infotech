import Link from "next/link";
import Image from "next/image";
import { Tag, TrendingUp, Calendar, ArrowRight, GraduationCap } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { categoryPath } from "@/lib/blog/category-slug";
import { catVar } from "@/lib/category-theme";
import { blogCategoryTrack, tidyCategory } from "@/components/blog/blog-card";

interface RecentPost {
  id: number;
  title: string;
  slug: string;
  featuredImage: string | null;
  publishedAt: Date | null;
}

interface BlogSidebarProps {
  categories?: string[];
  recentPosts?: RecentPost[];
  currentCategory?: string;
}

/**
 * Category names arrive with inconsistent casing ("programming" and
 * "Programming" are the same category, and categoryPath() sends both to the
 * same URL). Show each once.
 */
function uniqueCategories(categories: string[]): string[] {
  const seen = new Map<string, string>();
  for (const c of categories) {
    const key = c.trim().toLowerCase();
    // Prefer the properly-cased spelling when both exist.
    if (!seen.has(key) || seen.get(key) === seen.get(key)?.toLowerCase()) {
      seen.set(key, c.trim());
    }
  }
  return [...seen.values()];
}

export function BlogSidebar({
  categories = [],
  recentPosts = [],
  currentCategory,
}: BlogSidebarProps) {
  const cats = uniqueCategories(categories);
  const current = currentCategory?.toLowerCase();

  return (
    <aside className="space-y-6 lg:sticky lg:top-24">
      {/* Categories */}
      {cats.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-background shadow-sm">
          <h2 className="flex items-center gap-2 border-b px-5 py-4 text-base font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/10">
              <Tag className="h-4 w-4 text-secondary" aria-hidden="true" />
            </span>
            Categories
          </h2>
          <ul className="p-2 list-none">
            <li>
              <Link
                href="/blog"
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  !current ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${!current ? "bg-white" : "bg-primary"}`} aria-hidden="true" />
                <span className="flex-1 font-medium">All articles</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
            {cats.map((category) => {
              const active = current === category.toLowerCase();
              return (
                <li key={category}>
                  <Link
                    href={categoryPath(category)}
                    style={catVar(blogCategoryTrack(category))}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      active ? "bg-[var(--cat)] text-white" : "hover:bg-[var(--cat)]/[0.07]"
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${active ? "bg-white" : "bg-[var(--cat)]"}`} aria-hidden="true" />
                    <span className="flex-1 font-medium">{tidyCategory(category)}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Recent Posts */}
      {recentPosts.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-background shadow-sm">
          <h2 className="flex items-center gap-2 border-b px-5 py-4 text-base font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15">
              <TrendingUp className="h-4 w-4 text-accent" aria-hidden="true" />
            </span>
            Recent Posts
          </h2>
          <ol className="divide-y list-none p-0">
            {recentPosts.map((post, i) => (
              <li key={post.id}>
                <Link href={`/blog/${post.slug}`} className="group flex gap-3 px-5 py-4 transition-colors hover:bg-muted/50">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20">
                    {post.featuredImage ? (
                      <Image
                        src={post.featuredImage}
                        alt={`${post.title} — Archer Infotech blog`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="56px"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-lg font-bold text-primary/30">
                          {post.title.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <span className="absolute left-0 top-0 rounded-br-md bg-primary px-1.5 text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-primary">
                      {post.title}
                    </h3>
                    {post.publishedAt && (
                      <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <time dateTime={post.publishedAt.toISOString()}>
                          {post.publishedAt.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </time>
                      </div>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* CTA Card */}
      <div className="relative overflow-hidden rounded-2xl gradient-hero p-6 text-white shadow-lg">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "18px 18px" }}
        />
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-secondary/30 blur-2xl" />
        <div className="relative">
          <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <GraduationCap className="h-5 w-5 text-secondary-bright" aria-hidden="true" />
          </span>
          <h2 className="mb-2 text-lg font-bold">Want to Learn More?</h2>
          <p className="mb-5 text-sm text-white/75">
            Explore our industry-leading IT courses with placement assistance.
          </p>
          <TrackedLink
            href="/courses"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground shadow-md transition-colors hover:bg-secondary/90"
            event="blog_sidebar_cta_clicked"
            properties={{ cta: "view_courses", location: "blog_sidebar" }}
          >
            View Courses
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </TrackedLink>
        </div>
      </div>
    </aside>
  );
}
