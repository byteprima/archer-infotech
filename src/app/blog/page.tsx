import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlogCard } from "@/components/blog/blog-card";
import { BlogSidebar } from "@/components/blog/blog-sidebar";
import { BlogListingJsonLd, BlogBreadcrumbJsonLd } from "@/components/blog/blog-json-ld";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { getPublishedPosts, getCategories, getRecentPosts } from "@/lib/actions/blog";
import { siteConfig } from "@/data/site-config";
import { buildPageMetadata } from "@/lib/seo";
import { categoryPath } from "@/lib/blog/category-slug";
import Image from "next/image";
import { PenLine, BookOpen, Layers, CalendarDays, Sparkles } from "lucide-react";
import { StatBand } from "@/components/page/stat-band";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { HeroBackdrop } from "@/components/page/hero-backdrop";
import { catVar } from "@/lib/category-theme";
import { blogCategoryTrack, tidyCategory } from "@/components/blog/blog-card";

export const metadata: Metadata = buildPageMetadata({
  // P3-22 — original "Blog" alone rendered as 22-char `<title>` after the
  // " | Archer Infotech" suffix, below Google's snippet floor.
  title: "IT Training Blog — Java, Python, AI, Cloud & Careers",
  description: `Read the latest articles, tutorials and insights from ${siteConfig.name}. Stay updated on IT trends, programming tips, career advice, and Pune training news.`,
  path: "/blog",
});

interface BlogPageProps {
  searchParams: Promise<{ category?: string; tag?: string; page?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const category = params.category;
  const tag = params.tag;
  const page = parseInt(params.page || "1", 10);

  // P5-06: category filtering now lives at the clean path
  // /blog/category/<slug>. Redirect the legacy ?category= query so link
  // equity and crawl signals consolidate on the canonical URL. Tag
  // filtering stays as a query view on /blog (lower priority).
  if (category) {
    const tail = page > 1 ? `?page=${page}` : "";
    redirect(`${categoryPath(category)}${tail}`);
  }

  // Preserve active filters across pagination links
  const filterQS = [
    category ? `category=${encodeURIComponent(category)}` : null,
    tag ? `tag=${encodeURIComponent(tag)}` : null,
  ]
    .filter(Boolean)
    .join("&");
  const filterTail = filterQS ? `&${filterQS}` : "";

  const [{ posts, totalPages, totalCount }, categories, recentPosts] = await Promise.all([
    getPublishedPosts({ page, limit: 9, category, tag }),
    getCategories(),
    getRecentPosts(5),
  ]);

  // Three newest covers for the hero stack; newest date for the stat band.
  const coverStack = recentPosts.slice(0, 3);
  const newest = recentPosts[0]?.publishedAt ?? posts[0]?.publishedAt ?? null;
  const latestDate = newest
    ? newest.toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "—";
  // Lead post only on the plain first page — on a tag view or page 2 the
  // "latest" framing would be wrong.
  const showFeatured = page === 1 && !tag && !category && posts.length > 1;
  // One chip per category, ignoring case-only duplicates.
  const heroCategories = [
    ...new Map(categories.map((c) => [c.trim().toLowerCase(), c.trim()])).values(),
  ].map((c) => categories.find((x) => x.trim().toLowerCase() === c.toLowerCase() && x !== x.toLowerCase()) ?? c);

  return (
    <>
      {/* JSON-LD Structured Data */}
      <BlogListingJsonLd posts={posts} />
      <BlogBreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
        ]}
      />

      {/* ───────────────────────── Hero ───────────────────────── */}
      <section className="relative overflow-hidden gradient-hero text-white">
        <HeroBackdrop />
        <div className="relative container mx-auto px-4 pt-10 pb-24 md:pt-12 md:pb-32">
          <Breadcrumbs variant="light" items={[{ name: "Blog" }]} />
          <div className="mt-6 grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white/90">
              <PenLine className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
              Written by the trainers who teach at our Kothrud centre
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
              Blog
            </h1>
            <p className="text-lg text-white/80 leading-relaxed">
              Stay updated with the latest in technology, programming tutorials,
              career tips, and insights from our expert trainers.
            </p>
          </div>
          {/* Topic shortcuts — same destinations as the sidebar list. */}
          {heroCategories.length > 0 && (
            <nav aria-label="Blog topics" className="mt-8 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-white/60">Browse:</span>
              {heroCategories.map((c) => (
                <Link
                  key={c}
                  href={categoryPath(c)}
                  style={catVar(blogCategoryTrack(c))}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-white hover:text-primary"
                >
                  <span className="h-2 w-2 rounded-full bg-[var(--cat)] ring-2 ring-white/50" aria-hidden="true" />
                  {tidyCategory(c)}
                </Link>
              ))}
              <span className="ml-1 text-sm text-white/60">· {totalCount} articles</span>
            </nav>
          )}
          </div>

          {/* Fanned stack of the three newest covers — decorative, links
              already exist below, so hidden from assistive tech. */}
          {coverStack.length > 0 && (
            <div aria-hidden="true" className="relative hidden h-80 lg:block">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-secondary/30 via-transparent to-accent/30 blur-2xl" />
              {coverStack.map((p, i) => (
                <div
                  key={p.slug}
                  className={`absolute left-1/2 top-1/2 w-72 overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl transition-transform duration-500 ${
                    i === 0
                      ? "z-30 -translate-x-1/2 -translate-y-1/2"
                      : i === 1
                        ? "z-20 -translate-x-[15%] -translate-y-[62%] rotate-6"
                        : "z-10 -translate-x-[85%] -translate-y-[38%] -rotate-6"
                  }`}
                >
                  <div className="relative aspect-video bg-gradient-to-br from-primary/30 to-secondary/30">
                    {p.featuredImage && (
                      <Image src={p.featuredImage} alt="" fill sizes="288px" className="object-cover" />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 text-xs font-bold text-foreground">{p.title}</p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary">
                      {p.publishedAt
                        ? p.publishedAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                        : "Archer Infotech blog"}
                    </p>
                  </div>
                </div>
              ))}
              {/* Floating badges */}
              <span className="absolute -left-2 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-xl">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Roadmaps · careers · tutorials
              </span>
              <span className="absolute -right-2 top-2 z-40 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground shadow-xl">
                <PenLine className="h-3.5 w-3.5" />
                By our trainers
              </span>
            </div>
          )}
          </div>
        </div>
      </section>

      <StatBand
        label="The blog at a glance"
        stats={[
          { value: String(totalCount), label: "Articles published", icon: BookOpen, tone: "bg-primary/10 text-primary", bar: "bg-primary" },
          { value: String(heroCategories.length), label: "Topics covered", icon: Layers, tone: "bg-accent/15 text-accent", bar: "bg-accent" },
          { value: latestDate, label: "Latest article", icon: CalendarDays, tone: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
          { value: "Free", label: "To read, no sign-up", icon: Sparkles, tone: "bg-[#7A4AA0]/10 text-[#7A4AA0]", bar: "bg-[#7A4AA0]" },
        ]}
      />

      {/* Summary block — audit 2026-08-17. Individual posts all carry one;
          this index did not, so a retrieval engine reading the top of the
          listing found a card grid and no statement of what the blog is or
          who writes it. Renders only on the unfiltered index: on a tag view
          the summary would describe the wrong thing. */}
      {!tag && (
        <DefinitiveAnswer eyebrow="What is the Archer Infotech blog?" variant="feature">
          {/* One template literal, not interleaved JSX expressions. React
              emits an HTML comment node between adjacent expressions, so
              `across {n} categories.` serialises as
              `across<!-- -->4 categories<!-- -->.` — invisible in a browser,
              but a naive tag-stripping extractor turns each comment into a
              space and reads "4 categories ." This block exists for exactly
              those extractors, so it ships as a single text node. */}
          {`The Archer Infotech blog is written by the trainers who teach at our Kothrud, Pune centre, covering Java, Python, full stack development, AI, cloud and DevOps across ${
            heroCategories.length > 0
              ? `${heroCategories.length} categories`
              : "several categories"
          }. It is aimed at three readers: students choosing a first course, freshers preparing for interviews at Pune companies, and working professionals upskilling around a job. Posts fall into four kinds — learning roadmaps, Pune hiring and salary context, interview preparation, and step-by-step technical tutorials. Every post carries a named author and a visible published date.`}
        </DefinitiveAnswer>
      )}

      {/* Main Content */}
      <section className="py-12 md:py-16 bg-muted/30 border-t">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-4 gap-8 lg:gap-10">
            {/* Posts Grid */}
            <div className="lg:col-span-3">
              {/* Active filter chip (category or tag) */}
              {(category || tag) && (
                <div className="mb-6 flex items-center gap-2 flex-wrap">
                  <span className="text-muted-foreground">Filtered by:</span>
                  {category && (
                    <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                      {category}
                    </span>
                  )}
                  {tag && (
                    <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-medium">
                      #{tag}
                    </span>
                  )}
                  <Link href="/blog">
                    <Button variant="ghost" size="sm">
                      Clear
                    </Button>
                  </Link>
                </div>
              )}

              {posts.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">No Posts Found</h2>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">
                    {tag
                      ? `There are no posts tagged "${tag}" yet.`
                      : category
                        ? `There are no posts in the "${category}" category yet.`
                        : "We haven't published any blog posts yet. Check back soon!"}
                  </p>
                  {(category || tag) && (
                    <Link href="/blog">
                      <Button>View All Posts</Button>
                    </Link>
                  )}
                </div>
              ) : (
                <>
                  {/* Lead post, large, on the unfiltered first page. */}
                  {showFeatured && (
                    <div className="mb-10">
                      <BlogCard
                        featured
                        title={posts[0]!.title}
                        slug={posts[0]!.slug}
                        excerpt={posts[0]!.excerpt}
                        featuredImage={posts[0]!.featuredImage}
                        category={posts[0]!.category}
                        author={posts[0]!.author}
                        publishedAt={posts[0]!.publishedAt}
                        createdAt={posts[0]!.createdAt}
                      />
                    </div>
                  )}

                  <div className="mb-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                        {showFeatured ? "More to read" : "Articles"}
                      </p>
                      <h2 className="text-2xl font-bold tracking-tight">
                        {showFeatured ? "Latest articles" : `Page ${page}`}
                      </h2>
                    </div>
                  </div>

                  {/* Posts Grid */}
                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {(showFeatured ? posts.slice(1) : posts).map((post) => (
                      <BlogCard
                        key={post.id}
                        title={post.title}
                        slug={post.slug}
                        excerpt={post.excerpt}
                        featuredImage={post.featuredImage}
                        category={post.category}
                        author={post.author}
                        publishedAt={post.publishedAt}
                        createdAt={post.createdAt}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav aria-label="Blog pages" className="mt-12 flex flex-wrap items-center justify-center gap-2 rounded-2xl border bg-background p-3 shadow-sm">
                      {page > 1 && (
                        <Link href={`/blog?page=${page - 1}${filterTail}`}>
                          <Button variant="outline" size="sm">&larr; Previous</Button>
                        </Link>
                      )}
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                        <Link key={p} href={`/blog?page=${p}${filterTail}`}>
                          <Button
                            variant={p === page ? "default" : "outline"}
                            size="sm"
                            className="min-w-[36px]"
                          >
                            {p}
                          </Button>
                        </Link>
                      ))}
                      {page < totalPages && (
                        <Link href={`/blog?page=${page + 1}${filterTail}`}>
                          <Button variant="outline" size="sm">Next &rarr;</Button>
                        </Link>
                      )}
                    </nav>
                  )}
                </>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <BlogSidebar
                categories={categories}
                recentPosts={recentPosts}
                currentCategory={category}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
