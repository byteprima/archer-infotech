import { getHiringPartners } from "@/data/companies";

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

export function CompaniesSection() {
  const companies = getHiringPartners();

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
            Hiring partners
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
            Our Students Work At <span className="text-primary">Top Companies</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Our alumni are working at leading IT companies across India and abroad.
            Join us to be part of this success story.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {companies.slice(0, 12).map((company) => (
            <div
              key={company.id}
              className="flex items-center gap-3 rounded-xl border bg-background px-4 py-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary"
              >
                {initials(company.name)}
              </span>
              <span className="text-sm font-semibold leading-tight text-foreground">
                {company.name}
              </span>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            And many more companies...{" "}
            <a href="/placements" className="font-semibold text-primary hover:underline">100+ Corporate Partners</a>
          </p>
        </div>
      </div>
    </section>
  );
}
