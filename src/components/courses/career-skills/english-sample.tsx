"use client";

/**
 * The English sample lesson: a client update about a delayed demo.
 *
 * The draft stays in this browser tab. The textarea has no `name`, sits in
 * no <form> that submits, is never saved, sent, logged or included in
 * analytics, and nothing is recorded. The "hints" are simple local checks
 * for the three things the brief asks for. They are not a score, and the
 * page says so.
 */

import { useId, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

interface Props {
  situation: string;
  task: string;
  checklist: readonly { id: string; label: string }[];
  modelResponse: readonly string[];
  speakingExtension: string;
}

interface Hint {
  ok: boolean;
  text: string;
}

function analyse(draft: string): { hints: Hint[]; warning: string | null } {
  const t = draft.toLowerCase();
  const issue = /(log ?in|log-in|sign ?in|sign-in|signing in|logging in)/.test(t);
  const impact = /(demo|wednesday)/.test(t) && /(may|might|could|risk|affect|delay|uncertain|not sure|confirm)/.test(t);
  const tuesday = /tuesday/.test(t) && /(4\s*(pm|p\.m\.|o'?clock)|16[:.]?00|four)/.test(t);
  const promisesFix = /(will (be )?(fix|fixed|resolve|resolved|solve|solved)|fixed by|resolved by|guarantee)/.test(t);
  return {
    hints: [
      { ok: issue, text: issue ? "You name the login / sign-in problem." : "Say what the problem is: some users cannot log in or sign in." },
      {
        ok: impact,
        text: impact
          ? "You say Wednesday's demo may be affected."
          : "Explain that Wednesday's demo may be affected, without saying it is cancelled or definitely safe.",
      },
      {
        ok: tuesday,
        text: tuesday ? "You give the next update time: Tuesday, 4 pm." : "Give a precise next step: an update by 4 pm on Tuesday.",
      },
    ],
    warning: promisesFix
      ? "Careful: your draft seems to promise a fix. The team only knows when the next update will come (Tuesday, 4 pm), not when the problem will be solved."
      : null,
  };
}

export function EnglishSample({ situation, task, checklist, modelResponse, speakingExtension }: Props) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<ReturnType<typeof analyse> | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [empty, setEmpty] = useState(false);
  const reported = useRef(false);

  function check() {
    if (draft.trim().length < 10) {
      setEmpty(true);
      setResult(null);
      textRef.current?.focus();
      return;
    }
    setEmpty(false);
    setResult(analyse(draft));
    if (!reported.current) {
      reported.current = true;
      captureAnalyticsEvent("course_sample_completed", { course_id: "english-communication" });
    }
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  function reset() {
    setDraft("");
    setTicks({});
    setResult(null);
    setEmpty(false);
    requestAnimationFrame(() => textRef.current?.focus());
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border bg-muted/40 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Situation</p>
        <p className="mt-1">{situation}</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your task</p>
        <p className="mt-1 font-medium">{task}</p>
      </div>

      <div className="space-y-2">
        <label htmlFor={`${id}-draft`} className="block font-semibold">
          Draft your message
        </label>
        <p id={`${id}-privacy`} className="text-xs text-muted-foreground">
          Your draft stays in this browser tab. It is not saved, sent or recorded.
        </p>
        <textarea
          ref={textRef}
          id={`${id}-draft`}
          rows={6}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-describedby={`${id}-privacy${empty ? ` ${id}-empty` : ""}`}
          aria-invalid={empty}
          placeholder="Hello Priya, …"
          className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          autoComplete="off"
          spellCheck
        />
        {empty && (
          <p id={`${id}-empty`} className="text-sm text-red-600" role="alert">
            Write a few sentences first, then check them.
          </p>
        )}
      </div>

      <fieldset className="rounded-2xl border p-5">
        <legend className="px-1 font-semibold">Self-check: does your message…</legend>
        <ul className="mt-2 space-y-2 list-none p-0">
          {checklist.map((c) => (
            <li key={c.id}>
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(ticks[c.id])}
                  onChange={(e) => setTicks((t) => ({ ...t, [c.id]: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                />
                {c.label}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={check}
          className="inline-flex h-11 items-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground shadow-md hover:bg-primary/90"
        >
          Check my draft
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-xl border px-5 font-semibold hover:bg-muted"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>

      {result && (
        <div ref={resultRef} tabIndex={-1} role="status" aria-live="polite" className="rounded-2xl border-2 border-primary/20 bg-primary/[0.03] p-5 outline-none">
          <p className="font-bold">Quick hints on your draft</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Simple checks for the three things the task asks for. This is not a score or a level. In class a trainer gives the feedback.
          </p>
          <ul className="mt-3 space-y-2 list-none p-0 text-sm">
            {result.hints.map((h) => (
              <li key={h.text} className="flex items-start gap-2">
                {h.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
                <span>
                  <span className="sr-only">{h.ok ? "Done: " : "To add: "}</span>
                  {h.text}
                </span>
              </li>
            ))}
          </ul>
          {result.warning && (
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {result.warning}
            </p>
          )}
        </div>
      )}

      <details className="rounded-2xl border bg-background p-5">
        <summary className="cursor-pointer font-semibold">Show model response</summary>
        <blockquote className="mt-3 space-y-3 border-l-4 border-primary/40 pl-4 text-sm leading-relaxed">
          {modelResponse.map((p) => (
            <p key={p} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </blockquote>
        <p className="mt-4 text-sm">
          <strong>Why it works:</strong> it names the problem, says the demo <em>may</em> be affected, and promises the next
          update by a fixed time. It does not promise that the problem will be fixed by then.
        </p>
        <p className="mt-3 rounded-lg bg-muted p-3 text-sm">
          <strong>Speaking extension:</strong> {speakingExtension}
        </p>
      </details>
    </div>
  );
}
