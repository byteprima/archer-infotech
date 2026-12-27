import { ListOrdered } from "lucide-react";
import type { TocItem } from "@/lib/blog/toc";

interface TableOfContentsProps {
  items: TocItem[];
  /**
   * Optional H2 label override. Default: "Table of Contents".
   */
  heading?: string;
}

/**
 * Server-rendered table of contents for long-form blog posts. Renders as
 * a semantic `<aside aria-label="Table of contents">` containing an
 * ordered list of anchor links into the post body. Pillar 5 P5-10.
 *
 * Why this matters:
 *   - Time-on-page increases when readers can jump to relevant sections.
 *   - Google occasionally pulls the TOC anchor list into the SERP as
 *     sitelinks.
 *   - The H2/H3 anchor IDs themselves are individually rankable.
 *
 * Visual treatment is intentionally compact — fits inline above the post
 * body without dominating the layout. H3s are nested under their parent
 * H2 with a half-step indent.
 */
export function TableOfContents({
  items,
  heading = "Table of Contents",
}: TableOfContentsProps) {
  if (items.length === 0) return null;

  return (
    <aside
      className="relative mb-8 overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.04] via-background to-secondary/[0.05]"
      aria-label="Table of contents"
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-secondary" />
      <div className="flex items-center gap-3 border-b px-5 py-4 md:px-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
          <ListOrdered className="h-4 w-4" aria-hidden="true" />
        </span>
        <h2 className="text-base font-bold text-foreground md:text-lg">{heading}</h2>
        <span className="ml-auto whitespace-nowrap rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {items.filter((i) => i.level !== 3).length} sections
        </span>
      </div>
      <ol className="list-none gap-x-6 p-3 text-sm sm:columns-2 md:p-4">
        {items.map((item) => {
          const n = items.filter((i) => i.level !== 3).indexOf(item) + 1;
          return (
            <li key={item.id} className={`break-inside-avoid ${item.level === 3 ? "pl-9" : ""}`}>
              <a
                href={`#${item.id}`}
                className="group flex items-start gap-3 rounded-lg px-2 py-1.5 text-muted-foreground transition-colors hover:bg-primary/[0.06] hover:text-primary"
              >
                {item.level !== 3 && (
                  <span className="mt-px flex h-5 w-6 shrink-0 items-center justify-center rounded-md bg-secondary/10 text-[11px] font-bold tabular-nums text-secondary group-hover:bg-secondary group-hover:text-white">
                    {String(n).padStart(2, "0")}
                  </span>
                )}
                <span className="leading-snug">{item.text}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
