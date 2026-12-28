import type { FoundationCourseDetail } from "@/data/careercode-foundations";

/** Detail page content: Python for Artificial Intelligence & Machine Learning. */
export const pythonAiMlDetail: FoundationCourseDetail = {
  seo: {
    title: "Python for AI & ML Course for Engineering Students | Pune",
    description:
      "A 3-month Python, search, maths and machine learning course for engineering students, in Kothrud, Pune and live online. Syllabus, projects and certificate.",
  },
  byYear: [
    {
      year: "Second year",
      heading: "Start AI the right way",
      body: "The course is built for second year. You learn Python from the beginning, then use it for search algorithms, the maths behind models and your first machine learning experiments, alongside your college subjects.",
    },
    {
      year: "Third year",
      heading: "Fill the gaps before electives",
      body: "Before machine learning and deep learning electives get harder, you learn how models are trained, split and evaluated fairly. You finish with three mini projects and a capstone you can show.",
    },
    {
      year: "Final year",
      heading: "Build a final project you can defend",
      body: "You learn to compare a model with a baseline, choose the right metric, explain its mistakes and reproduce your results. Those are the questions a project review and an interview panel ask.",
    },
  ],
  sampleProgram: {
    phase: "Classical AI and search",
    title: "A program you will write: find the shortest route through a grid with breadth-first search",
    code: [
      "from collections import deque",
      "def bfs(grid, start, goal):",
      "    queue, parent = deque([start]), {start: None}",
      "    while queue:",
      "        r, c = cell = queue.popleft()",
      "        if cell == goal:",
      "            path = []",
      "            while cell is not None:          # follow parent links back to start",
      "                path.append(cell)",
      "                cell = parent[cell]",
      "            return path[::-1]",
      "        for nxt in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):",
      "            if nxt not in parent and 0 <= nxt[0] < len(grid) and 0 <= nxt[1] < len(grid[0]) and grid[nxt[0]][nxt[1]] == 0:",
      "                parent[nxt] = cell",
      "                queue.append(nxt)",
      "    return None                              # no route: the goal is unreachable",
    ].join("\n"),
    notes: [
      "A queue explores cells in order of distance, so the first route that reaches the goal uses the fewest moves. You test a map where depth-first search returns a longer route.",
      "The parent dictionary does two jobs: it stops cells being visited twice and it lets you rebuild the route at the end.",
      "Returning None for an unreachable goal is one of the edge cases you test every time, along with blocked cells and a start equal to the goal.",
    ],
  },
  glance: { practice: "100 short exercises", projects: "3 mini projects and a capstone" },
  projectsIntro: "Mini projects close the Python, search and model evaluation phases. For the capstone you build and evaluate a handwritten digit recogniser, or choose one of the alternative topics.",
  firstClass: "The first class compares a hand-written rule, a search algorithm and a learned prediction, so no programming experience is needed.",
  about: [
    "Python for AI & ML is a course on the CareerCode Foundational Track by Archer Infotech, Pune. You learn when to write a rule, when to search through possible solutions and when to learn a pattern from examples, and you implement each approach in Python.",
    "You start with Python itself: control flow, collections, functions, files and tests. You then build rule-based programs and search algorithms such as breadth-first and depth-first search. From there you learn the vectors, statistics and probability behind models, prepare data without leaking test information, and train regression, classification and clustering models with scikit-learn. The course ends with how a simple neural network works and a handwritten digit recognition capstone.",
    "About 70% of class time is hands-on. You complete 100 short exercises, three mini projects, three independent practical tests and one capstone. Everything runs on a standard laptop, with Git, reproducible notebooks and responsible use of AI tools taught along the way.",
  ],
  outcomes: [
    "Write modular Python programs and test them with normal, boundary and invalid inputs",
    "Represent a problem using states, possible actions and a goal condition",
    "Implement breadth-first search and explain when it finds a shortest path",
    "Use vectors, matrices, probability and basic statistics to explain a model's behaviour",
    "Prepare features and labels without letting test data leak into training",
    "Train simple regression, classification and clustering models with scikit-learn",
    "Compare a model with a baseline, choose a suitable metric and investigate its mistakes",
    "Explain how a simple artificial neuron computes an output",
    "Deliver a reproducible project and describe its limits, risks and appropriate use",
  ],
  audience: [
    "Second, third and final-year engineering students in AI & ML, Computer Engineering, CSE, AI & DS and IT",
    "Students who want to understand how AI and machine learning work, not only call a library",
    "Students with no prior Python, C++ or machine learning experience",
    "Students who want a fair, reproducible AI project for their portfolio",
  ],
  prerequisites: [
    "Basic computer use",
    "Basic algebra, percentages and coordinate graphs",
    "No prior Python, C++ or machine learning experience is required",
  ],
  miniProjects: [
    { title: "Lab helpdesk assistant", concepts: "Rule-based AI, functions, tests" },
    { title: "Campus robot route planner", concepts: "Grids as graphs, BFS, DFS, A* as an extension" },
    { title: "Defect classification study", concepts: "Baselines, classifiers, confusion matrix, error analysis" },
  ],
  capstones: [
    { title: "Handwritten digit recognition", concepts: "KNN, decision tree, optional neural network, per-class recall" },
    { title: "Campus navigation", concepts: "BFS versus A*, path length, states explored" },
    { title: "Delivery time prediction", concepts: "Linear regression versus median prediction, MAE, residuals" },
    { title: "Synthetic manufacturing defects", concepts: "Logistic regression versus a decision tree, precision, recall" },
    { title: "Flower species recognition", concepts: "KNN versus a decision tree on the Iris dataset" },
    { title: "Equipment operating patterns", concepts: "K-means, feature choices, silhouette score" },
  ],
  capstoneDeliverables: [
    "Project question, intended user and data dictionary",
    "Baseline and evaluation plan",
    "Working prototype with validation results and error analysis",
    "Final evaluation on reserved test data",
    "Runnable code, README and dependency file",
    "Two-page report and a live demonstration",
  ],
  classFormat: [
    { activity: "Revision", detail: "A quick recap of the previous class" },
    { activity: "Concept", detail: "The new topic explained and demonstrated" },
    { activity: "Supervised coding", detail: "You code the problem with the trainer on hand to help" },
    { activity: "Your turn", detail: "Independent practice on a fresh problem" },
    { activity: "Test & feedback", detail: "Check your work against tests and discuss the results" },
  ],
  included: [
    "100 short practical exercises across Python, search, maths and machine learning",
    "Three mini projects and one capstone project",
    "Three independent practical tests and regular short checks",
    "Prepared datasets, maps and starter notebooks",
    "Git training, with a README and dependency file for every project",
    "Sessions on responsible AI and using AI assistance honestly",
    "Course completion certificate from Archer Infotech",
  ],
  certificate: {
    title: "Certificate in Python for Artificial Intelligence and Machine Learning – Foundation Level",
    criteria: [
      "At least 80% attendance",
      "At least 75 of the 100 exercises completed",
      "At least 60% overall assessment score",
      "At least 50% across the independent practical tests",
      "Capstone project submitted and demonstrated",
    ],
  },
  tools: [
    "Python 3, venv and pip",
    "VS Code and Jupyter",
    "NumPy and pandas",
    "Matplotlib (Seaborn optional)",
    "scikit-learn",
    "Git, README and requirements.txt",
  ],
  nextSteps: [
    "Python data structures and algorithms, SQL, probability, linear algebra and applied statistics",
    "Feature engineering, ensemble methods, optimisation and model selection",
    "Deep learning, with a choice of computer vision, NLP or intelligent systems",
    "A CareerCode specialisation track in AI & ML or data science",
  ],
  faqs: [
    {
      question: "Do I need to know Python or machine learning already?",
      answer:
        "No. The course starts with Python from the beginning and builds up to machine learning step by step. You need basic algebra, percentages, coordinate graphs and basic computer skills.",
    },
    {
      question: "Is this a data science course?",
      answer:
        "Not mainly. It gives extra time to algorithms, how models behave and how to evaluate them fairly. You learn enough data preparation and visualisation to support that work, but advanced SQL and business dashboards are not covered.",
    },
    {
      question: "Do I need a powerful laptop or a GPU?",
      answer:
        "No. Every exercise and project runs on a standard CPU-based laptop or desktop. You do not need a GPU or a paid AI service.",
    },
    {
      question: "Is the course online or in the classroom?",
      answer:
        "The course runs in hybrid mode only: classroom sessions at Kothrud, Pune together with live online sessions. Every student follows the same schedule, does the same exercises, projects and tests, and gets the same certificate.",
    },
    {
      question: "What is the fee?",
      answer:
        "The course fee is ₹7,500. It covers the full three-month course: classes, the 100 exercises, projects, practical tests, starter notebooks and the certificate.",
    },
    {
      question: "Can I use ChatGPT or other AI tools during the course?",
      answer:
        "Yes, for test ideas and explanations, as long as you check the results and say where you used them. At least one practical test is done without AI assistance, and private data and assessment answers stay out of external tools.",
    },
    {
      question: "Do I get a certificate?",
      answer:
        "Yes. Students who meet the attendance, exercise, assessment, practical test and capstone criteria receive the Archer Infotech Certificate in Python for Artificial Intelligence and Machine Learning – Foundation Level.",
    },
    {
      question: "Does this course guarantee a job or an internship?",
      answer:
        "No. CareerCode is a training programme and does not promise placement. What it gives you is a working understanding of AI and machine learning, project work and a reproducible portfolio that internship interviews look for.",
    },
  ],
};
