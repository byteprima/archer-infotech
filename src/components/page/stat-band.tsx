import type { ComponentType, ReactNode } from "react";

export interface Stat {
  value: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** Icon chip classes, e.g. "bg-primary/10 text-primary". */
  tone: string;
  /** Top colour bar class, e.g. "bg-primary". */
  bar: string;
  /** Marks the label with an asterisk that points to `footnote`. */
  starred?: boolean;
}

/** "10000+" → "10,000+". Leaves "90%", "17+", "6 of 6" as they are. */
export function formatStat(value: string): string {
  return value.replace(/^\d{4,}/, (n) => Number(n).toLocaleString("en-IN"));
}

/**
 * Card of headline numbers that overlaps the bottom of a PageHero
 * (pair with `overlapBelow`). Four across on desktop, 2×2 below.
 */
export function StatBand({
  label,
  stats,
  footnote,
}: {
  /** aria-label for the section. */
  label: string;
  stats: Stat[];
  /** Shown in the same card, under the numbers. */
  footnote?: ReactNode;
}) {
  return (
    <section aria-label={label} className="relative z-10 -mt-14 md:-mt-16">
      <div className="container mx-auto px-4">
        <div className="overflow-hidden rounded-2xl border bg-background shadow-xl">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className={`group relative flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:gap-4 md:p-6 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${stat.bar}`} />
                <span
                  aria-hidden="true"
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.tone} transition-transform group-hover:scale-105`}
                >
                  <stat.icon className="h-6 w-6" />
                </span>
                <div className="flex min-w-0 flex-col">
                  <dt className="order-2 mt-1.5 text-sm font-medium text-muted-foreground">
                    {stat.label}
                    {stat.starred ? <span className="text-secondary">*</span> : null}
                  </dt>
                  <dd className="order-1 text-3xl md:text-4xl font-bold leading-none tracking-tight text-foreground">
                    {formatStat(stat.value)}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
          {footnote ? (
            <p className="border-t bg-muted/40 px-5 py-3 text-xs text-muted-foreground md:px-6">
              {footnote}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
