import {
  Users,
  Briefcase,
  FolderOpen,
  Clock,
  BookOpen,
  Infinity,
} from "lucide-react";
import { siteConfig } from "@/data/site-config";

const iconMap: Record<string, React.ElementType> = {
  Users,
  Briefcase,
  FolderOpen,
  Clock,
  BookOpen,
  Infinity,
};

/** Colour per card, cycling: navy, amber, teal. */
const TONES = [
  { chip: "bg-primary/10 text-primary", bar: "bg-primary" },
  { chip: "bg-secondary/10 text-secondary", bar: "bg-secondary" },
  { chip: "bg-accent/15 text-accent", bar: "bg-accent" },
];

export function USPSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary mb-3">
            Why students pick us
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
            Why Choose <span className="text-primary">Archer Infotech?</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            We are committed to providing the best IT training with a focus on
            practical learning and career success.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {siteConfig.usps.map((usp, i) => {
            const Icon = iconMap[usp.icon] || Users;
            const tone = TONES[i % TONES.length];
            return (
              <div
                key={usp.title}
                className="group relative overflow-hidden bg-card border rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/20"
              >
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${tone.bar}`} />
                <div className="flex items-start gap-4">
                  <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${tone.chip}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{usp.title}</h3>
                    <p className="text-muted-foreground text-sm">{usp.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
