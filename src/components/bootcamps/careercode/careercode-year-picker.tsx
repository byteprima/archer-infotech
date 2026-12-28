"use client";

import { useState } from "react";
import { Check } from "lucide-react";

/**
 * Hero panel on the CareerCode page: "Which year are you in?"
 *
 * The degree path is the same for everyone (five stages). Choosing a year
 * marks the stages already behind you, highlights where you start, and
 * says in one or two sentences what to take first.
 */

const STAGES = [
  { term: "Sem 1–2", title: "Foundations", body: "Programming and web or data basics for your track" },
  { term: "Sem 3–4", title: "Your track's core technology", body: "React, an API framework, Pandas or SQL, by track" },
  { term: "Sem 5–6", title: "Specialisation and aptitude", body: "Deeper track work, aptitude and communication" },
  { term: "Sem 7–8", title: "Capstone and interviews", body: "Capstone project, mock interviews, profiles" },
  { term: "Internship", title: "Internship and placement prep", body: "Portfolio, GitHub, track-specific interview practice" },
];

const YEARS = [
  {
    id: "first",
    label: "First year",
    start: 0,
    advice:
      "Start at the beginning. Book a counselling session to choose your track, then take the Sem 1–2 block alongside your classes.",
  },
  {
    id: "second",
    label: "Second year",
    start: 1,
    advice:
      "Take a Foundational Track course this semester to make your programming solid, then join your track from the Sem 3–4 block.",
  },
  {
    id: "third",
    label: "Third year",
    start: 2,
    advice:
      "Fill your gaps with a foundation course, then the Sem 5–6 block. Internship applications are supported from here.",
  },
  {
    id: "final",
    label: "Final year",
    start: 3,
    advice:
      "Take a foundation course to prepare for the coding round. If placements have already started, TechReady gives full placement support.",
  },
] as const;

export function CareerCodeYearPicker() {
  const [yearId, setYearId] = useState<(typeof YEARS)[number]["id"]>("second");
  const year = YEARS.find((y) => y.id === yearId) ?? YEARS[1];

  return (
    <div className="cc-glass relative rounded-[22px] p-5 sm:p-7">
      <h2 id="cc-path-heading" className="text-lg font-semibold text-white">
        Which year are you in?
      </h2>
      <div role="radiogroup" aria-labelledby="cc-path-heading" className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-black/20 p-1.5 sm:grid-cols-4">
        {YEARS.map((y) => {
          const active = y.id === yearId;
          return (
            <button
              key={y.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setYearId(y.id)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6C15A] ${
                active
                  ? "bg-white text-[#0E2440] shadow-[inset_0_-1px_0_rgba(14,36,64,0.15),0_6px_16px_-8px_rgba(0,0,0,0.6)]"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              {y.label}
            </button>
          );
        })}
      </div>

      <ol className="mt-6 space-y-0" aria-label="The CareerCode degree path">
        {STAGES.map((s, i) => {
          const done = i < year.start;
          const here = i === year.start;
          return (
            <li key={s.term} className="relative flex gap-4 pb-4 last:pb-0">
              {i < STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[11px] top-7 h-[calc(100%-20px)] w-0.5 rounded ${done ? "bg-white/25" : "bg-gradient-to-b from-[#F6C15A]/70 to-white/15"}`}
                />
              )}
              <span
                aria-hidden="true"
                className={`relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  here
                    ? "border-[#F6C15A] bg-[#F6C15A] shadow-[0_0_0_5px_rgba(246,193,90,0.18)]"
                    : done
                      ? "border-white/30 bg-white/10"
                      : "border-white/40 bg-transparent"
                }`}
              >
                {done && <Check className="h-3 w-3 text-white/60" />}
              </span>
              <div className={`min-w-0 transition-opacity ${done ? "opacity-45" : ""}`}>
                <p className="text-sm text-white/60">
                  {s.term}
                  {here && <span className="ml-2 font-semibold text-[#F6C15A]">You start here</span>}
                  {done && <span className="sr-only"> (already behind you)</span>}
                </p>
                <p className="font-semibold text-white">{s.title}</p>
                <p className="text-sm text-white/65">{s.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <p aria-live="polite" className="mt-6 min-h-[6.5rem] rounded-xl border sm:min-h-[5.5rem] border-white/15 bg-white/[0.07] p-4 text-[15px] leading-6 text-white/90">
        {year.advice}
      </p>
    </div>
  );
}
