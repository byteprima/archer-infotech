"use client";

import { useState } from "react";
import { ArrowRight, Check, Clock } from "lucide-react";
import { INTERNSHIP_PATHS } from "@/data/internships";
import { InternshipIcon } from "@/components/internships/internship-icon";
import { InternshipInterestDialog } from "@/components/internships/internship-interest-dialog";

/**
 * Hero card: the visitor picks the sentence that describes them and sees the
 * path that fits, then applies with that path already chosen.
 */
export function InternshipPathFinder() {
  const [active, setActive] = useState(INTERNSHIP_PATHS.length - 1);
  const path = INTERNSHIP_PATHS[active]!;

  return (
    <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-5 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-6">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">Find your path</p>
      <div role="radiogroup" aria-label="Which describes you?" className="grid gap-2 sm:grid-cols-2">
        {INTERNSHIP_PATHS.map((p, i) => {
          const selected = i === active;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setActive(i)}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                selected
                  ? "border-secondary bg-secondary/15 text-white"
                  : "border-white/10 bg-white/[0.03] text-white/75 hover:border-white/30 hover:text-white"
              }`}
            >
              <InternshipIcon name={p.icon} className={`h-4 w-4 shrink-0 ${selected ? "text-secondary" : "text-white/50"}`} />
              <span className="leading-snug">{p.situation}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-2xl bg-white p-5 text-slate-900" aria-live="polite">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold">{path.name}</h2>
          {path.recommended && (
            <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary">
              Most chosen
            </span>
          )}
        </div>
        <p className="mb-3 flex items-center gap-1.5 text-sm text-slate-500">
          <Clock className="h-3.5 w-3.5" aria-hidden /> {path.duration} · {path.bestFor}
        </p>
        <p className="mb-3 text-sm font-medium">{path.outcome}</p>
        <ul className="mb-4 space-y-1.5">
          {path.includes.map((item) => (
            <li key={item} className="flex gap-2 text-sm text-slate-600">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <InternshipInterestDialog
          key={path.id}
          defaultPath={path.dialogPath}
          triggerClassName="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          analyticsEvent="internship_apply_clicked"
          analyticsProperties={{ path: path.id, location: "hero_path_finder" }}
        >
          Apply for this path <ArrowRight className="h-4 w-4" aria-hidden />
        </InternshipInterestDialog>
      </div>
    </div>
  );
}
