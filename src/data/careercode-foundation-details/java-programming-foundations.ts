import type { FoundationCourseDetail } from "@/data/careercode-foundations";

/** Detail page content: Java Programming Foundations (Core Java, OOP, SQL, JDBC). */
export const javaFoundationsDetail: FoundationCourseDetail = {
  seo: {
    title: "Java Foundations Course for Engineering Students, Pune",
    description:
      "A 3-month Core Java, OOP, SQL and JDBC course for engineering students in Kothrud, Pune and live online. Syllabus, projects, certificate and registration.",
  },
  byYear: [
    {
      year: "Second year",
      heading: "Start Java the right way",
      body: "Learn Java alongside your college subjects, from how a program runs to classes, collections and databases. You build one application in stages, so every topic has a clear purpose.",
    },
    {
      year: "Third year",
      heading: "Get ready for Spring Boot",
      body: "Frameworks are hard when the Java underneath is shaky. You learn interfaces, constructor injection, SQL and JDBC in plain Java first, so Spring Boot makes sense when you reach it.",
    },
    {
      year: "Final year",
      heading: "Fill the gaps before interviews",
      body: "Interviews for Java roles ask about OOP, collections, exceptions and SQL. You practise all of them on 100 exercises and a tested, database-backed capstone you can explain line by line.",
    },
  ],
  sampleProgram: {
    phase: "Classes, objects and domain modelling",
    title: "A program you will write: a course that protects its own seat count",
    code: [
      "public class Course {",
      "    private final int capacity;",
      "    private int enrolled;",
      "    public Course(int capacity) {",
      "        if (capacity < 0)",
      "            throw new IllegalArgumentException(\"Capacity cannot be negative\");",
      "        this.capacity = capacity;",
      "    }",
      "",
      "    public boolean enrol() {",
      "        if (enrolled >= capacity) return false;   // full: nothing changes",
      "        enrolled++;",
      "        return true;",
      "    }",
      "    public int availableSeats() { return capacity - enrolled; }",
      "}",
    ].join("\n"),
    notes: [
      "The fields are private, so no other class can push the seat count past capacity. This is encapsulation in practice.",
      "The constructor rejects an invalid capacity, so a Course object can never start in a broken state.",
      "A failed enrolment leaves the object unchanged. You will prove that with JUnit tests later in the course.",
    ],
  },
  glance: { practice: "100 short exercises", projects: "3 mini projects and a capstone" },
  projectsIntro: "Three mini projects build your skills step by step. Your capstone is a course registration system that you design, test and connect to a MySQL database.",
  firstClass: "The first class begins with an ungraded tracing exercise and your first Java program, so no experience is needed.",
  about: [
    "Java Programming Foundations is part of the CareerCode Foundational Track. It covers Core Java, object-oriented design, SQL and JDBC, and prepares you for Spring Boot and the Java frameworks you will meet next.",
    "You build a course registration application in stages. You begin with a console program, organise the business rules into Java classes, test those rules with JUnit and store registrations in a MySQL database. By the end you can explain how a request travels from an entry point through a service to a repository and back.",
    "Most class time is hands-on practical work. You complete 100 short exercises, three mini projects and one capstone, and take three independent practical tests. Git, Maven, debugging and automated testing are taught along the way, and the course closes with a guided Spring Boot demonstration.",
  ],
  outcomes: [
    "Compile, run, debug and test Java applications from an IDE and the command line",
    "Model a problem using classes, constructors, encapsulation, composition and interfaces",
    "Choose the right collection, define object equality and use generics, lambdas and streams",
    "Validate input, handle failures and manage files and database resources safely",
    "Build a Maven project, track changes with Git and run repeatable JUnit tests",
    "Design relational tables, write parameterised SQL and complete a multi-step JDBC transaction",
    "Separate presentation, business logic and persistence, and swap an implementation using constructor injection",
    "Map a business operation to an HTTP request, a JSON response and a suitable status code",
    "Explain which responsibilities Spring, Spring MVC and an ORM take over in a later project",
  ],
  audience: [
    "Second, third and final-year engineering students in Computer Engineering, CSE, IT, AI & ML and AI & DS",
    "Students who want to learn Java properly before moving to Spring Boot",
    "Students who know some C or C++ and want to move to Java and object-oriented design",
    "Students preparing for internships and interviews for Java developer roles",
  ],
  prerequisites: [
    "Basic computer use",
    "School-level mathematics",
    "No prior Java, C++ or SQL experience is required",
  ],
  miniProjects: [
    { title: "Student Result Analyser", concepts: "Arrays, strings, validation, boundary tests" },
    { title: "Course Catalogue and Waiting List", concepts: "Collections, generics, equality, ordering" },
    { title: "Enrolment Reporting Tool", concepts: "Files, dates, lambdas, streams, Optional" },
  ],
  capstones: [
    { title: "Course Registration System", concepts: "OOP, constructor injection, JUnit, SQL, JDBC, transactions" },
  ],
  capstoneDeliverables: [
    "Maven project with source code, tests and Git history",
    "Class diagram, database schema, setup SQL and sample records",
    "README with setup steps, build commands and test instructions",
    "Sample console session and a short API contract",
    "Evidence of a database rollback and the reason for one design decision",
    "A live demonstration, including a rule change you have not seen before",
  ],
  classFormat: [
    { activity: "Revision", detail: "A quick recap of the previous class" },
    { activity: "Concept", detail: "The new topic explained and demonstrated" },
    { activity: "Guided coding", detail: "You code along with the trainer, step by step" },
    { activity: "Your turn", detail: "You solve a problem independently, with help on the floor" },
    { activity: "Test & review", detail: "You test your code and review mistakes and better solutions" },
  ],
  included: [
    "100 short exercises, from basic Java to JDBC and HTTP",
    "Three mini projects and one capstone project",
    "Three independent practical tests and regular progress checks",
    "Starter projects and supplied JUnit tests to build on",
    "Git, Maven and JUnit training, with your work in your own repository",
    "SQL and MySQL practice on a dedicated practice database",
    "A guided Spring Boot bridge lab using your own service code",
    "Course completion certificate from Archer Infotech",
  ],
  certificate: {
    title: "Certificate in Java Programming Foundations",
    criteria: [
      "At least 80% attendance",
      "At least 75 of the 100 exercises completed",
      "At least 60% overall assessment score",
      "At least 50% combined across the three practical tests",
      "Capstone project completed and demonstrated",
    ],
  },
  tools: ["JDK 21", "IntelliJ IDEA or VS Code with Java support", "Maven", "Git", "JUnit Jupiter", "MySQL and MySQL Connector/J", "Postman or curl"],
  nextSteps: [
    "Java DSA, deeper SQL, web fundamentals and Spring Core",
    "Spring Boot, Spring MVC, REST services, JPA, Hibernate and integration testing",
    "A CareerCode specialisation track such as full stack or backend development",
  ],
  faqs: [
    {
      question: "I already studied Java or C++ in college. Is this course still useful?",
      answer:
        "Yes, for most students. College courses cover the syntax; this course is built around designing, testing and storing data for a real application. Students who know the basics work on extra test cases early on and spend more time on collections, JDBC and transactions.",
    },
    {
      question: "Why learn plain Java and JDBC before Spring Boot?",
      answer:
        "Spring Boot manages object creation, database access and request handling for you. If you have built those parts yourself in plain Java, you understand what the framework is doing and can debug it when something goes wrong.",
    },
    {
      question: "Do I need any programming experience?",
      answer:
        "No. The course starts with how a Java program is compiled and run, so a complete beginner can follow it. You only need basic computer skills and school-level mathematics.",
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
        "The course fee is ₹7,500. It covers the full three-month course: classes, the 100 exercises, projects, practical tests and the certificate.",
    },
    {
      question: "Do I get a certificate?",
      answer:
        "Yes. Students who meet the attendance, exercise, assessment and capstone criteria receive the Archer Infotech Certificate in Java Programming Foundations.",
    },
    {
      question: "Does this course guarantee a job or an internship?",
      answer:
        "No. CareerCode is a training programme and does not promise placement. What it gives you is the Java ability, project work and tested code that internship and placement interviews look for.",
    },
  ],
};
