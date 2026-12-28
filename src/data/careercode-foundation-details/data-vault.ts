import type { FoundationCourseDetail } from "@/data/careercode-foundations";

/** Detail page content: Data Vault (SQL, NoSQL & Modern Data Systems). */
export const dataVaultDetail: FoundationCourseDetail = {
  seo: {
    title: "Data Vault Course: SQL, MongoDB & NoSQL | CareerCode Pune",
    description:
      "A 3-month SQL, MongoDB and Redis course for engineering students, in Kothrud, Pune and live online. Full syllabus, projects, certificate and registration.",
  },
  byYear: [
    {
      year: "Second year",
      heading: "Build your database base early",
      body: "Take it alongside your college DBMS course. You go beyond definitions: you design a schema from business rules, write the SQL yourself and check every result against the data.",
    },
    {
      year: "Third year",
      heading: "Be ready before internship season",
      body: "Fix the gaps in joins, grouping, transactions and indexes that internship tests expose, and have three projects and a capstone on GitHub before you apply.",
    },
    {
      year: "Final year",
      heading: "Prepare for SQL and database rounds",
      body: "Interviews for developer, data and AI roles test SQL, data modelling and transactions. You get 100 exercises and three practical tests to practise on, with feedback on your work.",
    },
  ],
  sampleProgram: {
    phase: "Analytical SQL and reusable database logic",
    title: "A query you will write: the top three most-borrowed items in each department",
    code: [
      "WITH item_loans AS (",
      "    SELECT b.department_id, l.equipment_id, COUNT(*) AS loan_count",
      "    FROM loans AS l",
      "    JOIN borrowers AS b ON b.borrower_id = l.borrower_id",
      "    GROUP BY b.department_id, l.equipment_id",
      "),",
      "ranked AS (",
      "    SELECT department_id, equipment_id, loan_count,",
      "           DENSE_RANK() OVER (PARTITION BY department_id",
      "                              ORDER BY loan_count DESC) AS usage_rank",
      "    FROM item_loans",
      ")",
      "SELECT department_id, equipment_id, loan_count, usage_rank",
      "FROM ranked",
      "WHERE usage_rank <= 3",
      "ORDER BY department_id, usage_rank, equipment_id;",
    ].join("\n"),
    notes: [
      "The first CTE fixes what one row means, one item in one department, before anything is ranked. You learn to decide this before you write a query.",
      "DENSE_RANK gives tied items the same rank, so a department can return more than three rows. The course teaches you to resolve ties on purpose, not by accident.",
      "A window function keeps every row and adds a rank beside it. You will see why GROUP BY alone cannot answer a top-three question.",
    ],
  },
  glance: { practice: "100 exercises", projects: "3 mini projects and a capstone" },
  projectsIntro:
    "Every lab and project uses one campus equipment dataset, so you can compare how SQL, MongoDB and Redis handle the same data. You choose the capstone that matches your branch and publish it on your GitHub.",
  firstClass: "The first class begins with why applications need databases, so no database experience is needed.",
  about: [
    "Data Vault is the database course on the CareerCode Foundational Track. It builds the data skills that every application, report and AI model depends on: database design, SQL, data integrity, performance and choosing the right kind of storage for a problem.",
    "You start by turning business rules into an ER diagram and a normalised schema. You then learn SQL properly, from basic retrieval to joins, CTEs and window functions, and use transactions, indexes, permissions and backups to keep data correct and safe. From there you move to MongoDB, Redis and distributed data, connect databases to Python, and finish with warehousing, analytical files and preparing data for AI.",
    "About 70% of class time is hands-on practical work. You complete 100 exercises, build three mini projects and one capstone, and take three practical tests. The same course serves CSE, AI & DS and AI & ML students, and each branch picks a capstone suited to it.",
  ],
  outcomes: [
    "Explain what a DBMS does and how a relational database organises data",
    "Turn business rules into an ER diagram, keys, constraints and a normalised schema",
    "Write SQL for definitions, updates, joins, aggregations, CTEs and window functions",
    "Use transactions and constraints to keep data consistent during concurrent updates",
    "Read a basic query plan and weigh the benefits and costs of an index",
    "Model documents in MongoDB, run aggregation pipelines and choose embedding or referencing",
    "Explain when a key-value, graph, time-series or relational database suits a workload",
    "Connect an application to a database and validate incoming data",
    "Produce a repeatable report or feature table from validated data",
    "Set up least-privilege access, take backups and test a restore",
    "Explain design decisions, failures and trade-offs using evidence from a working project",
  ],
  audience: [
    "Second, third and final-year engineering students in Computer Engineering, CSE, AI & DS, AI & ML and IT",
    "Students who studied DBMS in college but cannot yet design a schema or write reporting queries on their own",
    "Students preparing for internships and placement interviews that test SQL and data modelling",
    "AI & DS and AI & ML students who want to prepare data correctly before analysing it or training models",
  ],
  prerequisites: [
    "Basic computer use and familiarity with spreadsheets",
    "No previous database experience is required",
    "Basic programming (variables, conditions, loops and functions) helps in the Python module; a guided notebook and starter code are provided",
  ],
  miniProjects: [
    { title: "Campus Asset Register", concepts: "ER diagram, schema, constraints, data dictionary, SQL queries" },
    { title: "Reliable Equipment Booking", concepts: "Transactions, rollback, indexes, read-only access, backup and restore" },
    { title: "Searchable Equipment Catalogue", concepts: "MongoDB documents, aggregation, Redis caching" },
  ],
  capstones: [
    { title: "Concurrent Equipment Booking Service (CSE)", concepts: "MySQL transactions, MongoDB specifications, concurrency tests" },
    { title: "Campus Usage and Maintenance Dashboard (AI & DS)", concepts: "Data grain, aggregation before joining, charts, data quality" },
    { title: "Equipment Demand Feature Pipeline (AI & ML)", concepts: "Historical features, future labels, leakage checks, chronological split" },
  ],
  capstoneDeliverables: [
    "Project question, intended user, ER diagram and document model",
    "Sample queries, data ownership and the reason for each storage choice",
    "A working import, a validation report and a repeatable setup",
    "Scripts, sample records and a README in a GitHub repository",
    "Acceptance test evidence and a short report",
    "A live demonstration, including one failure and the recovery from it",
  ],
  classFormat: [
    { activity: "Revision", detail: "A quick recap of the previous class" },
    { activity: "Concept", detail: "The new topic explained and demonstrated on the shared dataset" },
    { activity: "Guided work", detail: "You build the queries and models step by step, with help on the floor" },
    { activity: "Your turn", detail: "You practise independently on a new problem" },
    { activity: "Solution review", detail: "Common mistakes, better solutions and how to check the result" },
  ],
  included: [
    "100 exercises across SQL, MongoDB, Redis, Python and analytical data",
    "Three mini projects and one branch-specific capstone project",
    "Three independent practical tests and regular topic checks",
    "One shared campus equipment dataset used across every lab",
    "A guided Python notebook, starter code and a DuckDB example",
    "Local lab databases for every student, with no paid cloud accounts needed",
    "Git and GitHub, with your projects on your own GitHub profile",
    "Course completion certificate from Archer Infotech",
  ],
  certificate: {
    title: "Data Vault: SQL, NoSQL & Modern Data Systems – Foundation Level",
    criteria: [
      "At least 80% attendance",
      "At least 75 of the 100 exercises completed",
      "At least 60% overall assessment score",
      "At least 50% combined across the three practical tests",
      "A working capstone project, demonstrated and explained individually",
    ],
  },
  tools: [
    "MySQL 8.4",
    "MySQL Workbench or DBeaver",
    "MongoDB Community, Compass and mongosh",
    "Redis",
    "Python 3 with MySQL Connector/Python and PyMongo",
    "DuckDB and Parquet",
    "Git and GitHub",
  ],
  nextSteps: [
    "CSE: Java or Python backend development, APIs and ORM, then database performance and system design",
    "AI & DS: advanced SQL, Python analytics and dashboard design, then data engineering and cloud warehouses",
    "AI & ML: Python ML, applied statistics and feature engineering, then ML pipelines, vector search and MLOps",
  ],
  faqs: [
    {
      question: "I already studied DBMS in college. Is this course still useful?",
      answer:
        "Yes, for most students. College courses cover the theory; this course is built around designing schemas and writing queries yourself, with 100 exercises, three mini projects, a capstone and three practical tests. It also covers MongoDB, Redis, Python integration and analytical data, which most college syllabi do not.",
    },
    {
      question: "Do I need any programming or database experience?",
      answer:
        "No database experience is needed; the course starts from why applications need databases. Basic programming helps in the Python module, and a guided notebook and starter code are provided. If you cannot yet write a loop or a function, take Programming Foundations first.",
    },
    {
      question: "Is this the Data Vault 2.0 warehouse modelling method?",
      answer:
        "No. Data Vault is the name of the course. It covers database design, SQL, NoSQL and modern data systems; the specialised Data Vault 2.0 warehouse modelling method is not part of this foundation syllabus.",
    },
    {
      question: "Is the course online or in the classroom?",
      answer:
        "The course runs in hybrid mode only: classroom sessions at Kothrud, Pune together with live online sessions. Every student follows the same schedule, does the same exercises, projects and practical tests, and gets the same certificate.",
    },
    {
      question: "Will this course clash with my college timetable?",
      answer:
        "CareerCode batches are planned around college hours, with weekday and weekend options. Tell us your college and year when you register and the team will suggest a batch that fits.",
    },
    {
      question: "What is the fee?",
      answer:
        "The course fee is ₹7,500. It covers the full three-month course: classes, the 100 exercises, projects, practical tests, lab databases and the certificate.",
    },
    {
      question: "Do I get a certificate?",
      answer:
        "Yes. Students who meet the attendance, exercise, assessment, practical test and capstone criteria receive the Archer Infotech certificate in Data Vault: SQL, NoSQL & Modern Data Systems – Foundation Level.",
    },
    {
      question: "Does this course guarantee a job or an internship?",
      answer:
        "No. CareerCode is a training programme and does not promise placement. What it gives you is the database skills, project work and GitHub portfolio that internship and placement interviews look for.",
    },
  ],
};
