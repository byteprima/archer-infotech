/**
 * CodeLeap 2027 — the single source of truth for the year-specific programme.
 *
 * Everything that changes year to year (positioning, hours, electives,
 * variants, fees, dates) lives here, not in the page component, so next
 * year's edition is a new file and this one can be archived as-is.
 *
 * APPROVAL MODEL
 * Every publishable block carries a `status`. The page renders only
 * `approved` items; `draft` items stay in this file, invisible, until the
 * owner approves them. Never flip a status to `approved` without the
 * owner's explicit say-so — fees, dates and capacity are the numbers a
 * parent will hold us to.
 *
 * Approval log:
 *   2026-12-27 — owner instructed that the programme model in
 *   "CodeLeap_2027_Claude_Code_Master_Prompt.md" be published in full
 *   (positioning, 120-hour curriculum, electives, projects, variants, fees).
 *   Still draft: robotics/IoT elective (prompt: "pilot only after approval")
 *   and batch dates (none have been announced).
 */

export type ApprovalStatus = "approved" | "draft";

export interface CodeLeapModule {
  title: string;
  hours: number;
  summary: string;
  topics: string[];
}

export interface CodeLeapElective {
  id: string;
  name: string;
  short: string;
  hours: number;
  /** Track colour, used as a CSS var on the page. */
  tone: string;
  bestFor: string;
  summary: string;
  topics: string[];
  /** Labelled as examples on the page, never as guaranteed deliverables. */
  exampleProjects: { title: string; description: string }[];
  status: ApprovalStatus;
}

export interface CodeLeapVariant {
  id: string;
  name: string;
  hours: number;
  days: number;
  feeInr: number;
  mode: "Classroom" | "Online";
  /** One-line honest description of what the variant covers. */
  covers: string;
  flagship?: boolean;
  status: ApprovalStatus;
}

export const codeleap2027 = {
  year: 2027,
  status: "approved" as ApprovalStatus,
  approvedOn: "2026-12-27",

  positioning: {
    eyebrow: "CodeLeap 2027 · Pre-college foundation",
    headline: "Start Your Engineering Journey Before College Begins",
    tagline: "Start Ahead. Build Your Skills. Shape Your Future.",
    stages: ["After HSC", "After MHT-CET", "After JEE", "Before Engineering & Graduation"],
    intro:
      "A structured, 120-hour foundation in programming, AI and communication for students in the gap between HSC results and the first day of college. You pick one elective track, build a real project, and walk into first year already knowing how to learn this subject.",
  },

  /** Proposed by the prompt; publish nothing here until a date is approved. */
  batchDates: { status: "draft" as ApprovalStatus, note: "Batch dates for 2027 have not been announced yet." },

  totals: { hours: 120, commonHours: 60, electiveHours: 48, projectHours: 12, days: 60 },

  commonModules: [
    {
      title: "Computer fundamentals",
      hours: 6,
      summary: "How a computer, an operating system and the internet actually work.",
      topics: ["Hardware, software and operating systems", "Files, folders and the command line", "How the internet and the web work", "Setting up a developer laptop"],
    },
    {
      title: "Computational thinking",
      hours: 8,
      summary: "Breaking problems down before writing a single line of code.",
      topics: ["Decomposition and pattern recognition", "Algorithms, flowcharts and pseudocode", "Tracing and dry-running logic", "Debugging as a habit"],
    },
    {
      title: "Mathematics for computing",
      hours: 6,
      summary: "The maths first-year engineering assumes, taught through code.",
      topics: ["Number systems and binary", "Logic and Boolean algebra", "Sets, functions and basic counting", "Why complexity matters"],
    },
    {
      title: "Web fundamentals",
      hours: 8,
      summary: "Build and publish your first web page.",
      topics: ["HTML structure and semantics", "CSS layout and responsive design", "A first look at JavaScript", "Publishing a page online"],
    },
    {
      title: "AI fundamentals",
      hours: 8,
      summary: "What AI and machine learning are, and what they are not.",
      topics: ["How machine learning learns from data", "Large language models in plain words", "Limits, bias and hallucination", "Responsible and ethical use"],
    },
    {
      title: "AI productivity",
      hours: 6,
      summary: "Using AI assistants to learn faster, without letting them think for you.",
      topics: ["Prompting for explanations, not answers", "AI for notes, revision and research", "Checking AI output for errors", "Academic honesty with AI tools"],
    },
    {
      title: "Developer tools",
      hours: 4,
      summary: "The everyday tools every engineering student will use for four years.",
      topics: ["VS Code", "Git and GitHub basics", "Version history and collaboration", "A public GitHub profile"],
    },
    {
      title: "Communication",
      hours: 10,
      summary: "Speaking, writing and presenting with confidence in English.",
      topics: ["Explaining technical ideas clearly", "Presentations and group discussion", "Professional email and writing", "Presenting your project"],
    },
    {
      title: "Career guidance",
      hours: 4,
      summary: "Choosing a branch and a path with real information.",
      topics: ["Engineering branches and IT degrees compared", "What the first year of college looks like", "Career paths in Indian IT", "Planning your next four years"],
    },
  ] satisfies CodeLeapModule[],

  electives: [
    {
      id: "c-cpp-dsa",
      name: "C / C++ and Data Structures",
      short: "C/C++ & DSA",
      hours: 48,
      tone: "#3F5C86",
      bestFor: "Engineering aspirants, especially Computer, IT and E&TC branches",
      summary: "The language most first-year engineering syllabi start with, plus the problem-solving foundation interviews test later.",
      topics: ["C syntax, variables, loops and functions", "Arrays, strings and pointers", "C++ classes and object-oriented basics", "Arrays, stacks, queues and linked lists", "Searching and sorting", "Practice problems and dry runs"],
      exampleProjects: [
        { title: "Student record manager", description: "A menu-driven console program that stores, searches and sorts records using structures and files." },
        { title: "Sorting visualiser", description: "Compare sorting algorithms on the same data and count the steps each one takes." },
      ],
      status: "approved",
    },
    {
      id: "python-ai",
      name: "Python and AI",
      short: "Python & AI",
      hours: 48,
      tone: "#7A4AA0",
      bestFor: "Students curious about AI, data science or a BSc CS / BCA path",
      summary: "Python from first principles to a small AI-powered application.",
      topics: ["Python syntax, data types and control flow", "Functions, modules and files", "Lists, dictionaries and data handling", "Working with data using pandas", "Calling an AI model from Python", "Building a small AI-assisted app"],
      exampleProjects: [
        { title: "Study-planner assistant", description: "A Python app that turns a syllabus into a revision plan, with an AI model suggesting practice questions." },
        { title: "Exam-score analyser", description: "Load a sample marks dataset, clean it and chart trends with pandas." },
      ],
      status: "approved",
    },
    {
      id: "web-app",
      name: "Web and Application Development",
      short: "Web & App Dev",
      hours: 48,
      tone: "#12776E",
      bestFor: "Students who want to build things people can use, and BCA / BCS aspirants",
      summary: "From a static page to an interactive, deployed web application.",
      topics: ["Modern HTML and CSS layouts", "JavaScript fundamentals and the DOM", "Forms, events and validation", "Fetching data from an API", "Introduction to a front-end framework", "Deploying a live site"],
      exampleProjects: [
        { title: "Personal portfolio site", description: "A responsive, deployed site that grows with you through college." },
        { title: "Event registration app", description: "A form-driven web app with validation and a simple data store." },
      ],
      status: "approved",
    },
    {
      id: "robotics-iot",
      name: "Robotics and IoT (pilot)",
      short: "Robotics & IoT",
      hours: 48,
      tone: "#9A6212",
      bestFor: "Mechanical, Electrical and E&TC aspirants",
      summary: "Microcontrollers, sensors and simple connected devices.",
      topics: [],
      exampleProjects: [],
      // Prompt: "optional robotics/IoT pilot only after approval".
      status: "draft",
    },
  ] satisfies CodeLeapElective[],

  projectPhase: [
    { title: "Planning", hours: 2, detail: "Choose a problem, scope it and sketch the solution with a mentor." },
    { title: "Implementation", hours: 6, detail: "Build it in your elective's language, committing to GitHub as you go." },
    { title: "Demonstration", hours: 2, detail: "Present a working demo to mentors and classmates; parents are welcome." },
    { title: "Assessment", hours: 2, detail: "A practical assessment plus written feedback on your strengths and next steps." },
  ],

  variants: [
    { id: "explorer", name: "Explorer", hours: 12, days: 7, feeInr: 999, mode: "Classroom", covers: "A taste of programming, AI and the web, to see whether computing suits you.", status: "approved" },
    { id: "express", name: "Express", hours: 30, days: 15, feeInr: 2999, mode: "Classroom", covers: "A shorter subset of the foundation, for students with only a short window before college.", status: "approved" },
    { id: "foundation", name: "Foundation", hours: 60, days: 30, feeInr: 5999, mode: "Classroom", covers: "The full 60-hour common foundation, without an elective.", status: "approved" },
    { id: "advanced", name: "Advanced", hours: 90, days: 45, feeInr: 8999, mode: "Classroom", covers: "A longer subset that adds elective work to the foundation.", status: "approved" },
    { id: "complete", name: "Complete", hours: 120, days: 60, feeInr: 11999, mode: "Classroom", covers: "Everything: 60h foundation, a 48h elective and the 12h project phase.", flagship: true, status: "approved" },
    { id: "online-complete", name: "Online Complete", hours: 120, days: 60, feeInr: 7999, mode: "Online", covers: "The full 120-hour programme, delivered live online.", status: "approved" },
  ] satisfies CodeLeapVariant[],

  contact: {
    phone: "+91 9850 678451",
    email: "info@archerinfotech.in",
    site: "https://archerinfotech.in",
  },

  faqs: [
    {
      question: "What is CodeLeap 2027?",
      answer:
        "CodeLeap 2027 is Archer Infotech's pre-college foundation programme in Pune for students who have finished HSC (12th) and are waiting for MHT-CET, JEE or college admissions. The Complete programme is 120 instructional hours over about 60 days: a 60-hour common foundation in computing, AI and communication, a 48-hour elective (C/C++ and DSA, Python and AI, or Web and Application Development) and 12 hours of project work and assessment.",
    },
    {
      question: "Who is CodeLeap for?",
      answer:
        "HSC Science students, engineering aspirants, students heading into BCA, BCS, BSc CS or BSc IT, and complete beginners who want to find out whether computing suits them before committing four years to it. No prior coding experience is needed.",
    },
    {
      question: "Which elective should I choose?",
      answer:
        "Choose C/C++ and DSA if you are heading into Computer, IT or E&TC engineering, since most first-year syllabi start with C. Choose Python and AI if you are curious about AI or data science, or heading into BSc CS or BCA. Choose Web and Application Development if you want to build things people can use. A counsellor can help you decide.",
    },
    {
      question: "How much does CodeLeap 2027 cost?",
      answer:
        "Fees depend on the variant: Explorer (12 hours, 7 days) ₹999; Express (30 hours, 15 days) ₹2,999; Foundation (60 hours, 30 days) ₹5,999; Advanced (90 hours, 45 days) ₹8,999; Complete (120 hours, 60 days) ₹11,999; and Online Complete (120 hours, live online) ₹7,999. Shorter variants cover a subset of the full curriculum.",
    },
    {
      question: "Is CodeLeap online or offline?",
      answer:
        "Both. Classroom and hybrid batches run at the Kothrud, Pune campus, and the Online Complete variant delivers the full 120-hour programme live online for students outside Pune.",
    },
    {
      question: "When do 2027 batches start?",
      answer:
        "Batch dates for 2027 have not been announced yet. Register your interest and the team will contact you as soon as dates are confirmed, so you can pick a batch that fits around your exams and admission rounds.",
    },
    {
      question: "Does CodeLeap guarantee admission, marks or a job?",
      answer:
        "No. CodeLeap is a foundation programme. It does not guarantee college admission, exam marks or employment. What it does give you is a head start: programming fundamentals, a project on GitHub and the confidence to keep up in first year.",
    },
    {
      question: "Do I need my own laptop?",
      answer:
        "A laptop is strongly recommended because you will install tools and build projects on it, and you will need one throughout college anyway. If that is a problem, talk to the team before enrolling.",
    },
    {
      question: "Can parents visit or attend a counselling session?",
      answer:
        "Yes. Parents are welcome at the Kothrud campus for a counselling session before enrolment, and at the project demonstration at the end of the programme.",
    },
    {
      question: "Which languages are classes taught in?",
      answer:
        "Classes are taught in English, with concepts explained in Hindi or Marathi whenever that helps a student understand.",
    },
    {
      question: "What comes after CodeLeap?",
      answer:
        "Most students continue with CareerCode, Archer Infotech's semester-by-semester programme that runs alongside an engineering or IT degree, building on the foundation CodeLeap gives you.",
    },
  ],
};

export const approvedElectives = codeleap2027.electives.filter((e) => e.status === "approved");
export const approvedVariants = codeleap2027.variants.filter((v) => v.status === "approved");

export function formatInr(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}
