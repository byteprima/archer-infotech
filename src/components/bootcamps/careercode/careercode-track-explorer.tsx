"use client";

import { useId, useState } from "react";
import { Briefcase, IndianRupee } from "lucide-react";

/**
 * The six specialisation tracks, one at a time. Replaces six stacked
 * module lists: a tab per track, and the selected track's semester plan,
 * the jobs it leads to and (where we have a cited figure) the entry pay.
 */

export interface ExplorerTrack {
  id: string;
  name: string;
  subtitle: string;
  roles: string[];
  modules: { title: string; description: string }[];
  salary?: { band: string; role: string; source: { label: string; url: string } };
}

export function CareerCodeTrackExplorer({ tracks }: { tracks: ExplorerTrack[] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const track = tracks[active];

  function onKey(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next = (active + step + tracks.length) % tracks.length;
    setActive(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
      <div
        role="tablist"
        aria-label="Specialisation tracks"
        aria-orientation="vertical"
        className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {tracks.map((t, i) => {
          const selected = i === active;
          return (
            <button
              key={t.id}
              id={`${base}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${base}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKey}
              className={`shrink-0 rounded-xl border px-4 py-3 text-left text-[15px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] focus-visible:ring-offset-2 lg:w-full ${
                selected
                  ? "border-transparent bg-[linear-gradient(180deg,#24456F,#13304F)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-12px_rgba(14,36,64,0.7)]"
                  : "border-slate-200 bg-white text-[#1E3A5F] hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {t.name}
            </button>
          );
        })}
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${active}`}
        className="cc-panel min-w-0 rounded-[20px] p-6 md:p-8"
      >
        <h3 className="text-2xl font-bold tracking-[-0.02em] text-[#0E2440]">{track.name}</h3>
        <p className="mt-1 text-slate-600">{track.subtitle}</p>

        <ol className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label={`${track.name}: semester plan`}>
          {track.modules.map((m, i) => (
            <li
              key={m.title}
              className={`relative rounded-xl border p-4 ${
                i === track.modules.length - 1
                  ? "border-amber-200 bg-amber-50/70 sm:col-span-2 xl:col-span-1"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <p className="text-sm font-semibold text-[#B86A00]">{m.title}</p>
              <p className="mt-1.5 text-[15px] leading-6 text-slate-700">{m.description}</p>
            </li>
          ))}
        </ol>

        <div className="mt-7 grid gap-6 border-t border-slate-200 pt-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-[#0E2440]">
              <Briefcase className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              Jobs this track leads to
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {track.roles.map((r) => (
                <li key={r} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700">
                  {r}
                </li>
              ))}
            </ul>
          </div>
          {track.salary && (
            <div className="rounded-xl border border-teal-100 bg-teal-50/60 px-5 py-4 md:max-w-xs">
              <p className="flex items-center gap-1.5 text-sm text-teal-900">
                <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                Typical entry pay in Pune
              </p>
              <p className="mt-1 text-lg font-bold text-[#0E2440]">{track.salary.band}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {track.salary.role}. Source:{" "}
                <a href={track.salary.source.url} target="_blank" rel="noopener nofollow" className="underline underline-offset-2">
                  {track.salary.source.label}
                </a>
              </p>
            </div>
          )}
        </div>

        <div className="mt-7">
          <a
            href="#register"
            data-careercode-course={`track-${track.id}`}
            className="cc-btn-ink inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] focus-visible:ring-offset-2"
          >
            Register for the {track.name} track
          </a>
        </div>
      </div>
    </div>
  );
}
