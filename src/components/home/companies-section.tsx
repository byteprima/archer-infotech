import Link from "next/link";
import { CompanyTiles } from "@/components/common/company-tiles";
import { siteConfig } from "@/data/site-config";

export function CompaniesSection() {

  return (
    <section className="py-16 md:py-24 bg-muted/40 border-y">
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

        <CompanyTiles />

        <p className="text-center text-muted-foreground mt-10">
          And many more companies…{" "}
          <Link href="/placements" className="font-semibold text-primary hover:underline">
            {siteConfig.stats.corporatePartners} Corporate Partners
          </Link>
        </p>
      </div>
    </section>
  );
}
