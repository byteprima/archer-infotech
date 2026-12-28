/**
 * Current interns shown on /internships ("Meet the current batch").
 *
 * Every entry is a real student who has agreed in writing to be shown: name,
 * photo, college, social links and their own words about the course. Nothing
 * here may be written on a student's behalf — a review we wrote ourselves is
 * a fake review, whatever the intent.
 *
 * Entries marked `sample: true` are layout placeholders. They render only in
 * local development (with a visible "Sample profile" badge) and are filtered
 * out of production builds, so a forgotten placeholder can never go live.
 *
 * Adding a real intern:
 *   1. Put a square photo (at least 400×400, under 200 KB) in
 *      public/images/interns/<id>.webp and set `photo` to that path.
 *   2. Paste their feedback exactly as they wrote it; trim only for length,
 *      never reword.
 *   3. Record when consent was given in `consentOn` (YYYY-MM-DD).
 *   4. Leave `sample` out (or false).
 */

export type InternTrack = "java" | "python" | "mern" | "data" | "testing";

export const INTERN_TRACK_LABELS: Record<InternTrack, string> = {
  java: "AI-Assisted Java Full Stack with GenAI",
  python: "AI-Assisted Python Full Stack with GenAI",
  mern: "MERN Full Stack",
  data: "Data Analytics",
  testing: "Software Testing",
};

export interface CohortIntern {
  id: string;
  name: string;
  /** Path under /public, e.g. /images/interns/priya-k.webp. Initials are shown without it. */
  photo?: string;
  college: string;
  /** e.g. "B.E. Computer, final year". */
  degree: string;
  track: InternTrack;
  /** e.g. "6-month final-year internship". */
  programme: string;
  /** First month of the internship, YYYY-MM. */
  started: string;
  /** How many months the programme runs, for the progress bar. */
  totalMonths: number;
  project: { title: string; summary: string; stack: string[] };
  feedback: { quote: string; rating: 1 | 2 | 3 | 4 | 5 };
  links: { linkedin?: string; github?: string; instagram?: string; portfolio?: string };
  /** Date written consent to publish was received, YYYY-MM-DD. Required for real entries. */
  consentOn?: string;
  /** Layout placeholder: shown in development only. */
  sample?: boolean;
}

const COHORT: CohortIntern[] = [
  {
    id: "sample-java-1",
    name: "Sample Intern A",
    college: "Engineering college, Pune",
    degree: "B.E. Computer, final year",
    track: "java",
    programme: "6-month final-year internship",
    started: "2026-08",
    totalMonths: 6,
    project: {
      title: "Placement-cell portal",
      summary: "Students apply to campus drives; the placement officer shortlists and schedules interviews. Spring AI drafts the job summaries.",
      stack: ["Spring Boot", "React", "MySQL", "Spring AI"],
    },
    feedback: {
      quote: "Their own words go here — what the course changed for them, in two or three sentences.",
      rating: 5,
    },
    links: { linkedin: "#", github: "#" },
    sample: true,
  },
  {
    id: "sample-python-1",
    name: "Sample Intern B",
    college: "Engineering college, Pune",
    degree: "B.Tech IT, final year",
    track: "python",
    programme: "6-month final-year internship",
    started: "2026-08",
    totalMonths: 6,
    project: {
      title: "College helpdesk with a RAG chatbot",
      summary: "Answers questions from the college handbook and raises a ticket when it cannot. Django backend, React frontend.",
      stack: ["Django", "FastAPI", "React", "PostgreSQL", "LangChain"],
    },
    feedback: {
      quote: "Their own words go here — a project moment, a mentor, or how interviews went.",
      rating: 5,
    },
    links: { linkedin: "#", github: "#", instagram: "#" },
    sample: true,
  },
  {
    id: "sample-java-2",
    name: "Sample Intern C",
    college: "MCA college, Pune",
    degree: "MCA, second year",
    track: "java",
    programme: "6-month final-year internship",
    started: "2026-10",
    totalMonths: 6,
    project: {
      title: "Clinic appointment system",
      summary: "Patients book slots, doctors manage the day's queue, and reminders go out by email. Secured with Spring Security and JWT.",
      stack: ["Spring Boot", "Spring Security", "React", "PostgreSQL"],
    },
    feedback: {
      quote: "Their own words go here.",
      rating: 5,
    },
    links: { linkedin: "#", portfolio: "#" },
    sample: true,
  },
  {
    id: "sample-python-2",
    name: "Sample Intern D",
    college: "BCA college, Sangli",
    degree: "BCA, final year",
    track: "python",
    programme: "6-month final-year internship",
    started: "2026-10",
    totalMonths: 6,
    project: {
      title: "Expense tracker for student hostels",
      summary: "Shared expenses, monthly reports and an AI summary of where the money went.",
      stack: ["Flask", "React", "MySQL", "OpenAI API"],
    },
    feedback: {
      quote: "Their own words go here.",
      rating: 4,
    },
    links: { linkedin: "#", github: "#" },
    sample: true,
  },
  {
    id: "sample-data-1",
    name: "Sample Intern E",
    college: "Science college, Pune",
    degree: "B.Sc. Computer Science, final year",
    track: "data",
    programme: "3-month skill + project internship",
    started: "2026-11",
    totalMonths: 3,
    project: {
      title: "Admissions dashboard",
      summary: "Cleans three years of enquiry data and shows which courses and cities convert best.",
      stack: ["Excel", "SQL", "Power BI", "Python"],
    },
    feedback: { quote: "Their own words go here.", rating: 5 },
    links: { linkedin: "#" },
    sample: true,
  },
  {
    id: "sample-testing-1",
    name: "Sample Intern F",
    college: "Polytechnic, Pune",
    degree: "Diploma Computer, final year",
    track: "testing",
    programme: "3-month skill + project internship",
    started: "2026-11",
    totalMonths: 3,
    project: {
      title: "Test suite for an e-commerce demo",
      summary: "Manual test cases, then Selenium and Postman automation for checkout and login.",
      stack: ["Selenium", "Java", "TestNG", "Postman"],
    },
    feedback: { quote: "Their own words go here.", rating: 5 },
    links: { linkedin: "#", github: "#" },
    sample: true,
  },
];

/** Interns to render. Samples appear only in development. */
export function visibleInterns(): CohortIntern[] {
  const showSamples = process.env.NODE_ENV !== "production";
  return COHORT.filter((intern) => (intern.sample ? showSamples : Boolean(intern.consentOn)));
}

/** Months completed so far (1-based, capped at the programme length). */
export function internMonth(intern: CohortIntern, today = new Date()): number {
  const [y, m] = intern.started.split("-").map(Number);
  const elapsed = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m) + 1;
  return Math.min(Math.max(elapsed, 1), intern.totalMonths);
}
