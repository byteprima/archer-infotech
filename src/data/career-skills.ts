/**
 * Career & Employability Skills — the single editable source for the two
 * standalone courses in this category.
 *
 *   aptitude-reasoning     Quantitative Aptitude & Logical Reasoning   100 h · 14 modules
 *   english-communication  Spoken English & Professional Communication  80 h · 14 modules
 *
 * Source documents: the owner's curriculum files
 * "02_Aptitude_and_Reasoning_Curriculum.md" and
 * "03_English_and_Communication_Curriculum.md" (Obsidian vault "Online
 * lectures", New Courses-Archer/Apti-Communication), imported by hand on
 * 2026-12-27. Edit THIS file from now on — the course page, the catalogue
 * entry in courses.ts (modules, FAQs, prerequisites), the JSON-LD and the
 * downloadable syllabus are all derived from it, so there is no second copy
 * to keep in step.
 *
 * Rules carried over from the brief:
 *  - Every module keeps its hours; totals and counts are DERIVED, never typed.
 *    `career-skills.test.ts` fails if a course stops adding up (100 / 80 h,
 *    14 consecutive modules, rubric = 100%).
 *  - Sample timetables are illustrative. Proposed activities are not claims
 *    about past results.
 *  - External references are curriculum background only. Nothing here
 *    implies employer, TCS, AMCAT, British Council or CEFR endorsement.
 *  - No fees, batch dates, delivery modes, trainers, ratings or placement
 *    figures until the owner confirms them. The page falls back to
 *    "Enquire about fees and upcoming batches".
 */

export type CareerSkillsCourseId = "aptitude-reasoning" | "english-communication";

export interface CareerSkillsModule {
  /** 1-based, consecutive. Rendered as "Module 01". */
  position: number;
  title: string;
  hours: number;
  topics: string[];
  /** The module's practical task, from the curriculum's "Practice." line. */
  practice: string;
  /** Optional hour-by-hour split (Module 14 in both courses). */
  split?: { label: string; detail: string }[];
}

export interface CareerSkillsAssessmentRow {
  component: string;
  weight: number;
  evidence: string;
}

export interface CareerSkillsFaq {
  question: string;
  answer: string;
}

export interface CareerSkillsReference {
  label: string;
  href: string;
  note: string;
}

export interface CareerSkillsCourse {
  id: CareerSkillsCourseId;
  slug: string;
  /** Catalogue title and structured-data name. */
  title: string;
  shortTitle: string;
  seoTitle: string;
  h1: string;
  /** Small line above the H1 carrying the phrase people actually search for. */
  kicker: string;
  metaDescription: string;
  /** Hero paragraph. */
  hero: string;
  /** Short line for cards. */
  cardLine: string;
  overview: string;
  levelLabel: string;
  sampleTimetable: string;
  sessionFlow: string[];
  prerequisites: string[];
  audience: { title: string; detail: string }[];
  notFor: string;
  outcomes: string[];
  modules: CareerSkillsModule[];
  assessment: {
    heading: string;
    columnLabel: string;
    evidenceLabel: string;
    rows: CareerSkillsAssessmentRow[];
    footnote: string;
    notes: string[];
  };
  portfolio: string[];
  faqs: CareerSkillsFaq[];
  references: CareerSkillsReference[];
  referencesNote: string;
  disclaimer: string;
  /** Technical courses this pairs naturally with (courses.ts slugs). */
  relatedSlugs: string[];
  companion: CareerSkillsCourseId;
}

export const CAREER_SKILLS_CATEGORY = {
  slug: "career-employability-skills",
  name: "Career & Employability Skills",
} as const;

const aptitude: CareerSkillsCourse = {
  id: "aptitude-reasoning",
  slug: "aptitude-and-reasoning-training-in-pune",
  title: "Quantitative Aptitude & Logical Reasoning",
  shortTitle: "Aptitude & Reasoning",
  seoTitle: "Aptitude & Reasoning Course in Pune for TCS NQT, AMCAT",
  h1: "Quantitative Aptitude & Logical Reasoning Course in Pune",
  kicker: "Placement aptitude training for TCS NQT, AMCAT and campus tests",
  metaDescription:
    "Explore 100 hours of quantitative aptitude, logical reasoning and data interpretation with worked examples and timed placement practice at Archer Infotech.",
  hero:
    "Learn to choose a solution method, check your calculations and solve placement questions under time pressure. Practise arithmetic, data interpretation and reasoning across 14 modules.",
  cardLine: "100 hours of arithmetic, data interpretation and reasoning with timed placement practice",
  overview:
    "Learn to turn word problems into equations, interpret data and test logical conclusions under time pressure. Work through numerical and visual problems, compare solution methods and review errors after timed practice. The course focuses on the quantitative and reasoning sections of placement tests. English verbal ability is covered in the companion communication course.",
  levelLabel: "Foundation to advanced practice",
  sampleTimetable: "10 weeks of five two-hour sessions",
  sessionFlow: ["Worked example", "Independent practice", "Timed set", "Error review"],
  prerequisites: [
    "Add, subtract, multiply and divide whole numbers",
    "No programming experience needed",
    "A short diagnostic identifies topics that need extra practice",
  ],
  audience: [
    { title: "College students", detail: "Preparing for campus placement drives and their first aptitude round." },
    { title: "Diploma and degree holders", detail: "Applying to companies that screen with a quantitative and reasoning test." },
    { title: "Fresh graduates", detail: "Off-campus applicants who want timed, reviewed practice instead of random question banks." },
    { title: "Recruitment test applicants", detail: "Anyone facing an assessment with numerical, data interpretation and reasoning sections." },
  ],
  notFor:
    "This course does not teach English verbal ability, programming or a specific employer's test. Verbal ability is in the companion Spoken English & Professional Communication course.",
  outcomes: [
    "Estimate an answer, select a suitable calculation method and check units.",
    "Translate a situation into a ratio, equation, rate or counting problem.",
    "Compare charts using the correct base value, period and scale.",
    "Derive and defend a conclusion from stated conditions.",
    "Decide which questions to attempt, skip or revisit under a time limit.",
    "Diagnose errors and build a targeted revision plan.",
  ],
  modules: [
    {
      position: 1,
      title: "Number systems and calculation skills",
      hours: 8,
      topics: [
        "Classify natural numbers, integers and rational numbers. Compare signed values and locate them on a number line.",
        "Use prime factorisation, divisibility tests, factors, multiples, HCF, LCM, remainders and unit-digit cycles.",
        "Convert fractions, decimals and percentages. Simplify expressions using order of operations, powers, roots, indices and simple surds.",
        "Estimate products, round sensibly and use mental arithmetic to eliminate impossible answers.",
      ],
      practice:
        "Complete a baseline test, then solve a recurring timetable problem using LCM and a grouping problem using HCF. Explain why the methods differ.",
    },
    {
      position: 2,
      title: "Percentages, ratios and proportions",
      hours: 8,
      topics: [
        "Identify the reference quantity, reverse a percentage change and distinguish percentages from percentage points.",
        "Calculate successive increases and decreases using multipliers.",
        "Simplify, combine and divide quantities in ratios. Solve direct and inverse proportion problems.",
        "Compare growth rates and allocate partnership shares using capital and time.",
      ],
      practice:
        "Compare two department pass rates with different cohort sizes. Recalculate the combined rate from counts and explain why a simple average can mislead.",
    },
    {
      position: 3,
      title: "Commercial arithmetic",
      hours: 8,
      topics: [
        "Distinguish cost, marked and selling prices. Calculate profit, loss, margins and successive discounts.",
        "Recover the original price from a discounted amount and compare equivalent offers.",
        "Model simple and compound interest, compounding periods, growth and depreciation.",
        "Read a stated instalment schedule and compare total amounts in classroom problems.",
      ],
      practice:
        "Compare a single 30% discount with successive discounts of 20% and 10%. Show the difference on a ₹2,000 list price.",
    },
    {
      position: 4,
      title: "Averages, ages and mixtures",
      hours: 6,
      topics: [
        "Recover totals from averages and calculate the effect of adding, removing or replacing observations.",
        "Use weighted means for batches of different sizes.",
        "Convert present, past and future ages into equations and check the time reference.",
        "Solve concentration, alligation and repeated replacement problems using conservation of quantity.",
      ],
      practice:
        "Combine two batches with different average scores. Solve a mixture problem using both a weighted equation and alligation.",
    },
    {
      position: 5,
      title: "Time, work and efficiency",
      hours: 6,
      topics: [
        "Express work as a rate and combine individual rates.",
        "Compare efficiency, team size, hours per day and days required under stated assumptions.",
        "Solve alternate shifts, delayed starts, partial work, wages and changing team composition.",
        "Treat pipes, outlets and leaks as positive or negative rates.",
      ],
      practice:
        "Draw a work timeline for two teams that start at different times. Check the answer by adding the work completed in each interval.",
    },
    {
      position: 6,
      title: "Speed, time and distance",
      hours: 7,
      topics: [
        "Convert km/h and m/s. Calculate average speed from total distance and elapsed time.",
        "Compare equal-distance and equal-time journeys.",
        "Use relative speed for overtaking, approaching vehicles, trains crossing platforms and meeting points.",
        "Solve boats and streams, races, circular tracks, stoppages and delayed departures.",
      ],
      practice:
        "Find the meeting point of two vehicles with different departure times. Verify it on a distance–time sketch.",
    },
    {
      position: 7,
      title: "Algebra, geometry and mensuration",
      hours: 8,
      topics: [
        "Simplify algebraic identities and translate verbal conditions into linear or simultaneous equations.",
        "Solve basic quadratics, inequalities and arithmetic or geometric sequences.",
        "Read coordinates, calculate simple distances and apply angle, triangle, quadrilateral and circle properties.",
        "Calculate perimeter, area, surface area and volume. Convert units and examine the effect of scaling dimensions.",
      ],
      practice:
        "Model a rectangular floor from its perimeter and side ratio. Estimate tile count and distinguish the area needed from the boundary length.",
    },
    {
      position: 8,
      title: "Counting and probability",
      hours: 6,
      topics: [
        "Use the addition and multiplication principles, factorial notation and systematic listing.",
        "Distinguish arrangements from selections. Handle repeated items and simple restrictions.",
        "Build a sample space, use complementary events and distinguish mutually exclusive and independent events.",
        "Compare sampling with and without replacement. Introduce conditional probability through tables.",
      ],
      practice:
        "Count committees and ordered officer roles from the same group. Explain how the sample space changes after a first selection.",
    },
    {
      position: 9,
      title: "Statistics and data interpretation",
      hours: 9,
      topics: [
        "Compute mean, median, mode, range and simple measures of spread. Interpret the effect of outliers.",
        "Read tables, line charts, bar charts, pie charts and mixed displays. Inspect labels, scales, totals and time periods.",
        "Solve caselets, missing-value problems, weighted comparisons and percentage-change questions.",
        "Evaluate data sufficiency using each statement independently and then together.",
      ],
      practice:
        "Analyse a fictional three-year recruitment dataset. Compute shortlisting rates, compare changes and identify two claims the data cannot support.",
    },
    {
      position: 10,
      title: "Patterns and logical relationships",
      hours: 8,
      topics: [
        "Identify numerical and alphabetic progressions, alternating rules, analogies and classifications.",
        "Decode letter shifts, position mappings and symbol substitutions.",
        "Represent direction, distance, family relationships, ranks and ordering with diagrams.",
        "Apply clock angles, calendar cycles and defined mathematical operations.",
      ],
      practice:
        "Solve a mixed set using a direction diagram, relationship tree and rank table. Identify any question that admits multiple answers.",
    },
    {
      position: 11,
      title: "Analytical puzzles and arrangements",
      hours: 8,
      topics: [
        "Translate constraints into symbols and distinguish mandatory conditions from possibilities.",
        "Construct linear and circular seating plans with inward and outward facing positions.",
        "Solve floor assignments, scheduling, grouping, selection, distribution and multi-attribute matching.",
        "Trace input–output rules. Split difficult puzzles into cases, reject contradictions and test uniqueness.",
      ],
      practice:
        "Arrange five interviews across available slots under precedence and exclusion rules. Provide one valid timetable and prove whether another is possible.",
    },
    {
      position: 12,
      title: "Critical and deductive reasoning",
      hours: 6,
      topics: [
        "Separate facts, opinions, assumptions, arguments, inferences and conclusions.",
        "Use syllogisms, set relationships, Venn diagrams and conditional statements.",
        "Distinguish necessary from sufficient conditions. Test conclusions with counterexamples.",
        "Evaluate cause-and-effect claims, proposed actions and decisions under stated constraints.",
      ],
      practice:
        "For each conclusion in a short workplace case, label it as required, possible or contradicted. Justify every decision using the given facts.",
    },
    {
      position: 13,
      title: "Non-verbal and spatial reasoning",
      hours: 4,
      topics: [
        "Compare rotations, reflections, shape counts and figure sequences.",
        "Recognise figure analogies, embedded patterns and odd figures.",
        "Trace paper folds, cuts and mirror or water images.",
        "Match cubes to nets and determine possible opposite or adjacent dice faces.",
      ],
      practice:
        "Predict the result of folding a printed net. Verify with a paper model and describe which faces share an edge.",
    },
    {
      position: 14,
      title: "Placement assessments and strategy",
      hours: 8,
      topics: [
        "Read instructions, marking rules, section locks, navigation and calculator policies, and compare publicly documented test formats.",
        "Complete timed numerical and reasoning sections and review question selection.",
        "Work through advanced mixed problems and choose efficient approaches.",
        "Complete a fresh final assessment and review the official course answer key.",
        "Compare baseline and final performance and prepare a two-week revision plan.",
      ],
      split: [
        { label: "1 hour", detail: "Instructions, marking rules, section locks, navigation and calculator policies; publicly documented test formats" },
        { label: "2 hours", detail: "Timed numerical and reasoning sections, then a review of question selection" },
        { label: "2 hours", detail: "Advanced mixed problems and efficient approaches" },
        { label: "2 hours", detail: "A fresh final assessment and a review of the course answer key" },
        { label: "1 hour", detail: "Baseline versus final comparison and a two-week revision plan" },
      ],
      practice:
        "Submit a scorecard and a corrected solution for each recurring error type. Employer assessment formats can change, so use original practice questions and check the relevant hiring notice.",
    },
  ],
  assessment: {
    heading: "How your work is assessed",
    columnLabel: "Component",
    evidenceLabel: "Evidence",
    rows: [
      { component: "Topic checks", weight: 20, evidence: "Correct methods, calculations and units" },
      { component: "Timed sectional assessments", weight: 25, evidence: "Numerical and reasoning scores reported separately" },
      { component: "Data and puzzle assignment", weight: 15, evidence: "Interpretation, complete constraints and justified conclusions" },
      { component: "Final mixed assessment", weight: 40, evidence: "Independent performance on unseen questions" },
    ],
    footnote: "The baseline diagnostic is ungraded.",
    notes: [
      "Entry and exit tests are comparable but use different questions.",
      "For each topic we record attempted, correct, incorrect and skipped questions and the time taken.",
      "Accuracy is correct ÷ attempted. Coverage is attempted ÷ total. If nothing was attempted, accuracy is reported as unavailable rather than zero.",
      "Suggested exit paper: 40 original questions in 60 minutes (16 quantitative, 8 data interpretation, 16 reasoning), one mark per correct answer, no negative marking. This is an internal format, not an employer's test.",
    ],
  },
  portfolio: [
    "Calculation reference sheet",
    "Corrected error log",
    "Annotated data interpretation exercise",
    "Worked puzzle set",
    "Baseline and final scorecards",
    "Personal two-week revision plan",
  ],
  faqs: [
    {
      question: "Can I join if I struggle with maths?",
      answer:
        "Yes, if you can work with whole numbers. Module 01 revisits fractions, percentages, divisibility and estimation before any timed practice, and the ungraded baseline diagnostic shows the trainer which topics you need more time on.",
    },
    {
      question: "What is the difference between aptitude and reasoning?",
      answer:
        "Quantitative aptitude problems use numbers, rates and quantities: percentages, ratios, time and work, speed and distance. Reasoning problems ask you to infer relationships and test conclusions from stated facts: puzzles, seating arrangements, syllogisms and non-verbal patterns. Placement tests usually score them as separate sections, and so does this course.",
    },
    {
      question: "Does the syllabus cover data interpretation?",
      answer:
        "Yes. Module 09 (9 hours, the longest module) covers tables, line, bar and pie charts, caselets, missing values, weighted comparisons, percentage change and data sufficiency.",
    },
    {
      question: "How will I practise for placement tests?",
      answer:
        "Every module ends with a timed set and an error review. Module 14 adds full timed numerical and reasoning sections and a fresh final assessment on unseen questions. You then compare your speed, accuracy and skipped questions against your baseline and leave with a two-week revision plan.",
    },
    {
      question: "Is this an official TCS NQT or AMCAT course?",
      answer:
        "No. Archer Infotech provides independent practice using original questions. Topic selection was informed by publicly documented formats such as TCS iON NQT and AMCAT, but test formats change between hiring cycles, so always check the current employer notice for eligibility and format.",
    },
    {
      question: "Does it include English grammar or verbal ability?",
      answer:
        "No. Placement verbal ability (sentence correction, vocabulary, paragraph order and reading comprehension) is taught in the companion Spoken English & Professional Communication Skills course, Module 07.",
    },
    {
      question: "How long is the course?",
      answer:
        "100 guided hours across 14 modules. A sample timetable is 10 weeks of five two-hour sessions. The guided hours include exercises, assessments and reviews; optional home practice is extra.",
    },
    {
      question: "Do I need to know programming?",
      answer: "No. The course is about numbers and logic, not code, so it suits students from any branch or degree.",
    },
    {
      question: "How long should I prepare for placement aptitude tests?",
      answer:
        "Plan on steady practice over several weeks rather than a last-minute cram. This course is 100 guided hours, and the sample timetable spreads them over 10 weeks of five two-hour sessions, so there is time for every topic to go through a worked example, independent practice, a timed set and an error review. Students with a placement drive coming up sooner should tell the counsellor, who can suggest which modules to prioritise.",
    },
    {
      question: "Are shortcut tricks enough to clear aptitude tests?",
      answer:
        "Not on their own. A shortcut only works on the question shape it was built for, and tests change the shape. The course teaches the method first, then quicker routes such as estimation, multipliers and alligation, and uses estimation to eliminate impossible options. That combination holds up on unfamiliar questions.",
    },
    {
      question: "What are the fees, and are there weekend or online batches?",
      answer:
        "Fees and batch timings are confirmed by a counsellor rather than listed here, so that what you are told is current. Use the enquiry form on this page, call +91 9850678451 or email info@archerinfotech.in.",
    },
  ],
  references: [
    {
      label: "TCS iON NQT Cognitive",
      href: "https://www.tcsion.com/hub/national-qualifier-test/cognitive-ability/",
      note: "Covers numerical ability, statistics, data interpretation and reasoning.",
    },
    {
      label: "TCS All India NQT hiring",
      href: "https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring",
      note: "Shows the split between foundation and advanced sections in a specific hiring cycle.",
    },
    {
      label: "AMCAT assessment modules",
      href: "https://www.myamcat.com/help/solution/which-module-should-i-attempt-in-the-amcat/35888",
      note: "Distinguishes quantitative, logical and English ability modules.",
    },
  ],
  referencesNote:
    "These public sources informed topic selection. Archer Infotech designed the module hours, exercises and grading scheme independently, and coverage in a real test varies by employer and recruitment cycle.",
  disclaimer:
    "This is an independent training course. It carries no employer endorsement and does not guarantee selection or a particular score.",
  relatedSlugs: [
    "java-full-stack-training-in-pune",
    "python-full-stack-training-in-pune",
    "data-analytics-training-in-pune",
  ],
  companion: "english-communication",
};

const english: CareerSkillsCourse = {
  id: "english-communication",
  slug: "spoken-english-communication-skills-training-in-pune",
  title: "Spoken English & Professional Communication Skills",
  shortTitle: "Spoken English & Communication",
  seoTitle: "Spoken English Classes in Pune & Communication Skills",
  h1: "Spoken English & Professional Communication Skills Course in Pune",
  kicker: "Spoken English classes in Kothrud, Pune",
  metaDescription:
    "Explore 80 hours of English conversation, business writing, project presentations and mock interviews for students and professionals at Archer Infotech.",
  hero:
    "Practise introducing yourself, explaining a project and responding to interview questions. Learn to write clear emails, contribute to meetings and communicate with clients.",
  cardLine: "80 hours of conversation, business writing, presentations and mock interviews",
  overview:
    "Practise speaking English in conversations, group discussions, interviews and meetings. Learn to understand instructions, write professional messages and explain projects to both technical and general audiences. Each learner builds a portfolio and revises work after feedback.",
  levelLabel: "Everyday English to workplace practice",
  sampleTimetable: "10 weeks of four two-hour sessions",
  sessionFlow: ["Trainer demonstrates", "Practise in pairs", "Feedback", "Repeat with one improvement"],
  prerequisites: [
    "Read short English sentences",
    "Answer simple questions with support",
    "No programming experience needed",
  ],
  audience: [
    { title: "College students", detail: "Who want to speak up in class, group discussions and placement interviews." },
    { title: "Graduates and job applicants", detail: "Preparing introductions, résumés, cover emails and mock interviews." },
    { title: "Working professionals", detail: "Who need to run stand-ups, write client emails and present their work with confidence." },
    { title: "Learners from any field", detail: "Explain a college project or business process. No programming knowledge is needed." },
  ],
  notFor:
    "This course does not award an official CEFR level or teach numerical aptitude. Quantitative and logical practice is in the companion Quantitative Aptitude & Logical Reasoning course. Learners who need help with basic reading can begin with preparatory practice.",
  outcomes: [
    "Introduce yourself and respond to unfamiliar follow-up questions.",
    "Clarify instructions, listen for details and summarise agreed actions.",
    "Write a concise email with a clear request, owner and deadline.",
    "Discuss ideas, disagree respectfully and ask for evidence.",
    "Explain a project in plain English and answer questions about your contribution.",
    "Prepare for placement verbal ability tests and take part in mock interviews.",
  ],
  modules: [
    {
      position: 1,
      title: "Communication and entry assessment",
      hours: 4,
      topics: [
        "Identify the audience, purpose, message, medium and expected response.",
        "Compare formal and informal English, spoken and written communication, body language and tone.",
        "Recognise barriers such as unfamiliar vocabulary, unclear instructions and hesitation.",
        "Complete an introduction, listening task, short reading passage and written reply.",
      ],
      practice:
        "Give a one-minute introduction and answer two follow-up questions. Select two measurable personal goals with the trainer.",
    },
    {
      position: 2,
      title: "Grammar for practical use",
      hours: 8,
      topics: [
        "Build sentences using subjects, verbs, objects and complements. Practise articles, determiners, pronouns and agreement.",
        "Choose tenses for routines, completed work, ongoing tasks and plans.",
        "Ask questions, form negatives and use modal verbs for requests, permission, possibility and advice.",
        "Connect ideas with appropriate prepositions and conjunctions. Use active and passive voice and report what another speaker said.",
      ],
      practice:
        "Explain yesterday’s work, today’s task and tomorrow’s plan. Rewrite a short message after identifying recurring grammar errors.",
    },
    {
      position: 3,
      title: "Vocabulary and word choice",
      hours: 5,
      topics: [
        "Build vocabulary for daily life, college, job applications, meetings and technology.",
        "Use context, prefixes, suffixes and word families to infer meaning.",
        "Learn common word combinations, expressions, synonyms and antonyms.",
        "Replace vague wording and unnecessary jargon with precise language.",
      ],
      practice:
        "Create a personal glossary of 20 useful phrases. Use five in a dialogue and rewrite a technical message for a customer.",
    },
    {
      position: 4,
      title: "Pronunciation, clarity and fluency",
      hours: 7,
      topics: [
        "Notice vowel and consonant contrasts, syllables, word endings and consonant clusters.",
        "Practise word stress, sentence stress, rhythm, intonation and connected speech.",
        "Use pauses and thought groups to organise a longer response.",
        "Recover when a word is missing by paraphrasing, clarifying or restarting a sentence.",
      ],
      practice:
        "Deliver a 90-second explanation twice. A partner records the key points understood. Evaluate intelligibility and pacing while respecting regional accents.",
    },
    {
      position: 5,
      title: "Everyday conversation",
      hours: 7,
      topics: [
        "Open, maintain and close a conversation with a classmate, colleague or unfamiliar visitor.",
        "Describe a routine, narrate an experience, ask for directions and explain a preference.",
        "Ask open and closed questions, follow up, request clarification and check understanding.",
        "Make requests, offer help, decline politely and handle phone conversations.",
      ],
      practice:
        "In pairs, reschedule an appointment, resolve a misunderstanding and confirm the revised details without a script.",
    },
    {
      position: 6,
      title: "Listening, reading and summarising",
      hours: 5,
      topics: [
        "Listen for purpose, speaker attitude, key details, numbers, deadlines and changes.",
        "Take structured notes and distinguish facts from interpretation.",
        "Skim for the main idea and scan messages, job advertisements and instructions for details.",
        "Compare two short sources, explain unfamiliar ideas in simpler language and summarise accurately.",
      ],
      practice:
        "Listen to a short team briefing, read a follow-up email and identify one inconsistency. Write a summary and a clarification question.",
    },
    {
      position: 7,
      title: "Verbal ability for placement tests",
      hours: 6,
      topics: [
        "Identify sentence errors and choose grammatically accurate alternatives.",
        "Practise sentence completion, vocabulary in context, cloze passages and connectors.",
        "Reconstruct paragraphs using reference words, transitions and logical sequence.",
        "Answer reading-comprehension questions on main ideas, tone, inference and supporting evidence.",
        "Complete a timed set and explain why each rejected option is unsuitable.",
      ],
      practice:
        "Solve an original 20-question set and classify errors by grammar, vocabulary, inference or time management.",
    },
    {
      position: 8,
      title: "Written and business communication",
      hours: 6,
      topics: [
        "Structure sentences and paragraphs around one clear purpose.",
        "Write subject lines, greetings, requests, confirmations, follow-ups, apologies and escalation messages.",
        "Prepare meeting minutes, short reports, action lists and professional chat messages.",
        "Check spelling, punctuation, facts, names, deadlines, attachments and tone.",
        "Use writing assistants for optional revision with fictional material. Check every proposed change and keep confidential information private.",
      ],
      practice:
        "Turn informal notes into a client email and an internal team update. Compare what each audience needs to know.",
    },
    {
      position: 9,
      title: "Workplace conversations and teamwork",
      hours: 7,
      topics: [
        "Introduce colleagues, join a meeting and state an agenda.",
        "Ask clarifying questions, summarise a decision and confirm the next step.",
        "Give specific feedback, receive criticism and handle disagreement professionally.",
        "Practise client conversations, negotiation basics, cross-cultural communication and inclusive language.",
        "Manage turn-taking, chat, screen sharing and audio problems in an online meeting.",
      ],
      practice:
        "Run a team meeting about a delayed task. Rotate the chair, participant and note-taker roles. Agree on a revised plan and circulate minutes.",
    },
    {
      position: 10,
      title: "Communication for IT and project teams",
      hours: 6,
      topics: [
        "Explain a requirement, describe a workflow and clarify acceptance criteria.",
        "Give a stand-up update covering progress, next actions and blockers.",
        "Report a defect using reproduction steps, expected behaviour, observed behaviour and impact.",
        "Present a project or GitHub repository, distinguish individual contributions from team contributions and answer technical questions.",
        "Explain the same issue to a developer and a non-technical customer.",
      ],
      practice:
        "Demonstrate a feature, report a failed test and respond to a client question. Learners from other disciplines can demonstrate a college project or business process.",
    },
    {
      position: 11,
      title: "Group discussions and presentations",
      hours: 6,
      topics: [
        "Organise a point with a reason, example and conclusion.",
        "Enter a discussion, build on another speaker’s point, interrupt politely and invite quieter participants.",
        "Separate evidence from opinion and summarise unresolved differences.",
        "Plan an opening, sequence ideas, use simple visual aids and answer audience questions.",
      ],
      practice:
        "Discuss whether colleges should include a compulsory internship. Then give a three-minute presentation with a short question round.",
    },
    {
      position: 12,
      title: "Applications and interview communication",
      hours: 8,
      topics: [
        "Interpret job descriptions and match real experience to role requirements.",
        "Draft truthful résumé bullets, a cover email and a concise professional profile.",
        "Prepare a self-introduction, explain academic choices and discuss a development area.",
        "Structure behavioural answers with Situation, Task, Action and Result (STAR).",
        "Respond to situational, project, technical and HR questions. Ask for clarification and acknowledge uncertainty.",
        "Practise in-person and video interviews, closing questions and follow-up communication.",
      ],
      practice:
        "Complete a mock interview, revise two answers after feedback and retry with different follow-up questions.",
    },
    {
      position: 13,
      title: "Professional behaviour and feedback",
      hours: 3,
      topics: [
        "Communicate availability, prioritise work and negotiate a realistic deadline.",
        "Recognise emotional cues, respect boundaries and respond calmly to conflict.",
        "Adapt communication to different teams and reflect on individual habits.",
      ],
      practice:
        "Respond to two competing deadlines. Explain the trade-off, request a priority decision and send a written confirmation.",
    },
    {
      position: 14,
      title: "Final performance review",
      hours: 2,
      topics: [
        "Listen to a briefing, read a related message and compare key details.",
        "Write a professional reply and check it against the brief.",
        "Rotate short presentations and interview questions in small groups.",
        "Compare the portfolio with baseline work and write an individual improvement plan.",
      ],
      split: [
        { label: "25 minutes", detail: "Listen to a briefing, read a related message and compare key details" },
        { label: "25 minutes", detail: "Write a professional reply and check it against the brief" },
        { label: "45 minutes", detail: "Short presentations and interview questions, rotated in small groups" },
        { label: "25 minutes", detail: "Compare the portfolio with baseline work and write an improvement plan" },
      ],
      practice:
        "Submit the revised portfolio. Speaking and interview scores come from evidence gathered across Modules 04–13, so the closing session can focus on review.",
    },
  ],
  assessment: {
    heading: "How your progress is assessed",
    columnLabel: "Skill",
    evidenceLabel: "What the trainer looks for",
    rows: [
      { component: "Spoken clarity and fluency", weight: 25, evidence: "Understandable speech, pacing, coherence and recovery" },
      { component: "Grammar and vocabulary", weight: 15, evidence: "Appropriate and accurate language in context" },
      { component: "Listening and reading", weight: 15, evidence: "Key facts, inferences and accurate summaries" },
      { component: "Written communication", weight: 15, evidence: "Purpose, organisation, tone and clear next steps" },
      { component: "Workplace interaction and presentation", weight: 15, evidence: "Turn-taking, audience awareness and handling questions" },
      { component: "Interview communication", weight: 15, evidence: "Relevant examples, structure and response to follow-ups" },
    ],
    footnote: "The entry assessment is ungraded.",
    notes: [
      "Each skill is rated on a four-point scale: 1 needs frequent prompting, 2 completes familiar tasks with some support, 3 works independently in familiar situations, 4 adapts independently to unfamiliar follow-ups.",
      "Each rating is multiplied by its weight and divided by four. Missing evidence is marked pending and collected before a total is issued.",
      "Entry and exit tasks are comparable. Every learner gets one observed strength, two improvement priorities and a follow-up exercise.",
      "This internal rubric does not award a CEFR level or guarantee a specific change in proficiency.",
    ],
  },
  portfolio: [
    "Self-introduction",
    "Vocabulary notebook",
    "Listening notes",
    "Client email",
    "Meeting minutes",
    "Project presentation",
    "Résumé",
    "Mock interview feedback",
    "Personal practice plan",
  ],
  faqs: [
    {
      question: "What level of English do I need to join?",
      answer:
        "You should be able to read short sentences and answer simple questions with support. The opening conversation and short written task in Module 01 help the trainer choose suitable exercises, and learners who need help with basic reading can begin with preparatory practice.",
    },
    {
      question: "Will I actually practise speaking in class?",
      answer:
        "Yes, most of the time. Conversation, role-play, group discussion, presentations, project explanations and mock interviews run through the syllabus. A typical session is: the trainer demonstrates a task, you practise in pairs, get feedback and repeat the task with one improvement.",
    },
    {
      question: "Is this useful for software developers?",
      answer:
        "Yes. Module 10 covers explaining requirements, stand-up updates, defect reports, project and GitHub demonstrations, and explaining the same issue to a developer and to a non-technical client.",
    },
    {
      question: "Can students from non-IT fields join?",
      answer:
        "Yes. No programming knowledge is needed. Learners from other fields demonstrate a college project or a business process instead of a software feature.",
    },
    {
      question: "How is my progress assessed?",
      answer:
        "The trainer rates six skills on a published four-point rubric: spoken clarity and fluency (25%), grammar and vocabulary, listening and reading, written communication, workplace interaction and presentation, and interview communication (15% each). Entry and exit tasks are comparable, so you can see what changed.",
    },
    {
      question: "Will I receive an official CEFR level?",
      answer:
        "No. The course uses practical CEFR-style descriptors to define observable outcomes, but the internal assessment does not award an official CEFR level or certificate.",
    },
    {
      question: "Does it cover verbal ability for placement tests?",
      answer:
        "Yes. Module 07 covers sentence correction, vocabulary in context, cloze passages, paragraph order and reading comprehension, with a timed set. For numerical and logical sections, see the companion Quantitative Aptitude & Logical Reasoning course.",
    },
    {
      question: "How long is the course?",
      answer:
        "80 guided hours across 14 modules. A sample timetable is 10 weeks of four two-hour sessions. Independent reading and rehearsal are extra.",
    },
    {
      question: "Can I become fluent in English in 3 months?",
      answer:
        "The course is 80 guided hours, roughly 10 weeks on the sample timetable, and it is built to make you noticeably more confident at specific tasks: introducing yourself, explaining a project, writing a clear email, contributing to a meeting and handling interview follow-ups. How far your overall fluency moves depends on your starting point and how much you practise between sessions, so the course does not promise a fixed level.",
    },
    {
      question: "What is the difference between spoken English and communication skills?",
      answer:
        "Spoken English is the language itself: grammar, vocabulary, pronunciation and conversation. Communication skills are how you use it at work and in interviews: emails, meetings, group discussions, presentations and answering follow-up questions. This course covers both. Modules 02 to 06 build the language, and Modules 08 to 13 apply it to workplace and interview tasks.",
    },
    {
      question: "How do I stop translating from Marathi or Hindi in my head?",
      answer:
        "Mostly through repeated, unscripted speaking. Module 04 teaches pausing in thought groups and recovering when a word is missing, by paraphrasing or restarting the sentence. Module 05 has you hold conversations in pairs without a script. Regional accents are respected: the goal is to be understood clearly, not to sound like someone else.",
    },
    {
      question: "What are the fees, and are there weekend batches for working professionals?",
      answer:
        "Fees and batch timings are confirmed by a counsellor rather than listed here, so that what you are told is current. Use the enquiry form on this page, call +91 9850678451 or email info@archerinfotech.in.",
    },
  ],
  references: [
    {
      label: "British Council India — Spoken English",
      href: "https://www.britishcouncil.in/english/courses-adults/spoken-english-course-face-face",
      note: "Informed the conversation, pronunciation, speaking and interview activities.",
    },
    {
      label: "British Council India — Workplace English",
      href: "https://www.britishcouncil.in/english/courses-adults/myclassroom/Workplace",
      note: "Informed the use of simulated workplace tasks.",
    },
    {
      label: "Council of Europe — CEFR descriptors",
      href: "https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors",
      note: "Informed the use of observable communication outcomes.",
    },
    {
      label: "Bharat Skills — Employability Skills",
      href: "https://bharatskills.gov.in/employability-skills/quest-alliance/",
      note: "Indian workplace and job-readiness context.",
    },
    {
      label: "TCS iON NQT Cognitive",
      href: "https://www.tcsion.com/hub/national-qualifier-test/cognitive-ability/",
      note: "Informed the distinction between test-based verbal ability and live communication.",
    },
  ],
  referencesNote:
    "These sources are curriculum background. Archer Infotech's hours, internal assessments and exercises are its own choices.",
  disclaimer:
    "No external accreditation or employer endorsement is implied, and the course does not guarantee a job or a specific change in proficiency.",
  relatedSlugs: [
    "java-full-stack-training-in-pune",
    "python-full-stack-training-in-pune",
    "software-testing-training-in-pune",
  ],
  companion: "aptitude-reasoning",
};

export const careerSkillsCourses: Record<CareerSkillsCourseId, CareerSkillsCourse> = {
  "aptitude-reasoning": aptitude,
  "english-communication": english,
};

export const CAREER_SKILLS_IDS = Object.keys(careerSkillsCourses) as CareerSkillsCourseId[];

export function isCareerSkillsCourseId(id: string): id is CareerSkillsCourseId {
  return (CAREER_SKILLS_IDS as string[]).includes(id);
}

export function getCareerSkillsCourseBySlug(slug: string): CareerSkillsCourse | undefined {
  return Object.values(careerSkillsCourses).find((c) => c.slug === slug);
}

export function totalHours(course: CareerSkillsCourse): number {
  return course.modules.reduce((sum, m) => sum + m.hours, 0);
}

/** The catalogue's simpler {title, topics} module shape, derived — not a second copy. */
export function careerSkillsCourseModules(id: CareerSkillsCourseId): { title: string; topics: string[] }[] {
  return careerSkillsCourses[id].modules.map((m) => ({
    title: `${moduleLabel(m.position)}: ${m.title} (${m.hours} hours)`,
    topics: m.topics,
  }));
}

export function moduleLabel(position: number): string {
  return `Module ${String(position).padStart(2, "0")}`;
}

/* ───────────── Sample lessons (from the curricula's "Sample lesson") ───────────── */

export const aptitudeSample = {
  question:
    "One class has 40 students and 30 pass. Another class has 60 students and 42 pass. What percentage of all students passed?",
  options: [
    { id: "a", label: "70%" },
    { id: "b", label: "72%" },
    { id: "c", label: "72.5%" },
    { id: "d", label: "75%" },
  ],
  correct: "b",
  solution: [
    "Add the pass counts: 30 + 42 = 72 students passed.",
    "Add the class sizes: 40 + 60 = 100 students in total.",
    "72 of 100 passed, so the combined pass rate is 72%.",
  ],
  trap:
    "Averaging the two class rates (75% and 70%) gives 72.5%. That treats both classes as equal in size, but the 60-student class has more weight, so the simple average misleads.",
  extension: {
    question: "How many more students from the second class would need to pass for the overall rate to reach 75%?",
    answer: "Three more. 75% of 100 students is 75, and 75 − 72 = 3.",
  },
} as const;

export const englishSample = {
  situation:
    "Your team promised a client demo for Wednesday. Testing has revealed a login problem. The next reliable status update will be available on Tuesday at 4 pm.",
  task: "Write a client update that describes the issue, explains the uncertainty and gives a precise next step.",
  checklist: [
    { id: "issue", label: "It names the problem: some users cannot log in / sign in." },
    { id: "impact", label: "It says Wednesday's demo may be affected, without promising it is cancelled or safe." },
    { id: "next", label: "It promises the next update by 4 pm on Tuesday, not a fix by then." },
    { id: "tone", label: "It is short, polite and has a greeting and sign-off." },
  ],
  modelResponse: [
    "Hello Priya,",
    "During testing, we found that some users cannot sign in. This may affect Wednesday’s demo. We’re checking the fix and will confirm by 4 pm on Tuesday whether the demo can go ahead as planned.",
    "Regards,\nThe project team",
  ],
  speakingExtension:
    "Give the same update in 30 seconds to a teammate. Explain what you need them to check and ask them to confirm the next step.",
} as const;
