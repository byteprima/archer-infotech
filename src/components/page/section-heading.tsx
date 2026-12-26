import type { ReactNode } from "react";

interface SectionHeadingProps {
  /** id for the h2, so the section can use aria-labelledby. */
  id?: string;
  /** Small uppercase label above the heading. */
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  center?: boolean;
  /** For dark (gradient-hero) sections. */
  onDark?: boolean;
}

/**
 * The one section heading used across marketing pages: eyebrow, h2, optional
 * intro. Keeps sizes, spacing and colours identical page to page.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  center = false,
  onDark = false,
}: SectionHeadingProps) {
  return (
    <div className={center ? "text-center max-w-3xl mx-auto mb-12" : "max-w-3xl mb-10"}>
      <p
        className={`text-xs md:text-sm font-semibold uppercase tracking-[0.18em] mb-3 ${onDark ? "text-secondary-bright" : "text-secondary"}`}
      >
        {eyebrow}
      </p>
      <h2 id={id} className="text-3xl md:text-4xl font-bold tracking-tight mb-4 text-balance">
        {title}
      </h2>
      {intro ? (
        <p
          className={`text-base md:text-lg leading-relaxed ${onDark ? "text-white/80" : "text-muted-foreground"}`}
        >
          {intro}
        </p>
      ) : null}
    </div>
  );
}
