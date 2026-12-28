import type { FoundationCourseDetail } from "@/data/careercode-foundations";

/** Detail page content: Programming Foundations (C, C++, DSA). */
export const programmingFoundationsDetail: FoundationCourseDetail = {
  seo: {
    title: "Programming Foundations Course: C, C++ & DSA for Engineering Students | CareerCode Pune",
    description:
      "A 3-month C, C++, OOP and data structures course for second, third and final-year engineering students, in Kothrud, Pune and live online. Full syllabus, projects, certificate and registration.",
  },
  byYear: [
    {
      year: "Second year",
      heading: "Learn it properly the first time",
      body: "Take it alongside your college data structures course. You go beyond textbook programs: you solve problems you have not seen before, and you understand what your code does in memory.",
    },
    {
      year: "Third year",
      heading: "Be ready before internship season",
      body: "Fix the gaps in pointers, OOP and data structures that internship tests expose, and have three projects and a capstone on GitHub before you apply.",
    },
    {
      year: "Final year",
      heading: "Prepare for the coding round",
      body: "Placement coding rounds test logic, data structures and algorithms. You get 170 graded programs and timed contests to practise on, with feedback on every one.",
    },
  ],
  sampleProgram: {
    phase: "Data structures",
    title: "A program you will write: add a node to the front of a linked list",
    code: [
      "#include <stdlib.h>",
      "",
      "struct Node {",
      "    int data;",
      "    struct Node *next;",
      "};",
      "",
      "struct Node *push(struct Node *head, int value) {",
      "    struct Node *node = malloc(sizeof *node);",
      "    if (node == NULL)",
      "        return head;          /* out of memory: list unchanged */",
      "    node->data = value;",
      "    node->next = head;        /* new node points to old first node */",
      "    return node;              /* new node becomes the head */",
      "}",
    ].join("\n"),
    notes: [
      "malloc gives you memory on the heap, so the node still exists after push returns. You learn why in the memory phase.",
      "The NULL check is the kind of boundary case the course trains you to test for every time.",
      "Pushing to the front takes the same time however long the list is. You will prove that with complexity analysis.",
    ],
  },
  glance: { practice: "170 graded programs", projects: "3 mini projects and a capstone" },
  projectsIntro: "A mini project closes each of the C, advanced C and C++ phases. You choose the capstone and publish it on your GitHub.",
  firstClass: "The first class begins with how a program runs, so no experience is needed.",
  about: [
    "Programming Foundations is the first course on the CareerCode Foundational Track. It builds the skills every technology career depends on, whatever you specialise in later: programming logic, computational thinking, problem solving, memory management and algorithmic thinking.",
    "You start by turning problems into algorithms, flowcharts and pseudocode. You then learn C properly, including pointers, dynamic memory, structures and files. From there you move to C++, object-oriented programming and the Standard Template Library, and finish by implementing the core data structures and algorithms that technical interviews test.",
    "About 70% of class time is hands-on coding. You write 170 programs across the course, build three mini projects and one capstone, and take part in coding contests. Git, GitHub, debugging and responsible use of AI coding tools are taught along the way.",
  ],
  outcomes: [
    "Analyse a programming problem independently and convert it into an algorithm and pseudocode",
    "Write structured, well-organised C programs",
    "Understand pointers and manage memory safely",
    "Build object-oriented applications in C++",
    "Implement fundamental data structures from scratch",
    "Choose the right STL container for a problem",
    "Analyse basic time and space complexity",
    "Apply searching and sorting algorithms",
    "Solve easy and selected medium-level coding problems",
    "Debug logical and runtime errors with a debugger",
    "Use Git and GitHub for your projects",
    "Build and demonstrate console-based applications",
    "Use AI coding tools responsibly",
  ],
  audience: [
    "Second, third and final-year engineering students in Computer Engineering, CSE, AI & ML, AI & DS, IT and E&TC",
    "Students who studied C or C++ in college but cannot yet solve problems on their own",
    "Students preparing for internships, coding rounds and placement interviews",
    "BCA and B.Sc Computer Science students who want a strong programming base",
  ],
  prerequisites: [
    "Basic computer use",
    "School-level mathematics",
    "No prior programming experience is required",
  ],
  miniProjects: [
    { title: "Student Result Management System", concepts: "Arrays, strings, functions" },
    { title: "Employee Record Management System", concepts: "Structures, pointers, file handling" },
    { title: "Banking Management System", concepts: "Classes, inheritance, polymorphism, exceptions, file persistence" },
  ],
  capstones: [
    { title: "Library Management System", concepts: "OOP, files, searching, sorting" },
    { title: "Hospital Token Management System", concepts: "Queue, priority queue, OOP" },
    { title: "Student Placement Management System", concepts: "STL, sorting, filtering" },
    { title: "Inventory Management System", concepts: "Maps, files, classes" },
    { title: "Railway Reservation Simulation", concepts: "Linked list, queue" },
    { title: "Contact Management System", concepts: "Hashing, searching, files" },
    { title: "Text Editor Simulation", concepts: "Stack, undo and redo" },
    { title: "College Navigation System", concepts: "Graphs, BFS, DFS" },
    { title: "Online Examination System", concepts: "OOP, STL, file handling" },
    { title: "Expense Tracker", concepts: "Maps, vectors, sorting" },
    { title: "Browser History Simulator", concepts: "Stack, linked list" },
    { title: "Task Scheduling System", concepts: "Priority queue, heap" },
  ],
  capstoneDeliverables: [
    "Problem statement and functional requirements",
    "Algorithm and flowchart",
    "Data structure choice, with the reason for it",
    "Source code in a GitHub repository",
    "Test cases and time-complexity analysis",
    "Project documentation and a live demonstration",
  ],
  classFormat: [
    { activity: "Revision", detail: "A quick recap of the previous class" },
    { activity: "Concept", detail: "The new topic explained with examples" },
    { activity: "Live coding", detail: "The trainer writes and runs the code in front of you" },
    { activity: "Your turn", detail: "You code the problem yourself, with help on the floor" },
    { activity: "Debug & discuss", detail: "Common mistakes, better solutions and the day's assignment" },
  ],
  included: [
    "170 graded programming exercises, from basic to difficult",
    "Three mini projects and one capstone project",
    "Three coding contests and weekly topic tests",
    "Topic-wise digital notes and interview questions",
    "Weekly doubt-solving sessions",
    "Git and GitHub training, with your projects on your own GitHub profile",
    "AI-assisted programming sessions",
    "Individual performance reports",
    "A technical mock interview and a career guidance session",
    "Course completion certificate from Archer Infotech",
  ],
  certificate: {
    title: "Certificate in Programming Foundations — C, C++ and Data Structures & Algorithms",
    criteria: [
      "At least 80% attendance",
      "At least 75% of programming assignments completed",
      "At least 60% overall assessment score",
      "Capstone project submitted and demonstrated",
      "At least 50% in the independent final practical examination",
    ],
  },
  tools: ["GCC and G++", "VS Code", "Debugger (breakpoints, watches, call stack)", "Git and GitHub", "LeetCode, HackerRank, CodeChef, HackerEarth, Codeforces"],
  nextSteps: [
    "A second CareerCode foundation course: Python, Java or Data Vault (SQL & NoSQL)",
    "A CareerCode specialisation track: full stack, data science, AI & ML or backend",
    "Advanced DSA: dynamic programming, advanced graph algorithms, tries, segment trees and competitive programming",
  ],
  faqs: [
    {
      question: "I already studied C and C++ in college. Is this course still useful?",
      answer:
        "Yes, for most students. College courses cover the syntax; this course is built around solving problems on your own, with 170 programs, three mini projects, a capstone and coding contests. Students who already know the basics move faster through the early modules and spend more time on data structures and algorithms.",
    },
    {
      question: "I am in third or final year. Is it too late to take a foundation course?",
      answer:
        "No. Coding rounds in internship and placement drives test exactly these skills: logic, data structures and algorithms. Third and final-year students take this course to fix gaps before interviews, and then move to a specialisation track.",
    },
    {
      question: "Do I need any programming experience?",
      answer:
        "No. The course starts from computational thinking and how a program runs, so a complete beginner can follow it. You only need basic computer skills and school-level mathematics.",
    },
    {
      question: "Is the course online or in the classroom?",
      answer:
        "The course runs in hybrid mode only: classroom sessions at Kothrud, Pune together with live online sessions. Every student follows the same schedule, does the same exercises, projects and contests, and gets the same certificate.",
    },
    {
      question: "Will this course clash with my college timetable?",
      answer:
        "CareerCode batches are planned around college hours, with weekday and weekend options. Tell us your college and year when you register and the team will suggest a batch that fits.",
    },
    {
      question: "What is the fee?",
      answer:
        "The course fee is ₹7,500. It covers the full three-month course: classes, the 170 graded programs, projects, contests, notes and the certificate.",
    },
    {
      question: "Do I get a certificate?",
      answer:
        "Yes. Students who meet the attendance, assignment, assessment and capstone criteria receive the Archer Infotech Certificate in Programming Foundations — C, C++ and Data Structures & Algorithms.",
    },
    {
      question: "Does this course guarantee a job or an internship?",
      answer:
        "No. CareerCode is a training programme and does not promise placement. What it gives you is the programming ability, project work and GitHub portfolio that internship and placement interviews look for.",
    },
  ],
};
