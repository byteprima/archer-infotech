import Link from "next/link";
import { getHiringPartners } from "@/data/companies";
import { siteConfig } from "@/data/site-config";

/** "Tech Mahindra" → "TM". */
function initials(name: string): string {
  return name
    .replace(/[^A-Za-z0-9 &-]/g, "")
    .split(/[\s-]+/)
    .filter((w) => w && w !== "&")
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/**
 * Accent per company, approximating each one's own brand colour so the
 * tiles read as distinct employers. Smaller firms without a well-known
 * brand colour fall back to the site palette, cycling.
 */
const BRAND: Record<string, string> = {
  "tech-mahindra": "#E31837",
  tcs: "#1B4F9C",
  infosys: "#007CC3",
  wipro: "#5B2C83",
  cognizant: "#0033A1",
  accenture: "#A100FF",
  capgemini: "#0070AD",
  persistent: "#F26722",
  ezest: "#E4572E",
  "lt-infotech": "#0E4C92",
};
/**
 * Monochrome logo marks from Simple Icons (simpleicons.org, CC0 icon set;
 * the trademarks belong to their owners). Only companies Simple Icons
 * carries have one; the rest show their initials. Rendered as CSS masks so
 * each mark is painted in the company's colour.
 */
const LOGO: Record<string, string> = {
  tcs: "/images/companies/marks/tcs.svg",
  infosys: "/images/companies/marks/infosys.svg",
  wipro: "/images/companies/marks/wipro.svg",
  cognizant: "/images/companies/marks/cognizant.svg",
  accenture: "/images/companies/marks/accenture.svg",
  persistent: "/images/companies/marks/persistent.svg",
};

/** CSS for painting an SVG mark in the current --brand colour. */
function maskStyle(url: string, size = "contain") {
  return {
    WebkitMaskImage: `url(${url})`,
    maskImage: `url(${url})`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: size,
    maskSize: size,
  } as const;
}

const FALLBACK = ["oklch(0.33 0.08 250)", "oklch(0.55 0.17 70)", "oklch(0.58 0.12 180)"];

/**
 * Hiring-partner tiles: brand-coloured badge (logo where available, else
 * initials), faint logo watermark, hover wash, and a final "+N more" tile.
 * Shared by the homepage and the course pages so both show the same thing.
 */
export function CompanyTiles({ shown = 11 }: { shown?: number }) {
  const companies = getHiringPartners().slice(0, shown);
  const partnerCount = parseInt(siteConfig.stats.corporatePartners, 10) || 100;
  const more = Math.max(partnerCount - companies.length, 0);

  return (
    <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 list-none p-0">
      {companies.map((company, i) => {
        const color = BRAND[company.id] ?? FALLBACK[i % FALLBACK.length]!;
        const logo = LOGO[company.id];
        return (
          <li key={company.id}>
            <div
              className="group relative flex h-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border bg-background px-3 py-5 text-center shadow-sm transition-all duration-300 hover:shadow-lg motion-safe:hover:-translate-y-1"
              style={{ ["--brand" as string]: color }}
            >
              {/* Background watermark: the company's logo (or its initials
                  when no logo is available), large, tilted and faint;
                  it strengthens and straightens on hover. */}
              {logo ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -bottom-4 h-24 w-24 rotate-[-12deg] bg-[var(--brand)] opacity-[0.10] transition-all duration-500 group-hover:rotate-0 group-hover:opacity-[0.18] motion-safe:group-hover:scale-110"
                  style={maskStyle(logo)}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -bottom-5 select-none text-6xl font-black leading-none text-[var(--brand)] opacity-[0.08] rotate-[-12deg] transition-all duration-500 group-hover:rotate-0 group-hover:opacity-[0.15]"
                >
                  {initials(company.name)}
                </span>
              )}
              {/* Brand-colour bar that widens on hover. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 mx-auto h-1 w-10 rounded-b-full bg-[var(--brand)] transition-all duration-300 group-hover:w-full group-hover:rounded-none"
              />
              <span
                aria-hidden="true"
                className="relative flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md bg-[var(--brand)] transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-3"
              >
                {logo ? (
                  <span className="h-7 w-7 bg-white" style={maskStyle(logo)} />
                ) : (
                  initials(company.name)
                )}
              </span>
              <span className="text-sm font-semibold leading-tight text-foreground">
                {company.name}
              </span>
              {/* Soft brand tint washes in from the bottom on hover. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0 bg-[var(--brand)] opacity-[0.07] transition-all duration-300 group-hover:h-full"
              />
            </div>
          </li>
        );
      })}

      {/* Last cell: the rest of the partner list. */}
      <li>
        <Link
          href="/placements"
          className="group relative flex h-full flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl gradient-hero px-3 py-5 text-center text-white shadow-md transition-all duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1"
        >
          <span className="text-3xl font-bold leading-none text-secondary-bright">+{more}</span>
          <span className="text-sm font-semibold">more partners</span>
          <span className="text-xs text-white/70">
            See placements <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </span>
        </Link>
      </li>
    </ul>
  );
}
