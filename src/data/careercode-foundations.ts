/**
 * CareerCode — Foundational Track.
 *
 * Six foundation courses that sit inside CareerCode for engineering students
 * in second, third or final year. Each course has a syllabus PDF; a course
 * with `published: true` also gets its own detail page at
 * /bootcamps/careercode/<slug>.
 *
 * Sources: the course design documents supplied by the owner on 2026-12-29
 * (TechReady_*.md and Data_Vault_*.md). The syllabus text itself is generated
 * from the vault Markdown into careercode-foundations-syllabi.ts, never typed
 * here.
 *
 * Fee and mode, approved by the owner on 2026-12-29: every foundation
 * course is ₹7,500 and runs in hybrid mode only (no classroom-only or
 * online-only option). Both live in FOUNDATION_FEE / FOUNDATION_MODE so the
 * cards, pages, FAQs and JSON-LD always agree.
 */

import { foundationSyllabi, type FoundationSyllabus } from "@/data/careercode-foundations-syllabi";
import { programmingFoundationsDetail } from "@/data/careercode-foundation-details/programming-foundations";
import { pythonCsDetail } from "@/data/careercode-foundation-details/python-programming-foundations-cs";
import { pythonAiDsDetail } from "@/data/careercode-foundation-details/python-for-ai-data-science";
import { pythonAiMlDetail } from "@/data/careercode-foundation-details/python-for-ai-machine-learning";
import { javaFoundationsDetail } from "@/data/careercode-foundation-details/java-programming-foundations";
import { dataVaultDetail } from "@/data/careercode-foundation-details/data-vault";

/** Course fee for every foundation course (owner-approved 2026-12-29). */
export const FOUNDATION_FEE = "₹7,500";
/** Numeric fee for structured data. */
export const FOUNDATION_FEE_INR = "7500";
/** The only mode the foundation courses run in. */
export const FOUNDATION_MODE = "Hybrid";
export const FOUNDATION_MODE_DETAIL = "Hybrid: classroom sessions in Kothrud, Pune together with live online sessions";

export interface FoundationProject {
  title: string;
  concepts: string;
}

export interface FoundationFaq {
  question: string;
  answer: string;
}

export interface FoundationCourseDetail {
  /** <title> and meta description for the detail page. */
  seo: { title: string; description: string };
  /** What the course does for a student in each year. */
  byYear: { year: string; heading: string; body: string }[];
  /** Hero "at a glance" values that differ per course. */
  glance: { practice: string; projects: string };
  /** A real program students write, shown on the page. `title` is the full heading. */
  sampleProgram: { phase: string; title: string; code: string; notes: string[] };
  /** One or two sentences under the Projects heading. */
  projectsIntro: string;
  /** What the first class starts with (register step 3), one sentence. */
  firstClass: string;
  /** Paragraphs under "About this course". */
  about: string[];
  outcomes: string[];
  audience: string[];
  prerequisites: string[];
  /** Mini projects built during the course. */
  miniProjects: FoundationProject[];
  /** Capstone options; a student builds one. */
  capstones: FoundationProject[];
  capstoneDeliverables: string[];
  /** How a class runs. */
  classFormat: { activity: string; detail: string }[];
  included: string[];
  certificate: { title: string; criteria: string[] };
  tools: string[];
  /** What comes after this course. */
  nextSteps: string[];
  faqs: FoundationFaq[];
}

export interface FoundationCourse {
  slug: string;
  name: string;
  /** Short name for cards and buttons. */
  shortName: string;
  subtitle: string;
  tagline: string;
  /** Branches the course is designed for. */
  branches: string[];
  /** Topic chips on the card. */
  highlights: string[];
  duration: string;
  level: string;
  pdfUrl: string;
  /** Lead `source` tag for the gated syllabus download. */
  syllabusSlug: string;
  /** True once the course has its own detail page. */
  published: boolean;
  detail?: FoundationCourseDetail;
}

/** Years a CareerCode foundation student can be in. */
export const FOUNDATION_YEARS = ["Second year (SE / SY)", "Third year (TE / TY)", "Final year (BE / B.Tech)"] as const;

export const foundationCourses: FoundationCourse[] = [
  {
    slug: "programming-foundations",
    name: "Programming Foundations: C, C++, Data Structures & Algorithms",
    shortName: "Programming Foundations",
    subtitle: "Master C, C++, object-oriented programming, data structures and algorithms",
    tagline: "Think logically. Code efficiently. Solve confidently.",
    branches: ["Computer Engineering / CSE", "AI & Machine Learning", "AI & Data Science", "IT", "E&TC"],
    highlights: ["C programming", "Pointers & memory", "C++ & OOP", "STL", "Data structures", "Algorithms"],
    duration: "3 months · 120 hours",
    level: "Beginner to intermediate",
    pdfUrl: "/downloads/careercode-programming-foundations-syllabus-v1.pdf",
    syllabusSlug: "careercode-programming-foundations-syllabus",
    published: true,
    detail: programmingFoundationsDetail,
  },
  {
    slug: "python-programming-foundations-cs",
    name: "Python Programming Foundations for Computer Science",
    shortName: "Python for Computer Science",
    subtitle: "Problem solving, data structures, OOP, testing, SQL and web foundations in Python",
    tagline: "Write Python that another developer can run, test and maintain.",
    branches: ["Computer Engineering / CSE", "IT"],
    highlights: ["Python core", "Data structures", "OOP", "pytest", "SQLite & SQL", "Web foundations"],
    duration: "3 months · 120 hours",
    level: "Beginner to intermediate",
    pdfUrl: "/downloads/careercode-python-programming-foundations-cs-syllabus-v1.pdf",
    syllabusSlug: "careercode-python-programming-foundations-cs-syllabus",
    published: true,
    detail: pythonCsDetail,
  },
  {
    slug: "python-for-ai-data-science",
    name: "Python for AI & Data Science",
    shortName: "Python for AI & Data Science",
    subtitle: "Python, NumPy, pandas, statistics, visualisation, SQL and first AI models",
    tagline: "Turn raw data into answers you can defend.",
    branches: ["AI & Data Science", "Computer Engineering / CSE", "IT"],
    highlights: ["Python", "NumPy", "pandas", "Statistics", "Visualisation", "SQL with Python"],
    duration: "3 months · 120 hours",
    level: "Beginner to intermediate",
    pdfUrl: "/downloads/careercode-python-for-ai-data-science-syllabus-v1.pdf",
    syllabusSlug: "careercode-python-for-ai-data-science-syllabus",
    published: true,
    detail: pythonAiDsDetail,
  },
  {
    slug: "python-for-ai-machine-learning",
    name: "Python for Artificial Intelligence & Machine Learning",
    shortName: "Python for AI & ML",
    subtitle: "Python, search algorithms, maths for ML, regression, classification and neural networks",
    tagline: "Know when to write a rule, search for a solution or learn from data.",
    branches: ["AI & Machine Learning", "AI & Data Science", "Computer Engineering / CSE"],
    highlights: ["Python", "Search algorithms", "NumPy", "Regression", "Classification", "Neural networks"],
    duration: "3 months · 120 hours",
    level: "Beginner to intermediate",
    pdfUrl: "/downloads/careercode-python-for-ai-machine-learning-syllabus-v1.pdf",
    syllabusSlug: "careercode-python-for-ai-machine-learning-syllabus",
    published: true,
    detail: pythonAiMlDetail,
  },
  {
    slug: "java-programming-foundations",
    name: "Java Programming Foundations",
    shortName: "Java Foundations",
    subtitle: "Core Java, object-oriented design, collections, testing, SQL and JDBC, ready for Spring Boot",
    tagline: "Learn the Java a framework will later manage for you.",
    branches: ["Computer Engineering / CSE", "IT", "AI & Machine Learning", "AI & Data Science"],
    highlights: ["Core Java", "OOP design", "Collections", "Maven & JUnit", "SQL & JDBC", "Spring Boot readiness"],
    duration: "3 months · 120 hours",
    level: "Beginner to intermediate",
    pdfUrl: "/downloads/careercode-java-programming-foundations-syllabus-v1.pdf",
    syllabusSlug: "careercode-java-programming-foundations-syllabus",
    published: true,
    detail: javaFoundationsDetail,
  },
  {
    slug: "data-vault",
    name: "Data Vault: SQL, NoSQL & Modern Data Systems",
    shortName: "Data Vault (SQL & NoSQL)",
    subtitle: "Database design, SQL to analytical queries, transactions, MongoDB, Redis and modern data systems",
    tagline: "Every application and every AI model runs on data. Learn where it lives.",
    branches: ["Computer Engineering / CSE", "AI & Data Science", "AI & Machine Learning", "IT"],
    highlights: ["Database design", "SQL", "Analytical SQL", "Transactions", "MongoDB", "Redis & DuckDB"],
    duration: "3 months · 120 hours",
    level: "Beginner to intermediate",
    pdfUrl: "/downloads/careercode-data-vault-syllabus-v1.pdf",
    syllabusSlug: "careercode-data-vault-syllabus",
    published: true,
    detail: dataVaultDetail,
  },
];

export function getFoundationCourse(slug: string): FoundationCourse | undefined {
  return foundationCourses.find((c) => c.slug === slug);
}

export function getFoundationSyllabus(slug: string): FoundationSyllabus | undefined {
  return foundationSyllabi[slug];
}

export const publishedFoundationCourses = foundationCourses.filter((c) => c.published && c.detail);
