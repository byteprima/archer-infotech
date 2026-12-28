/**
 * Content for /internships. Kept out of the page so the page is layout only.
 * Icons are chosen by the components from `icon` keys, so this file stays
 * plain data that both server and client components can import.
 */

export type InternshipIconKey =
  | "ojt"
  | "project"
  | "mca"
  | "jobready"
  | "code"
  | "web"
  | "laptop"
  | "data"
  | "ai"
  | "cloud"
  | "iot";

export interface InternshipPath {
  id: string;
  name: string;
  /** Matches an option in InternshipInterestDialog's path list. */
  dialogPath: string;
  icon: InternshipIconKey;
  situation: string;
  bestFor: string;
  duration: string;
  outcome: string;
  includes: string[];
  recommended?: boolean;
}

/**
 * The four internship paths, named by the situation the visitor is in rather
 * than by how long they run.
 */
export const INTERNSHIP_PATHS: InternshipPath[] = [
  {
    id: "ojt",
    name: "Academic Internship / OJT",
    dialogPath: "Academic Internship / OJT (4–16 weeks)",
    icon: "ojt",
    situation: "My college needs internship hours",
    bestFor: "Diploma, BCA / BSc, B.E. / B.Tech",
    duration: "4–16 weeks",
    outcome: "Hours + mentor + project + logbook/report + certificate",
    includes: ["Mapped to your college's hours", "Daily or weekly logbook", "Mentor evaluation"],
  },
  {
    id: "skill",
    name: "3-Month Skill + Project",
    dialogPath: "3-Month Skill + Project Internship",
    icon: "project",
    situation: "I want skills and a portfolio",
    bestFor: "College students needing skills and a portfolio",
    duration: "12 weeks",
    outcome: "Job-relevant stack + capstone project",
    includes: ["One job-relevant stack", "Capstone on GitHub", "Certificate on completion"],
  },
  {
    id: "mca",
    name: "MCA Final-Semester Project",
    dialogPath: "MCA Final-Semester Internship / Project",
    icon: "mca",
    situation: "I'm in my MCA final semester",
    bestFor: "MCA students",
    duration: "3–4 months",
    outcome: "End-to-end SDLC project + report + viva",
    includes: ["Full SDLC project", "Report in your university format", "Viva preparation"],
  },
  {
    id: "jobready",
    name: "6-Month Job-Ready",
    dialogPath: "6-Month Job-Ready Internship",
    icon: "jobready",
    situation: "I want to be job-ready",
    bestFor: "Final-year students and graduates",
    duration: "6 months",
    outcome: "Deep specialisation + projects + placement preparation",
    includes: ["Deep specialisation track", "Industry-level projects", "Mock interviews + placement assistance"],
    recommended: true,
  },
];

/** What a student actually does, in the order it happens. */
export const INTERNSHIP_JOURNEY = [
  { title: "Orientation & setup", detail: "Technology orientation and environment setup" },
  { title: "Git & GitHub", detail: "From first commit to pull request" },
  { title: "Agile rhythm", detail: "Task tracking, stand-ups and sprints" },
  { title: "Coding practice", detail: "Coding, debugging and documentation habits" },
  { title: "Mini assignment", detail: "A warm-up build before the main project" },
  { title: "Industry project", detail: "An industry-style project, with live-project exposure where available" },
  { title: "Testing & quality", detail: "Testing and quality checks on your own work" },
  { title: "Deploy & demo", detail: "Deployment and a demo where the project allows it" },
  { title: "AI-assisted work", detail: "Responsible AI-assisted development and testing" },
] as const;

/** Documentation a college typically asks for. */
export const COLLEGE_DOCS = [
  "Internship offer / joining letter",
  "Program title, domain, dates and expected hours",
  "Named internship mentor or supervisor",
  "Attendance and engagement record",
  "Daily or weekly logbook",
  "Weekly progress review",
  "Project statement and objectives",
  "Project report template and guidance",
  "Mentor evaluation in your college's format where feasible",
  "Internship completion certificate",
  "Final presentation and viva support",
] as const;

/** What the student leaves with, for the job hunt rather than the college. */
export const CAREER_OUTCOMES = [
  "A GitHub profile and portfolio with the project in it",
  "A resume write-up of the project that survives questioning",
  "A LinkedIn project description",
  "A mock technical interview with feedback",
  "Presentation and communication practice",
  "A performance-based letter of recommendation",
  "Placement assistance on eligible programs",
] as const;

export const ELIGIBILITY = [
  "Currently pursuing or completed B.Tech/BCA/MCA/B.Sc (IT/CS) or Diploma",
  "Basic understanding of programming concepts",
  "Eagerness to learn and work on real projects",
  "Good communication skills",
  "Ability to commit full-time for the program duration",
] as const;

export const HOW_TO_APPLY = [
  { title: "Enquire", detail: "Fill out the enquiry form with your details" },
  { title: "Choose a track", detail: "Pick your preferred internship track (3-month or 6-month)" },
  { title: "Assessment", detail: "Attend a brief technical assessment" },
  { title: "Interview", detail: "A short conversation with our team leads" },
  { title: "Start", detail: "Begin your internship journey" },
] as const;

export interface InternshipProgram {
  id: string;
  title: string;
  duration: string;
  mode: string;
  skills: string[];
  description: string;
  icon: InternshipIconKey;
  track?: string;
}

export const THREE_MONTH_PROGRAMS: InternshipProgram[] = [
  {
    id: "prog-fundamentals",
    title: "Programming Fundamentals",
    duration: "3 Months",
    mode: "Hybrid",
    skills: ["C", "C++", "Python", "DSA Basics", "Problem Solving"],
    description:
      "Build a strong foundation in programming with C, C++, and Python. Learn data structures and algorithms to solve real-world problems.",
    icon: "code",
  },
  {
    id: "php-fullstack-ai",
    title: "PHP Full Stack + AI",
    duration: "3 Months",
    mode: "Hybrid",
    skills: ["PHP", "MySQL", "Laravel", "AI Integration", "REST APIs"],
    description:
      "Develop dynamic web applications with PHP and Laravel, integrated with AI capabilities for modern solutions.",
    icon: "web",
  },
  {
    id: "web-dev-ai",
    title: "Web Development + AI",
    duration: "3 Months",
    mode: "Hybrid",
    skills: ["HTML5", "CSS3", "JavaScript", "AI Tools", "Responsive Design"],
    description:
      "Master frontend web development and learn to integrate AI tools for enhanced user experiences and productivity.",
    icon: "laptop",
  },
  {
    id: "data-analytics-diploma",
    title: "Data Analytics",
    duration: "3 Months",
    mode: "Hybrid",
    skills: ["Python", "SQL", "Excel", "Power BI", "Data Visualization"],
    description:
      "Analyze real-world datasets, create insightful visualizations, and learn to make data-driven decisions.",
    icon: "data",
  },
  {
    id: "ai-ml-basics",
    title: "AI/ML Basics",
    duration: "3 Months",
    mode: "Hybrid",
    skills: ["Python", "Machine Learning", "Neural Networks", "AI Tools", "Projects"],
    description:
      "Get started with artificial intelligence and machine learning. Build foundational skills for the AI-driven future.",
    icon: "ai",
  },
];

export const SIX_MONTH_PROGRAMS: InternshipProgram[] = [
  {
    id: "java-fullstack-degree",
    title: "Java Full Stack Developer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["Spring Boot", "Microservices", "AI Integration", "Cloud", "DevOps"],
    description:
      "Become a job-ready Java Full Stack developer with expertise in Spring Boot, microservices architecture, AI integration, and cloud deployment.",
    icon: "code",
    track: "Full Stack",
  },
  {
    id: "dotnet-fullstack-degree",
    title: ".NET Full Stack Developer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["ASP.NET Core", "Microservices", "Cloud", "AI", "SQL Server"],
    description:
      "Master the Microsoft ecosystem with ASP.NET Core, build enterprise applications with AI capabilities and cloud deployment.",
    icon: "code",
    track: "Full Stack",
  },
  {
    id: "mern-degree",
    title: "MERN Stack Developer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["React", "Node.js", "MongoDB", "AI Integration", "DevOps"],
    description:
      "Build modern web applications with the MERN stack, integrated AI features, and DevOps practices for deployment.",
    icon: "web",
    track: "Full Stack",
  },
  {
    id: "python-fullstack-degree",
    title: "Python Full Stack Developer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["Django", "REST APIs", "AI/ML", "Cloud", "PostgreSQL"],
    description:
      "Develop scalable web applications with Django, integrate AI/ML capabilities, and deploy on cloud platforms.",
    icon: "code",
    track: "Full Stack",
  },
  {
    id: "ai-engineer",
    title: "AI Engineer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["Generative AI", "LLMs", "Prompt Engineering", "LangChain", "RAG"],
    description:
      "Specialize in cutting-edge AI technologies including Generative AI, Large Language Models, and building AI-powered applications.",
    icon: "ai",
    track: "AI & Data",
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["Python", "Machine Learning", "Deep Learning", "Statistics", "Visualization"],
    description:
      "Master data science with machine learning, statistical analysis, and advanced visualization techniques for actionable insights.",
    icon: "ai",
    track: "AI & Data",
  },
  {
    id: "data-engineer",
    title: "Data Engineer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["Apache Spark", "Kafka", "Airflow", "Data Pipelines", "Cloud"],
    description:
      "Build robust data pipelines and infrastructure using modern data engineering tools and cloud platforms.",
    icon: "data",
    track: "AI & Data",
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps Engineer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["AWS/Azure", "Docker", "Kubernetes", "CI/CD", "Terraform"],
    description:
      "Master cloud platforms and DevOps practices. Build, deploy, and manage applications at scale.",
    icon: "cloud",
    track: "Systems & Core",
  },
  {
    id: "iot-ai",
    title: "IoT + AI Engineer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["IoT Platforms", "Sensors", "Edge AI", "Python", "Cloud IoT"],
    description:
      "Combine IoT and AI to build intelligent connected systems. Work with sensors, edge computing, and cloud IoT platforms.",
    icon: "iot",
    track: "Systems & Core",
  },
  {
    id: "software-engineer",
    title: "Software Engineer",
    duration: "6 Months",
    mode: "Hybrid",
    skills: ["DSA", "System Design", "LLD/HLD", "Problem Solving", "Coding"],
    description:
      "Build strong software engineering fundamentals with DSA, system design, and coding practices for top tech companies.",
    icon: "code",
    track: "Systems & Core",
  },
];

/** Shown at the top of each programme tab — the old 3 vs 6 comparison. */
export const DURATION_SUMMARY = {
  three: {
    label: "3-Month Internship",
    tagline: "Foundation + exposure",
    points: [
      "Foundation skills building",
      "Industry exposure",
      "Live project experience",
      "Certificate on completion",
      "Basic placement support",
    ],
  },
  six: {
    label: "6-Month Internship",
    tagline: "Specialisation + industry projects + placement",
    points: [
      "Deep specialisation tracks",
      "Industry-level projects",
      "AI / Cloud integration skills",
      "Resume and interview preparation",
      "Placement assistance",
    ],
  },
} as const;
