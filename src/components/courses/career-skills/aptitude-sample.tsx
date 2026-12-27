"use client";

/**
 * The aptitude sample lesson: the weighted pass-rate question.
 *
 * Checked only after submission. Before hydration (or with JavaScript off)
 * the question renders with a disabled Check button and a native worked-
 * solution disclosure, so the content is in the initial HTML and readable
 * without scripts. Answers are never sent anywhere; the only analytics event
 * says whether the visitor finished the sample, keyed by course ID.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

interface Props {
  question: string;
  options: readonly { id: string; label: string }[];
  correct: string;
  solution: readonly string[];
  trap: string;
  extension: { question: string; answer: string };
}

export function AptitudeSample({ question, options, correct, solution, trap, extension }: Props) {
  // false on the server and in the first client render, true once hydrated.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [choice, setChoice] = useState<string | null>(null);
  const [checked, setChecked] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const firstOptionRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (checked) feedbackRef.current?.focus();
  }, [checked]);

  const isCorrect = checked === correct;
  const label = (id: string | null) => options.find((o) => o.id === id)?.label ?? "";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!choice) {
      setMissing(true);
      firstOptionRef.current?.focus();
      return;
    }
    setMissing(false);
    setChecked(choice);
    captureAnalyticsEvent("course_sample_completed", {
      course_id: "aptitude-reasoning",
      result: choice === correct ? "correct" : "incorrect",
    });
  }

  function retry() {
    setChoice(null);
    setChecked(null);
    setMissing(false);
    requestAnimationFrame(() => firstOptionRef.current?.focus());
  }

  return (
    <div className="space-y-5">
      <form onSubmit={onSubmit} noValidate>
        <fieldset aria-describedby={missing ? "apt-missing" : undefined}>
          <legend className="mb-4 text-lg font-semibold leading-snug">{question}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {options.map((o, i) => {
              const selected = choice === o.id;
              const state = checked
                ? o.id === correct
                  ? "border-accent bg-accent/10"
                  : o.id === checked
                    ? "border-red-500 bg-red-50 dark:bg-red-950/30"
                    : "border-border opacity-70"
                : selected
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40";
              return (
                <label
                  key={o.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-base font-semibold tabular-nums transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50 ${state}`}
                >
                  <input
                    ref={i === 0 ? firstOptionRef : undefined}
                    type="radio"
                    name="apt-sample"
                    value={o.id}
                    checked={selected}
                    disabled={Boolean(checked)}
                    onChange={() => setChoice(o.id)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-muted-foreground">{String.fromCharCode(65 + i)}.</span> {o.label}
                </label>
              );
            })}
          </div>
        </fieldset>
        {missing && (
          <p id="apt-missing" className="mt-3 text-sm text-red-600" role="alert">
            Choose an answer first, then check it.
          </p>
        )}
        {!checked && (
          <button
            type="submit"
            disabled={!hydrated}
            className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground shadow-md hover:bg-primary/90 disabled:opacity-50"
          >
            Check my answer
          </button>
        )}
      </form>

      {checked && (
        <div
          ref={feedbackRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className={`rounded-2xl border-2 p-5 outline-none ${isCorrect ? "border-accent/50 bg-accent/5" : "border-red-300 bg-red-50/60 dark:bg-red-950/20"}`}
        >
          <p className="flex items-center gap-2 text-lg font-bold">
            {isCorrect ? (
              <CheckCircle2 className="h-5 w-5 text-accent" aria-hidden="true" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600" aria-hidden="true" />
            )}
            {isCorrect
              ? "Correct: 72%."
              : `Not quite. You chose ${label(checked)}; the answer is 72%.`}
          </p>
          {checked === "c" && (
            <p className="mt-2 text-sm font-medium">
              72.5% is the most common wrong answer. It comes from averaging the two class percentages.
            </p>
          )}
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
            {solution.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted-foreground">{trap}</p>

          <details className="group mt-4 rounded-xl border bg-background p-4">
            <summary className="cursor-pointer font-semibold">Try the extension</summary>
            <p className="mt-2 text-sm">{extension.question}</p>
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium text-primary">Show the answer</summary>
              <p className="mt-1 text-sm">{extension.answer}</p>
            </details>
          </details>

          <button
            type="button"
            onClick={retry}
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold hover:bg-muted"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Without JavaScript the Check button stays disabled; the worked
          solution is still one click away. Removed once the page is
          interactive so it cannot spoil the question. */}
      {!hydrated && (
        <details className="rounded-xl border bg-background p-4">
          <summary className="cursor-pointer font-semibold">See the worked solution</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {solution.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-2 text-sm text-muted-foreground">{trap}</p>
          <p className="mt-2 text-sm">
            <strong>Extension:</strong> {extension.question} {extension.answer}
          </p>
        </details>
      )}
    </div>
  );
}
