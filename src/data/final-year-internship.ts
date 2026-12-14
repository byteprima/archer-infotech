/**
 * InternLaunch — the Final Year Internship & AI-Assisted Full Stack
 * Development Program, shown at /final-year-internship.
 *
 * This is the detailed page for the "6-Month Job-Ready" path on
 * /internships; that page links here rather than repeating it, so the two
 * don't compete for the same searches.
 *
 * Everything a visitor reads on the page lives here, so a fee, date or
 * syllabus change is one edit. Facts still to be decided are written as
 * "announced by a counsellor" rather than guessed — never fill them in with
 * a plausible-looking number.
 */

import type { FaqItem } from "@/components/seo/faq-section";

export const FYI_PATH = "/final-year-internship";

/** Bump when the page content meaningfully changes (drives "last updated" and the sitemap). */
export const FYI_LAST_REVIEWED = "2026-12-14";

/** The batch year is in the copy, never in the URL, so the page carries over. */
export const FYI_BATCH_YEAR = 2027;

export const FYI_PROGRAM = {
  brand: `InternLaunch ${FYI_BATCH_YEAR}`,
  name: "Final Year Internship & AI-Assisted Full Stack Development Program",
  duration: "6 months",
  durationWeeks: 24,
  audience: "Final-year BE / B.Tech, BCA, MCA, B.Sc and M.Sc (CS / IT) students",
  /** Not decided yet. Say so; don't invent one. */
  batchStart: "Announced by a counsellor when you apply",
  dailyHours: "Confirmed at counselling, with weekday and weekend options",
} as const;

export type FyiTrackId = "java" | "python";
export type FyiModeId = "online" | "classroom";

export const FYI_MODES: Record<
  FyiModeId,
  { label: string; fee: number; leadMode: "Online" | "Offline"; summary: string; includes: string[] }
> = {
  online: {
    label: "Live Online",
    fee: 20000,
    leadMode: "Online",
    summary: "Live instructor-led classes you attend from home or college, anywhere in India.",
    includes: [
      "Live instructor-led sessions (not recordings)",
      "The complete syllabus for your track",
      "AI-assisted development practice",
      "Assignments, mini projects and a capstone project",
      "Online project mentoring and code reviews",
      "Resume, GitHub and mock-interview preparation",
    ],
  },
  classroom: {
    label: "Classroom, Kothrud",
    fee: 45000,
    leadMode: "Offline",
    summary: "Face-to-face training at our Kothrud, Pune centre, with trainers beside you while you code.",
    includes: [
      "Classroom training at Kothrud, Pune",
      "The complete syllabus for your track",
      "AI-assisted development practice",
      "Supervised lab hours at the centre",
      "Face-to-face project mentoring and code reviews",
      "Resume, GitHub and mock-interview preparation",
    ],
  },
};

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export interface FyiModule {
  title: string;
  topics: string;
}

export interface FyiTrack {
  id: FyiTrackId;
  name: string;
  /** The display name used in headings and cards. */
  label: string;
  short: string;
  /** One-line tagline under the label. */
  tagline: string;
  /** Headline technologies, shown as chips. */
  chips: string[];
  /** Exact catalogue title, so CRM course grouping works for these leads. */
  leadCourse: string;
  coursePath: string;
  stackLine: string;
  focus: string;
  modules: FyiModule[];
  cvHeadline: string;
  cvSummary: string;
  cvSkills: string[];
  /** Downloadable syllabus, built by scripts/build-syllabus-pdf.py --style programme. */
  syllabusPdf: { url: string; pages: number };
}

export const FYI_TRACKS: Record<FyiTrackId, FyiTrack> = {
  java: {
    id: "java",
    name: "AI-Assisted Java Full Stack Development with GenAI",
    label: "AI-Assisted Java Full Stack with GenAI",
    short: "Java Full Stack",
    tagline: "Enterprise-grade apps with Spring Boot, React and Spring AI",
    chips: ["Java 21", "Spring Boot", "React", "Spring AI", "Microservices", "Docker"],
    leadCourse: "Java Full Stack Development",
    coursePath: "/courses/full-stack-development/java-full-stack-training-in-pune",
    stackLine: "Java · Spring Boot · React · SQL · Spring AI",
    focus: "Enterprise and backend development",
    modules: [
      { title: "Programming Fundamentals & DSA", topics: "Programming logic, algorithms, flowcharts, problem-solving, arrays, searching, sorting, stacks, queues and time-complexity basics." },
      { title: "Core Java", topics: "JDK, JVM and JRE, data types, operators, control statements, arrays, strings, classes and objects, constructors, inheritance, polymorphism, abstraction, encapsulation, interfaces and packages." },
      { title: "Advanced Java", topics: "Exception handling, generics, the Collections framework, file handling, multithreading, lambda expressions, functional interfaces, the Stream API, Optional, records and modern Java features." },
      { title: "Databases & SQL", topics: "DBMS and RDBMS, ER diagrams, normalisation, DDL, DML and queries, joins, subqueries, views, indexes and transactions on MySQL and PostgreSQL." },
      { title: "JDBC & Java Web Basics", topics: "JDBC architecture, prepared statements, transactions, Servlets, JSP, sessions, cookies and the MVC pattern." },
      { title: "Frontend Web Development", topics: "HTML5, CSS3, responsive design with Flexbox and Grid, Bootstrap, JavaScript, the DOM, events, ES6+, promises, async/await, the Fetch API and TypeScript basics." },
      { title: "React", topics: "Components, JSX, props, state, hooks, forms, routing, context, calling APIs, authentication and building a frontend project." },
      { title: "Spring Framework", topics: "Dependency injection, inversion of control, bean lifecycle, annotations, configuration, Spring MVC and layered architecture." },
      { title: "Hibernate & Spring Data JPA", topics: "ORM, entities and relationships, repositories, JPQL, pagination, sorting and transactions." },
      { title: "Spring Boot & REST APIs", topics: "Controllers, services and repositories, REST principles, HTTP methods, DTOs, validation, exception handling, logging and OpenAPI documentation." },
      { title: "Application Security", topics: "Spring Security, authentication and authorisation, password hashing, JWT, role-based access, CORS and secure API design." },
      { title: "Microservices Basics", topics: "Monolith versus microservices, service-to-service communication, API gateway and service discovery." },
      { title: "MongoDB", topics: "Documents, collections, CRUD operations and Spring Boot integration." },
      { title: "AI-Assisted Software Development", topics: "Prompting for developers, reading and checking AI-generated code, debugging, refactoring, code review, test generation, documentation and responsible use." },
      { title: "Generative AI with Spring AI", topics: "How LLMs work, prompt templates, model integration, structured responses, embeddings, vector-database concepts, an introduction to RAG and AI features in a Spring Boot app." },
      { title: "Testing & Quality", topics: "JUnit, Mockito, unit and integration tests, API testing with Postman and an introduction to browser automation." },
      { title: "Git, DevOps & Deployment", topics: "Git and GitHub, branches and pull requests, Maven and Gradle, Docker, CI/CD basics, Linux and deploying to a server or the cloud." },
      { title: "Capstone Project", topics: "Requirements, database design, UI, backend, API integration, testing, deployment, documentation and a final presentation." },
      { title: "Career Preparation", topics: "Interview questions, coding practice, mock interviews, resume writing, a GitHub portfolio and explaining your project." },
    ],
    syllabusPdf: { url: "/downloads/final-year-internship-java-full-stack-genai-syllabus-v1.pdf", pages: 12 },
    cvHeadline: "AI-Assisted Java Full Stack Developer (GenAI)",
    cvSummary:
      "Completed industry-oriented Java Full Stack training covering Java, Spring Boot, React, REST APIs, databases and AI-assisted development. Built, tested and deployed an end-to-end web application as a capstone project.",
    cvSkills: [
      "Java", "OOP", "Collections", "JDBC", "Spring Boot", "Spring MVC", "Spring Security", "Hibernate", "JPA",
      "REST APIs", "React", "JavaScript", "TypeScript", "MySQL", "PostgreSQL", "MongoDB", "Git", "Docker",
      "JUnit", "Spring AI", "Generative AI", "Prompt Engineering",
    ],
  },
  python: {
    id: "python",
    name: "AI-Assisted Python Full Stack Development with GenAI",
    label: "AI-Assisted Python Full Stack with GenAI",
    short: "Python Full Stack",
    tagline: "Modern web and AI apps with Flask, Django, FastAPI, React and LangChain",
    chips: ["Python", "Flask", "Django", "FastAPI", "React", "LangChain"],
    leadCourse: "Python Full Stack Development",
    coursePath: "/courses/full-stack-development/python-full-stack-training-in-pune",
    stackLine: "Python · Flask · Django · FastAPI · React · GenAI",
    focus: "Web development, automation and AI-enabled apps",
    modules: [
      { title: "Programming Fundamentals & DSA", topics: "Programming logic, algorithms, flowcharts, problem-solving, searching, sorting, stacks, queues and complexity basics." },
      { title: "Core Python", topics: "The Python environment, variables, data types, operators, input and output, conditions, loops, strings, lists, tuples, sets and dictionaries." },
      { title: "Advanced Python", topics: "Functions, modules and packages, OOP, exception handling, file handling, iterators, generators, decorators, comprehensions and type hints." },
      { title: "Databases & SQL", topics: "Relational databases, normalisation, SQL commands, constraints, joins, subqueries, indexes and transactions on MySQL and PostgreSQL." },
      { title: "Python Database Programming", topics: "Connecting to databases, CRUD, parameterised queries, transactions, ORM concepts and SQLAlchemy basics." },
      { title: "Frontend Web Development", topics: "HTML5, CSS3, Bootstrap, responsive design, JavaScript, the DOM, events, ES6+, promises, async/await, the Fetch API and TypeScript basics." },
      { title: "React", topics: "Components, JSX, props, state, hooks, forms, routing, context, calling APIs, authentication and building a frontend project." },
      { title: "Flask & Django", topics: "Flask essentials (routes, Jinja2 templates, forms, sessions, a small SQLAlchemy CRUD app), then Django: project and app structure, MVT, URL routing, views, templates, models, migrations, relationships, the Django ORM, forms and the admin panel." },
      { title: "Advanced Django", topics: "Authentication and authorisation, sessions, file uploads, email, pagination, security and application structure." },
      { title: "Django REST Framework", topics: "Serializers, API views, viewsets, routers, validation, authentication, permissions, pagination and API documentation." },
      { title: "FastAPI", topics: "Path operations, query parameters, Pydantic models, dependency injection, async APIs, validation, authentication and OpenAPI docs." },
      { title: "MongoDB", topics: "Documents, collections, CRUD operations and using MongoDB from Python." },
      { title: "AI-Assisted Software Development", topics: "Prompting for developers, reading and checking AI-generated code, debugging, refactoring, test generation, documentation and responsible use." },
      { title: "Generative AI Fundamentals", topics: "How LLMs work, tokens and context windows, model APIs, structured outputs and how AI applications are put together." },
      { title: "Building AI Applications", topics: "Calling LLM APIs, LangChain basics, embeddings, vector databases, an introduction to RAG and AI features in a web app." },
      { title: "Testing", topics: "PyTest and unittest, Django tests, API testing, mocking, Postman and an introduction to browser automation." },
      { title: "Git, DevOps & Deployment", topics: "Git and GitHub, virtual environments, dependency management, Docker, CI/CD basics, Linux and deploying to a server or the cloud." },
      { title: "Capstone Project", topics: "Requirements, database design, frontend, backend, API integration, testing, deployment and documentation." },
      { title: "Career Preparation", topics: "Python interview questions, coding assignments, mock interviews, resume writing, a GitHub portfolio and presenting your project." },
    ],
    syllabusPdf: { url: "/downloads/final-year-internship-python-full-stack-genai-syllabus-v1.pdf", pages: 12 },
    cvHeadline: "AI-Assisted Python Full Stack Developer (GenAI)",
    cvSummary:
      "Completed industry-oriented Python Full Stack training covering Python, Flask, Django, Django REST Framework, FastAPI, React, databases and AI-assisted development. Built and deployed a web application with Generative AI features as a capstone project.",
    cvSkills: [
      "Python", "OOP", "Flask", "Django", "Django ORM", "Django REST Framework", "FastAPI", "SQLAlchemy", "REST APIs",
      "React", "JavaScript", "TypeScript", "MySQL", "PostgreSQL", "MongoDB", "Git", "Docker", "PyTest",
      "Generative AI", "LangChain", "LLM APIs", "RAG", "Prompt Engineering",
    ],
  },
};

export const FYI_COMPARISON: Array<{ label: string; java: string; python: string }> = [
  { label: "Main language", java: "Java", python: "Python" },
  { label: "Backend", java: "Spring Boot", python: "Flask, Django and FastAPI" },
  { label: "Frontend", java: "React", python: "React" },
  { label: "Databases", java: "MySQL, PostgreSQL, MongoDB", python: "MySQL, PostgreSQL, MongoDB" },
  { label: "AI integration", java: "Spring AI", python: "LLM APIs and LangChain" },
  { label: "Best suited to", java: "Enterprise and backend roles", python: "Web, automation and AI-enabled apps" },
  { label: "Typical first roles", java: "Java Developer, Backend Developer, Full Stack Developer", python: "Python Developer, Django Developer, Full Stack Developer" },
];

export const FYI_ROADMAP: Array<{ month: number; title: string; detail: string }> = [
  { month: 1, title: "Programming & database fundamentals", detail: "Java or Python, OOP, problem-solving and SQL." },
  { month: 2, title: "Frontend development", detail: "HTML, CSS, JavaScript, TypeScript and React." },
  { month: 3, title: "Backend development", detail: "Spring Boot, or Flask, Django and FastAPI, with ORM and REST APIs." },
  { month: 4, title: "Security and AI", detail: "Application security, AI-assisted coding and Generative AI features." },
  { month: 5, title: "Capstone project", detail: "Requirements, architecture, development, Git workflow and testing." },
  { month: 6, title: "Deployment & career preparation", detail: "Deployment, documentation, presentation, resume and mock interviews." },
];

export const FYI_AI_TOOLS: Array<{ category: string; tools: string }> = [
  { category: "AI assistants", tools: "ChatGPT, Claude, Gemini" },
  { category: "AI coding assistants", tools: "GitHub Copilot, Cursor" },
  { category: "Java AI integration", tools: "Spring AI" },
  { category: "Python AI integration", tools: "LangChain, LLM APIs" },
  { category: "Local models", tools: "Ollama" },
  { category: "Vector databases", tools: "Chroma, FAISS" },
];

export const FYI_PROJECT_IDEAS: Array<{ title: string; detail: string; tags: string }> = [
  { title: "E-commerce management system", detail: "Product catalogue, cart, orders, login and an admin dashboard over REST APIs.", tags: "Full stack · Database · Security" },
  { title: "Learning management system", detail: "Student registration, courses, assignments, assessments and progress tracking.", tags: "React · Backend · SQL" },
  { title: "Recruitment and job portal", detail: "Candidate profiles, job listings, application tracking and role-based access for employers.", tags: "REST APIs · Authentication" },
  { title: "AI document assistant", detail: "Upload documents and ask questions about them, using embeddings and retrieval.", tags: "Generative AI · RAG" },
  { title: "Inventory and business management", detail: "Products, stock, purchase orders, sales and reports.", tags: "Enterprise app · Reporting" },
];

export const FYI_DELIVERABLES = [
  "Several mini projects, one per major technology",
  "One complete full stack capstone project",
  "A GitHub repository with organised source code and a README",
  "A software requirements document (SRS)",
  "A database ER diagram and application architecture",
  "API documentation and test cases",
  "A deployed application or working demo",
  "A final project report and presentation",
] as const;

export const FYI_COLLEGE_DOCS: Array<{ document: string; purpose: string }> = [
  { document: "Enrolment confirmation", purpose: "Proof you have joined the program" },
  { document: "Internship joining letter", purpose: "Start date and program details for your college" },
  { document: "Attendance record", purpose: "Hours attended, for academic verification" },
  { document: "Weekly progress report / logbook", purpose: "What you worked on, week by week" },
  { document: "Project synopsis", purpose: "For your college's project approval" },
  { document: "Project report guidance", purpose: "Structure and review for your academic submission" },
  { document: "Mentor evaluation", purpose: "In your college's format where feasible" },
  { document: "Completion certificate", purpose: "Issued when you finish the program" },
];

export const FYI_FAQS: FaqItem[] = [
  {
    question: "What is the final-year internship program at Archer Infotech?",
    answer:
      `InternLaunch ${FYI_BATCH_YEAR} is a 6-month, project-based Full Stack development program for final-year students. You choose AI-Assisted Java Full Stack with GenAI or AI-Assisted Python Full Stack with GenAI, learn to build, test and deploy complete applications, use AI coding tools responsibly, and finish with a capstone project, a GitHub portfolio and college documentation.`,
  },
  {
    question: "What are the fees for the final-year internship program?",
    answer:
      "The fee is ₹20,000 for live online training and ₹45,000 for classroom training in Kothrud, Pune. The fee is the same for the Java and Python tracks and covers one specialisation. A counsellor confirms GST, if applicable, and any instalment option before you enrol.",
  },
  {
    question: "Is this a paid internship or a fee-based training program?",
    answer:
      "It is a fee-based training program with project work and internship documentation. You pay a fee; it is not a stipend-paying job. Any separate paid opportunity would be communicated on its own and is not part of this program.",
  },
  {
    question: "How long is the program and when does the next batch start?",
    answer:
      "The program runs for 6 months (24 weeks). Batch start dates and daily timings are shared by a counsellor when you apply, with weekday and weekend options where available.",
  },
  {
    question: "Which is better for final-year students: AI-Assisted Java Full Stack with GenAI or AI-Assisted Python Full Stack with GenAI?",
    answer:
      "Choose Java Full Stack if you are aiming for enterprise or backend roles built on Spring Boot. Choose Python Full Stack if you want Flask, Django and FastAPI web development or AI-enabled applications. Both tracks include React, databases, testing, deployment, AI-assisted development and building Generative AI features into your own app.",
  },
  {
    question: "Can I complete the program online?",
    answer:
      "Yes. The live online mode costs ₹20,000 and has the same syllabus and projects as the classroom mode. Check with your college that it accepts an online internship for academic credit before you enrol.",
  },
  {
    question: "Where is the classroom training held?",
    answer:
      "Classroom training is held at Archer Infotech in Kothrud, Pune, Maharashtra.",
  },
  {
    question: "Will my college accept this internship?",
    answer:
      "Acceptance depends on your college or university's rules on duration, hours, documentation and credit. Get approval from your internship coordinator before enrolling. We provide the joining letter, attendance record, weekly reports, project report guidance and completion certificate, in your college's format where feasible.",
  },
  {
    question: "Is this program suitable for BCA and MCA students?",
    answer:
      "Yes. It is designed for final-year BE / B.Tech, BCA, MCA, B.Sc and M.Sc (Computer Science or IT) students, and for students from other branches who want to move into software development.",
  },
  {
    question: "What does AI-assisted Full Stack development mean?",
    answer:
      "You learn programming and software engineering first, then use AI tools to work faster: generating and reviewing code, debugging, writing tests and documentation. You stay responsible for understanding and checking every line. The course uses free tiers of the AI tools, so no paid subscription is required.",
  },
  {
    question: "Can I mention this program on my resume?",
    answer:
      "Yes. List it under Training or Projects with the technologies you used and the project you built. Call it internship experience only for the work you actually did; interviewers ask about it.",
  },
  {
    question: "Will I get a job after completing the program?",
    answer:
      "The program includes placement assistance: resume and GitHub review, mock interviews and referrals to hiring partners where they fit. A job is not guaranteed; it depends on your skills, projects, interview performance and the openings available.",
  },
  {
    question: "How do I apply?",
    answer:
      "Fill in the application form on this page, or call or WhatsApp +91 9850 678451. A counsellor will call you, usually the same working day, to confirm your track, mode, batch and fee.",
  },
];
