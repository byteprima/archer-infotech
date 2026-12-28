import type { FoundationCourseDetail } from "@/data/careercode-foundations";

/** Detail page content: Python Programming Foundations for Computer Science. */
export const pythonCsDetail: FoundationCourseDetail = {
  seo: {
    title: "Python for Computer Science Course | CareerCode Pune",
    description:
      "A 3-month Python course for engineering students in Kothrud, Pune and live online: data structures, OOP, pytest, SQLite and web basics. Syllabus and fees.",
  },
  byYear: [
    {
      year: "Second year",
      heading: "Start with a language you will use every day",
      body: "The course is designed for second-year students. You learn to turn a problem into a tested Python program, and you build the base for later study in Python DSA, Django or FastAPI.",
    },
    {
      year: "Third year",
      heading: "Be ready before internship season",
      body: "Fill the gaps in data structures, OOP, SQL and testing that internship tasks expose, and have three mini projects and a tested capstone in Git before you apply.",
    },
    {
      year: "Final year",
      heading: "Show code that someone else can run",
      body: "Interviewers ask you to explain your project. You finish with an application that runs from a clean checkout, has a test suite and stores data in SQLite, and you can explain each design choice.",
    },
  ],
  sampleProgram: {
    phase: "Introductory data structures and algorithms",
    title: "A program you will write: binary search on a sorted list of equipment codes",
    code: [
      "def binary_search(items, target):",
      '    """Return the index of target in a sorted list, or -1."""',
      "    low, high = 0, len(items) - 1",
      "    while low <= high:",
      "        mid = (low + high) // 2",
      "        if items[mid] == target:",
      "            return mid",
      "        if items[mid] < target:",
      "            low = mid + 1        # target is in the right half",
      "        else:",
      "            high = mid - 1       # target is in the left half",
      "    return -1                    # not found",
      "",
      'codes = ["EQ101", "EQ204", "EQ317", "EQ450"]',
      'print(binary_search(codes, "EQ317"))   # prints 2',
    ].join("\n"),
    notes: [
      "Binary search only works on sorted input. You learn why, and what goes wrong when the list is not sorted.",
      "Each pass halves the range, so the search is O(log n). You compare it with linear search and with dictionary lookup.",
      "Returning -1 for a missing code is a boundary case. You write tests for the first item, the last item and an empty list.",
    ],
  },
  glance: { practice: "100 short exercises", projects: "3 mini projects and a capstone" },
  projectsIntro:
    "Three mini projects build on the campus equipment lending theme. The capstone grows across the course into a tested Python application that stores its data in SQLite.",
  firstClass: "The first class begins with how a Python program runs and your first commit to Git, so no experience is needed.",
  about: [
    "Python Programming Foundations for Computer Science is part of the CareerCode Foundational Track by Archer Infotech, Pune. It teaches you to turn a problem into a program, choose suitable algorithms and data structures, and build software that another person can run, test and maintain.",
    "You start with computational thinking, decisions, loops, strings and functions. You then work with Python collections, searching, sorting, stacks, queues and recursion, before moving to object-oriented design, generators and decorators. Later phases cover files and automation, pytest, SQL with SQLite, and how an HTTP request reaches a Python function through a web API.",
    "One theme connects the topics: a campus equipment lending system. You begin by deciding whether a laptop can be issued, and finish with an application that records loans, prevents double booking and stores data in SQLite. Most class time is guided coding, with 100 short exercises, three mini projects and a capstone. Git is used from the first week.",
  ],
  outcomes: [
    "Translate a problem statement into pseudocode, examples, functions and tests",
    "Write and debug Python programs using built-in types and standard library modules",
    "Choose a list, tuple, set, dictionary, stack or queue and explain the cost of common operations",
    "Implement and compare basic searching, sorting and recursive algorithms",
    "Design classes that enforce business rules and keep user interaction separate from storage",
    "Automate file processing with validation, error handling and logs",
    "Package a small application, track changes with Git and run automated tests",
    "Use SQL, constraints and transactions to keep data consistent in SQLite",
    "Read an HTTP request and connect an API endpoint to an existing Python function",
  ],
  audience: [
    "Second, third and final-year engineering students in Computer Science, Computer Engineering, CSE and IT",
    "Students who want a structured start in Python before Python DSA, Django, FastAPI or automation",
    "Students who know C or Java and want to compare Python references, iteration and collections with what they know",
    "BCA and B.Sc Computer Science students who want a strong Python base",
  ],
  prerequisites: [
    "Basic computer use",
    "School-level arithmetic and logical reasoning",
    "No previous programming language is required",
  ],
  miniProjects: [
    { title: "Library fine calculator", concepts: "Functions, dates, boundary testing, integer arithmetic" },
    { title: "Equipment waiting list", concepts: "Queues, duplicate checks, arrival order" },
    { title: "Inventory import utility", concepts: "CSV, JSON, validation, logging, argparse" },
  ],
  capstones: [
    {
      title: "Campus equipment lending system",
      concepts: "OOP, service and repository layers, pytest, SQL, SQLite transactions",
    },
  ],
  capstoneDeliverables: [
    "Class diagram and lending rules",
    "Source code in a Git repository, with a README and installation steps",
    "Dependency list, sample data and database schema",
    "Automated tests and instructions to run them",
    "A sample API request and a short explanation of one design decision",
    "A live demonstration, including one rule changed for a new requirement",
  ],
  classFormat: [
    { activity: "Revision", detail: "A quick recap of the previous class" },
    { activity: "Concept", detail: "The new topic explained and demonstrated" },
    { activity: "Guided coding", detail: "You code along with the trainer, step by step" },
    { activity: "Your turn", detail: "You solve a problem on your own, with help on the floor" },
    { activity: "Test & feedback", detail: "You test your code and go over mistakes and better solutions" },
  ],
  included: [
    "100 short programming exercises, from basics to SQLite and APIs",
    "Three mini projects and one capstone project",
    "Weekly checks and three independent practical tests",
    "Git and version control from the first week",
    "Automated testing with pytest",
    "A guided FastAPI lab and an introduction to Django",
    "Feedback on your code in every session",
    "Course completion certificate from Archer Infotech",
  ],
  certificate: {
    title: "Certificate in Python Programming Foundations for Computer Science",
    criteria: [
      "At least 80% attendance",
      "At least 75 exercises completed",
      "At least 60% overall assessment score",
      "At least 50% combined across the independent practical tests",
      "Capstone project completed and demonstrated",
    ],
  },
  tools: ["Python 3", "VS Code or PyCharm", "Git", "pytest", "SQLite", "FastAPI (guided lab)"],
  nextSteps: [
    "Python DSA, advanced SQL, Linux, HTML, CSS and JavaScript",
    "Backend development with Django or FastAPI, an ORM, REST APIs and testing",
    "Software testing, automation, or a separate AI and data science track",
  ],
  faqs: [
    {
      question: "I already know some Python. Is this course still useful?",
      answer:
        "Yes, for most students. Many students can write short scripts but not an application that is tested, stores data safely and can be changed without breaking. This course covers data structures, OOP, pytest, SQLite and web foundations, and you build a capstone that runs from a clean checkout.",
    },
    {
      question: "I am in third or final year. Is it too late to take a foundation course?",
      answer:
        "No. The course is designed for second year, but third and final-year students take it to fill gaps in Python, data structures, SQL and testing before internships and interviews, and then move to a specialisation track.",
    },
    {
      question: "Do I need any programming experience?",
      answer:
        "No. The course starts from how a Python program runs, so a complete beginner can follow it. You only need basic computer skills, school-level arithmetic and logical reasoning.",
    },
    {
      question: "Is the course online or in the classroom?",
      answer:
        "The course runs in hybrid mode only: classroom sessions at Kothrud, Pune together with live online sessions. Every student follows the same schedule, does the same exercises and projects, and gets the same certificate.",
    },
    {
      question: "Will this course clash with my college timetable?",
      answer:
        "CareerCode batches are planned around college hours, with weekday and weekend options. Tell us your college and year when you register and the team will suggest a batch that fits.",
    },
    {
      question: "What is the fee?",
      answer:
        "The course fee is ₹7,500. It covers the full three-month course: classes, the 100 exercises, projects, practical tests and the certificate.",
    },
    {
      question: "Do I get a certificate?",
      answer:
        "Yes. Students who meet the attendance, exercise, assessment and capstone criteria receive the Archer Infotech Certificate in Python Programming Foundations for Computer Science.",
    },
    {
      question: "Does this course guarantee a job or an internship?",
      answer:
        "No. CareerCode is a training programme and does not promise placement. What it gives you is the Python ability, project work and Git portfolio that internship and placement interviews look for.",
    },
  ],
};
