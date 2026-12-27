/**
 * Colour per course category, shared by /courses, the category pages and
 * the course pages so a track keeps the same colour everywhere.
 *
 * Five families, not one hue per category (twelve hues reads as confetti):
 * learn a language, build applications, run infrastructure, work with data,
 * get job-ready. Same grouping and hues the /courses card eyebrows already
 * used (components/courses/courses-filter.tsx), now in one place.
 *
 * `color` is a hex string so it can be set as a CSS variable
 * (style={{ "--cat": color }}) and used through arbitrary Tailwind values
 * such as bg-[var(--cat)] or text-[var(--cat)].
 */
export interface CategoryTheme {
  family: string;
  color: string;
}

const LANGUAGE: CategoryTheme = { family: "Languages", color: "#3F5C86" };
const BUILD: CategoryTheme = { family: "Build apps", color: "#4A4E9E" };
const INFRA: CategoryTheme = { family: "Cloud & data infra", color: "#12776E" };
const DATA: CategoryTheme = { family: "Data & AI", color: "#7A4AA0" };
const JOB: CategoryTheme = { family: "Job-ready tracks", color: "#9A6212" };

const BY_CATEGORY: Record<string, CategoryTheme> = {
  programming: LANGUAGE,
  "full-stack-development": BUILD,
  "modern-web": BUILD,
  "mobile-app-development": BUILD,
  "cloud-devops": INFRA,
  "cloud-certifications": INFRA,
  "database-technologies": INFRA,
  "data-ai": DATA,
  "generative-ai": DATA,
  "testing-qa": JOB,
  salesforce: JOB,
  bootcamps: JOB,
  "career-employability-skills": JOB,
};

export function categoryTheme(slug: string): CategoryTheme {
  return BY_CATEGORY[slug] ?? LANGUAGE;
}

/** Inline style that exposes the category colour as --cat. */
export function catVar(slug: string): React.CSSProperties {
  return { ["--cat" as string]: categoryTheme(slug).color } as React.CSSProperties;
}
