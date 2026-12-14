"use client";

import { Download } from "lucide-react";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

/** A direct PDF download that also records which track's syllabus was taken. */
export function SyllabusDownloadLink({
  href,
  track,
  className,
  children,
}: {
  href: string;
  track: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      download
      className={className}
      onClick={() => captureAnalyticsEvent("final_year_internship_syllabus_downloaded", { track })}
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden />
      {children}
    </a>
  );
}
