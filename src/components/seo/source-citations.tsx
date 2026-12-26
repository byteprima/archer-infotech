export interface SourceCitation {
  /** Anchor text — name the source itself, never "click here" / "this page". */
  label: string;
  /** Absolute URL of the source. External by definition. */
  href: string;
  /** The on-page claim this source backs. One clause, no marketing copy. */
  supports: string;
}

interface SourceCitationsProps {
  /** H2 shown above the list. */
  heading?: string;
  /** Optional intro line under the H2. */
  intro?: string;
  items: SourceCitation[];
  /** Optional anchor id (default `sources`). */
  anchorId?: string;
  /** "cards": grid of linked cards (homepage). Same links and text. */
  variant?: "default" | "cards";
}

/**
 * Outbound citation block — names the third-party sources behind the
 * factual claims a page makes.
 *
 * Why this exists: pages here carried zero editorial external links, so
 * every claim (ratings, certification alignment, curriculum scope) was
 * uncorroborated from a crawler's point of view. Retrieval-based engines
 * weight corroborated claims far more heavily than bare assertions, and
 * on-page SEO auditors flag "factual claims with no cited source" as a
 * distinct defect. Audit 2026-08-06.
 *
 * Links are `noopener noreferrer` but deliberately NOT `nofollow` — these
 * are genuine editorial citations to authoritative sources, which is
 * exactly the case where a followed outbound link is the correct signal.
 *
 * Discipline: only cite a source that actually backs a claim made on the
 * page. A decorative link to a well-known domain that supports nothing is
 * worse than no link at all.
 */
/**
 * Publisher colour + one-letter mark for the cards variant, keyed on the
 * link's host. Colours approximate each publisher's own brand; unknown
 * hosts fall back to the site navy.
 */
function publisherFor(href: string): { host: string; mark: string; color: string } {
  let host = href;
  try {
    host = new URL(href).hostname.replace(/^www\./, "");
  } catch {
    /* relative or malformed — show as-is */
  }
  const table: Array<[RegExp, string, string]> = [
    [/google\./, "G", "#4285F4"],
    [/oracle\.com/, "O", "#C74634"],
    [/python\.org/, "Py", "#3776AB"],
    [/aws\.amazon|amazon\.com/, "A", "#FF9900"],
    [/microsoft\.com/, "M", "#0078D4"],
    [/github\.com/, "GH", "#24292F"],
  ];
  const hit = table.find(([re]) => re.test(host));
  return {
    host,
    mark: hit?.[1] ?? host.charAt(0).toUpperCase(),
    color: hit?.[2] ?? "oklch(0.33 0.08 250)",
  };
}

export function SourceCitations({
  heading = "Sources & verification",
  intro,
  items,
  anchorId = "sources",
  variant = "default",
}: SourceCitationsProps) {
  if (items.length === 0) return null;

  if (variant === "cards") {
    return (
      <section id={anchorId} aria-labelledby={`${anchorId}-heading`} className="py-14 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
              Check it yourself
            </p>
            <h2 id={`${anchorId}-heading`} className="text-2xl md:text-3xl font-bold tracking-tight mb-3">
              {heading}
            </h2>
            {intro && <p className="text-muted-foreground">{intro}</p>}
          </div>
          {/* Six-column grid with two-column cards: three on the first row,
              and a lone fourth/fifth pair is centred rather than left-hung. */}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6 max-w-6xl mx-auto list-none p-0">
            {items.map((item, i) => {
              const pub = publisherFor(item.href);
              const centreSecondRow = items.length === 5 && i === 3;
              return (
                <li key={item.href} className={`lg:col-span-2 ${centreSecondRow ? "lg:col-start-2" : ""}`}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-background p-6 shadow-sm transition-all duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1"
                  >
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: pub.color }} />
                    <span className="flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white shadow-md transition-transform duration-300 motion-safe:group-hover:scale-110"
                        style={{ background: pub.color }}
                      >
                        {pub.mark}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug text-foreground group-hover:underline underline-offset-4">
                          {item.label}
                        </span>
                        <span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {pub.host}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      >
                        ↗
                      </span>
                    </span>
                    <span className="mt-4 border-t pt-4 text-sm leading-relaxed text-muted-foreground">
                      <span className="font-medium text-foreground/80">Backs: </span>
                      {item.supports}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section
      id={anchorId}
      aria-labelledby={`${anchorId}-heading`}
      className="pb-12 md:pb-16"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <h2
            id={`${anchorId}-heading`}
            className="text-xl font-semibold mb-3 text-center"
          >
            {heading}
          </h2>
          {intro && (
            <p className="text-sm text-muted-foreground text-center mb-6">
              {intro}
            </p>
          )}
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            {items.map((item) => (
              <li key={item.href} className="leading-relaxed">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-4 hover:no-underline"
                >
                  {item.label}
                </a>
                {" — "}
                {item.supports}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
