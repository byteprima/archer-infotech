import type { FoundationCourseDetail } from "@/data/careercode-foundations";

/** Detail page content: Python for AI & Data Science. */
export const pythonAiDsDetail: FoundationCourseDetail = {
  seo: {
    title: "Python for AI & Data Science Course in Pune | CareerCode",
    description:
      "A 3-month Python, pandas, statistics, SQL and first AI models course for engineering students, in Kothrud, Pune and live online. Syllabus, projects, fee.",
  },
  byYear: [
    {
      year: "Second year",
      heading: "Build the base for data and AI subjects",
      body: "The course is planned for second year. You learn Python, data handling, statistics and basic models before your college AI and data science subjects need them, using one dataset from start to finish.",
    },
    {
      year: "Third year",
      heading: "Be ready before internship season",
      body: "Fill the gaps in Python, pandas, SQL and statistics that data internship tests expose, and have three mini projects and a capstone in a Git repository before you apply.",
    },
    {
      year: "Final year",
      heading: "Explain your analysis in interviews",
      body: "Data roles ask you to clean a table, write a query and defend a result. You practise exactly that, with 100 short exercises, three practical tests and a capstone you present yourself.",
    },
  ],
  sampleProgram: {
    phase: "Data cleaning with pandas",
    title: "A program you will write: clean a sales file and account for every row",
    code: [
      "import pandas as pd",
      "",
      'sales = pd.read_csv("canteen_sales.csv")',
      'sales["date"] = pd.to_datetime(sales["date"], errors="coerce")',
      'sales["units_sold"] = pd.to_numeric(sales["units_sold"], errors="coerce")',
      "",
      '# invalid: unreadable date, missing or negative quantity',
      'bad = sales["date"].isna() | sales["units_sold"].isna() | (sales["units_sold"] < 0)',
      "valid = sales[~bad]",
      'dupes = valid.duplicated(subset=["date", "item"])',
      "clean = valid[~dupes]",
      "",
      'print(f"in: {len(sales)}  kept: {len(clean)}  rejected: {bad.sum()}  duplicates: {dupes.sum()}")',
      'print(clean.groupby("item")["units_sold"].sum().sort_values(ascending=False))',
    ].join("\n"),
    notes: [
      "errors=\"coerce\" turns values that cannot be read into missing values instead of stopping the program, so you can count and report them.",
      "Rows in always equals kept plus rejected plus duplicates. Reconciling row counts like this is a habit the course asks for in every cleaning task.",
      "groupby and sum replace the loops you wrote by hand in the first phase, so you can compare the plain Python and pandas versions of the same answer.",
    ],
  },
  glance: { practice: "100 short exercises", projects: "3 mini projects and a capstone" },
  projectsIntro: "Each mini project uses the same campus canteen sales data, first in plain Python, then pandas, then SQL. The capstone asks you to predict next-day demand and explain where that prediction could fail.",
  firstClass: "The first class begins with turning a question into an algorithm, so no Python experience is needed.",
  about: [
    "Python for AI & Data Science is a course on the CareerCode Foundational Track. It teaches you to turn a question into a small, reproducible data investigation: inspect raw records, fix data quality problems, calculate statistics, chart patterns and test a simple prediction.",
    "You start with Python itself: data types, conditions, loops, strings, collections, functions and debugging. You then work with real files, NumPy arrays and pandas tables, learn statistics and probability, build charts with Matplotlib and Seaborn, and query an SQLite database from Python. The course ends with your first regression and classification models in scikit-learn and a capstone project.",
    "Most class time is practical work. You complete 100 short exercises, three mini projects, three practical tests and one capstone, all built around one campus canteen dataset so you can see how your early Python solutions compare with later pandas and machine learning ones. A standard laptop is enough: no GPU or paid API is needed.",
  ],
  outcomes: [
    "Write, test and debug Python programs using functions and built-in collections",
    "Load CSV, JSON and SQLite data and check column meanings, types and units",
    "Use NumPy arrays for numerical work and explain array shapes",
    "Clean and combine tables with pandas while recording every change",
    "Choose a useful statistic or chart and explain the effect of outliers, missing data and sampling",
    "Tell description, prediction and causal claims apart",
    "Write SQL queries with joins and grouping, and check the totals in pandas",
    "Train and evaluate simple regression and classification models against a baseline",
    "Recognise data leakage, unsuitable metrics, privacy concerns and limitations",
    "Use Git and a README to keep your work reproducible",
    "Use AI tools to suggest tests or explain errors, and check what they tell you",
    "Submit a reproducible project and explain your results",
  ],
  audience: [
    "Second, third and final-year engineering students in AI & Data Science, Computer Engineering, CSE and IT",
    "Students who want a practical start in data science and AI before their college subjects cover it",
    "Students who know some programming but have not yet worked with real, messy data",
    "Students preparing for data analytics and data science internships and interviews",
  ],
  prerequisites: [
    "Basic computer use",
    "School-level mathematics: percentages, algebra, averages and reading graphs",
    "No prior Python or machine learning experience is required",
  ],
  miniProjects: [
    { title: "Canteen Sales Analyser", concepts: "Plain Python, collections, functions, testing" },
    { title: "Data Quality Audit", concepts: "pandas cleaning, merging, data dictionary" },
    { title: "Product Performance Report", concepts: "SQL, joins, grouping, charts" },
  ],
  capstones: [
    { title: "Campus Canteen Demand Planning", concepts: "Linear regression, median baseline, MAE" },
    { title: "Campus Library Circulation", concepts: "Predict daily issue counts, MAE" },
    { title: "Bicycle Rental Demand", concepts: "Predict hourly rentals, MAE" },
    { title: "Building Electricity Use", concepts: "Predict next-day consumption in kWh" },
    { title: "Retail Inventory Alerts", concepts: "Threshold classification, precision and recall" },
    { title: "Public Transport Delays", concepts: "Classification, confusion matrix, recall" },
    { title: "Flower Species Classification", concepts: "Decision tree, per-class results" },
  ],
  capstoneDeliverables: [
    "Problem statement, intended user and dataset description",
    "README with setup and run instructions, data source and permitted use",
    "Data dictionary and a reproducible cleaning script or notebook",
    "At least three charts with written interpretations",
    "Baseline, one model, an evaluation metric and error analysis",
    "One-page decision report with limitations and a proposed next step",
    "Git repository, presentation and a live demonstration",
  ],
  classFormat: [
    { activity: "Revision", detail: "A quick recap of the previous class" },
    { activity: "Concept", detail: "The new topic explained and demonstrated" },
    { activity: "Supervised coding", detail: "You work through the problem in the notebook, with help on the floor" },
    { activity: "Your turn", detail: "You solve a related problem on your own" },
    { activity: "Test & feedback", detail: "Check your results, discuss mistakes and get feedback" },
  ],
  included: [
    "100 short exercises, from Python basics to model evaluation",
    "Three mini projects and one capstone project",
    "Three practical tests and weekly checks",
    "Practice datasets: a clean file, a messy file, a product catalogue and an SQLite database",
    "Git training, with your projects in your own repository",
    "A session on using AI tools responsibly",
    "Runs on a standard laptop, with no GPU or paid API needed",
    "Course completion certificate from Archer Infotech",
  ],
  certificate: {
    title: "Certificate in Python for AI & Data Science – Foundation Level",
    criteria: [
      "At least 80% attendance",
      "At least 75 of the 100 exercises completed",
      "At least 60% overall assessment score",
      "At least 50% combined across the three practical tests",
      "Capstone project completed and demonstrated",
    ],
  },
  tools: [
    "Python 3",
    "VS Code and Jupyter",
    "venv and pip",
    "NumPy and pandas",
    "Matplotlib and Seaborn",
    "SQLite",
    "scikit-learn",
    "Git and GitHub",
  ],
  nextSteps: [
    "Applied statistics, advanced SQL, Python DSA and dashboard development",
    "Machine learning: feature engineering, cross-validation and model selection",
    "A specialisation in data engineering, deep learning, NLP or computer vision",
  ],
  faqs: [
    {
      question: "Do I need to know Python or machine learning already?",
      answer:
        "No. The course starts from turning a question into an algorithm and from Python's basic data types. You only need basic computer skills and school-level mathematics: percentages, algebra, averages and reading graphs.",
    },
    {
      question: "I am in third or final year. Is it too late to take this course?",
      answer:
        "No. Data internships and interviews test exactly these skills: cleaning data, writing queries, reading statistics and judging a model. Third and final-year students take this course to fix gaps and build project work before they apply.",
    },
    {
      question: "Do I need a powerful laptop or a GPU?",
      answer:
        "No. Everything runs on a standard laptop or lab computer. The course uses free tools such as Python, pandas, SQLite and scikit-learn, and needs no GPU or paid API.",
    },
    {
      question: "Is the course online or in the classroom?",
      answer:
        "The course runs in hybrid mode only: classroom sessions at Kothrud, Pune together with live online sessions. Every student follows the same schedule, does the same exercises, projects and tests, and gets the same certificate.",
    },
    {
      question: "Will this course clash with my college timetable?",
      answer:
        "CareerCode batches are planned around college hours, with weekday and weekend options. Tell us your college and year when you register and the team will suggest a batch that fits.",
    },
    {
      question: "What is the fee?",
      answer:
        "The course fee is ₹7,500. It covers the full three-month course: classes, the 100 exercises, practice datasets, projects, tests and the certificate.",
    },
    {
      question: "Do I get a certificate?",
      answer:
        "Yes. Students who meet the attendance, exercise, assessment, practical test and capstone criteria receive the Archer Infotech Certificate in Python for AI & Data Science – Foundation Level.",
    },
    {
      question: "Does this course guarantee a job or an internship?",
      answer:
        "No. CareerCode is a training programme and does not promise placement. What it gives you is the Python, data and modelling skills, project work and portfolio that internship and placement interviews look for.",
    },
  ],
};
