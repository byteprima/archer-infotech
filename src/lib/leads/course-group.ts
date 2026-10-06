/**
 * Course groups — the buckets the counselling team arranges leads by.
 *
 * Mirrors the team's own spreadsheet ("Leads Merged by Course"): one sheet
 * per group, in this order, with "Other" and "Not Specified" last. The order
 * is the order of the tabs in the admin leads view, so it is kept as a list
 * rather than derived from counts — a tab that moves every time a lead
 * arrives is a tab nobody can find by position.
 */
export const COURSE_GROUPS = [
  "Java Full Stack",
  "Python Full Stack",
  "Data Analytics",
  "Cloud & DevOps",
  "MERN / Web Development",
  "Software Testing & QA",
  "Data Science, ML & Data Engineering",
  "Generative AI & AI Tools",
  ".NET Full Stack",
  "Salesforce",
  "Internship / Apprenticeship",
  "C / C++ / DSA",
  "Mobile App Development",
  "Databases",
  "Other",
  "Not Specified",
] as const;

export type CourseGroup = (typeof COURSE_GROUPS)[number];

export const OTHER_COURSE_GROUP: CourseGroup = "Other";
export const UNSPECIFIED_COURSE_GROUP: CourseGroup = "Not Specified";

/** Shown under the tab name, so "Other" is not a mystery bucket. */
export const COURSE_GROUP_HINTS: Partial<Record<CourseGroup, string>> = {
  Other: "UI/UX, trainer enquiries, placement, guidance, etc.",
};

export function isCourseGroup(value: string | null | undefined): value is CourseGroup {
  return !!value && (COURSE_GROUPS as readonly string[]).includes(value);
}

/**
 * Keyword rules, one list per group. Matched case-insensitively against the
 * free-text course interest.
 *
 * An enquiry often names several courses ("AWS Cloud Computing, Python"), so
 * the group is decided by whichever course is mentioned FIRST — that is the
 * one the person led with, and it is how the team's spreadsheet files them.
 * When two rules match at the same position the longer match wins, so
 * "Python Full Stack" is not read as plain "Python", and "Java Selenium
 * Testing" is filed under testing rather than Java.
 */
const RULES: ReadonlyArray<[CourseGroup, RegExp[]]> = [
  [
    "Internship / Apprenticeship",
    [/\binternship\b/, /\bapprentice(ship)?\b/],
  ],
  [
    "Software Testing & QA",
    [
      /\b(software |automation |manual |api |agentic ai |ai-assisted software )?testing\b/,
      /\bjava selenium testing\b/,
      /\bselenium\b/,
      /\bplaywright\b/,
      /\bqa\b/,
      /\bquality engineering\b/,
    ],
  ],
  [
    "Salesforce",
    [/\bsalesforce\b/],
  ],
  [
    ".NET Full Stack",
    [/\.net\b/, /\bc#/, /\basp\.net\b/],
  ],
  [
    "MERN / Web Development",
    [
      /\bme[ar]n\b/,
      /\bme[ar]n stack\b/,
      /\breact(\.js)?\b/,
      /\bnext\.js\b/,
      /\bnode(\.js)?\b/,
      /\bangular\b/,
      /\bjavascript\b/,
      /\btypescript\b/,
      /\bweb development\b/,
      /\bfront ?end\b/,
      // Full stack with no language named. "Full stack java" never gets here:
      // the Java-with-frontend rule in classifyCourseGroup catches it first.
      /\bfull ?stack\b/,
      /\bui\/ux \+ frontend\b/,
      /\bai for ui\/ux \+ frontend\b/,
    ],
  ],
  [
    "Java Full Stack",
    [
      /\bjava\b/,
      /\bcore java\b/,
      /\bjava full stack\b/,
      /\bspring( boot)?\b/,
      /\bmicroservices\b/,
    ],
  ],
  [
    "Python Full Stack",
    [
      /\bpython\b/,
      /\bpython full stack\b/,
      /\bdjango\b/,
      /\bcore python\b/,
    ],
  ],
  [
    "Data Analytics",
    [
      /\bdata analytics?\b/,
      /\bdata analyst\b/,
      /\bpower ?bi\b/,
      /\btableau\b/,
      /\badvanced excel\b/,
      /\bexcel\b/,
      // Plain "SQL" is an analyst asking for querying, not a DBA course;
      // the named engines (MySQL, PostgreSQL...) are filed under Databases.
      /(^|[^a-z])sql\b/,
    ],
  ],
  [
    "Data Science, ML & Data Engineering",
    [
      /\bdata science\b/,
      /\bai & data science\b/,
      /\bai-ds\b/,
      /\bmachine learning\b/,
      /\bml\b/,
      /\bdata engineering\b/,
      /\bdeep learning\b/,
    ],
  ],
  [
    "Generative AI & AI Tools",
    [
      /\bgenerative ai\b/,
      /\bgen ?ai\b/,
      /\bagentic ai\b/,
      /\bprompt engineering\b/,
      /\bchatgpt\b/,
      /\bllms?\b/,
      /\bai tools\b/,
      /\bvertex ai\b/,
      /\bvibe coding\b/,
      /\bai\b/,
    ],
  ],
  [
    "Cloud & DevOps",
    [
      /\bcloud\b/,
      /\baws\b/,
      /\bazure\b/,
      /\bgcp\b/,
      /\bgoogle cloud\b/,
      /\bdevops\b/,
      /\bdocker\b/,
      /\bkubernetes\b/,
      /\bterraform\b/,
      /\blinux\b/,
    ],
  ],
  [
    "C / C++ / DSA",
    [/(^|[^a-z#+])c(\+\+)?(?=$|[^a-z#+])/, /\bdsa\b/, /\bdata structures\b/],
  ],
  [
    "Mobile App Development",
    [
      /\bandroid\b/,
      /\bios\b/,
      /\bflutter\b/,
      /\breact native\b/,
      /\bmobile app\b/,
      /\bkotlin\b/,
      /\bswift\b/,
    ],
  ],
  [
    "Databases",
    [/\b(my|postgre|ms ?)sql\b/, /\bpostgresql\b/, /\bmongodb\b/, /\boracle\b/],
  ],
  [
    "Other",
    [
      /\bui\/ux\b/,
      /\btrainer\b/,
      /\bplacement\b/,
      /\bguidance\b/,
      /\bbootcamp\b/,
      /\bhr\b/,
      /\bspeciali[sz]ation\b/,
    ],
  ],
];

/**
 * Rules that win wherever they appear, ahead of the first-mention rule.
 *
 * "Data Science Internship" is an internship enquiry that happens to name a
 * topic, and "Java + Playwright" is a tester naming their language — in both
 * cases the deciding word is not the first one.
 */
const OVERRIDES: ReadonlyArray<[CourseGroup, RegExp]> = [
  ["Internship / Apprenticeship", /\b(internship|apprentice(ship)?)\b/],
  ["Software Testing & QA", /\b(testing|selenium|playwright|qa)\b/],
  // Vertex AI is Google Cloud's AI platform: the person wants the AI, not GCP.
  ["Generative AI & AI Tools", /\bvertex ai\b/],
];

/**
 * Java alongside a frontend ("React + Spring Boot", "Full stack java") is
 * the Java Full Stack course, which already includes the frontend.
 */
const JAVA_STACK = /\b(java|spring( boot)?)\b/;
const FRONTEND_OR_FULL_STACK = /\b(react(\.js)?|angular|front ?end|full ?stack)\b/;

const UNSPECIFIED_PATTERN = /^(not specified|n\/a|na|none|-|—)?$/i;

/**
 * File a free-text course interest under one of COURSE_GROUPS.
 *
 * Returns "Not Specified" for an empty interest and "Other" for one that
 * names no course the rules know — never null, so every lead lands on a tab.
 */
export function classifyCourseGroup(courseInterest: string | null | undefined): CourseGroup {
  const text = (courseInterest ?? "").trim().toLowerCase();
  if (UNSPECIFIED_PATTERN.test(text)) return UNSPECIFIED_COURSE_GROUP;

  // The website form joins every ticked course with ", ", so a long list is
  // a menu, not a sentence. The overrides read only its first entry: someone
  // who ticked Android, Java and Software Testing is filed by Android.
  const firstEntry = text.split(",")[0];
  for (const [group, pattern] of OVERRIDES) {
    if (pattern.test(firstEntry)) return group;
  }
  if (JAVA_STACK.test(firstEntry) && FRONTEND_OR_FULL_STACK.test(firstEntry)) {
    return "Java Full Stack";
  }

  let best: { group: CourseGroup; index: number; length: number } | null = null;
  for (const [group, patterns] of RULES) {
    for (const pattern of patterns) {
      const match = pattern.exec(text);
      if (!match) continue;
      // The C rule consumes the character before "c"; point at "c" itself.
      const lead = match[1] ?? "";
      const index = match.index + lead.length;
      const length = match[0].length - lead.length;
      if (
        !best ||
        index < best.index ||
        (index === best.index && length > best.length)
      ) {
        best = { group, index, length };
      }
    }
  }
  return best?.group ?? OTHER_COURSE_GROUP;
}

/**
 * The group a lead is shown under: the counsellor's explicit choice when one
 * was made, otherwise the classifier's reading of the course interest.
 */
export function effectiveCourseGroup(lead: {
  courseGroup: string | null;
  courseInterest: string | null;
}): CourseGroup {
  return isCourseGroup(lead.courseGroup)
    ? lead.courseGroup
    : classifyCourseGroup(lead.courseInterest);
}
