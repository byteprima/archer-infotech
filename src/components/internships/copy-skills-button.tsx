"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

/** Copies a block of CV text, for the "What you can write on your CV" cards. */
export function CopySkillsButton({ text, label, track }: { text: string; label: string; track: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          captureAnalyticsEvent("final_year_internship_cv_copied", { track });
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-sm font-medium hover:bg-muted"
    >
      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
      {copied ? "Copied" : label}
    </button>
  );
}
