/**
 * Sort a rough WhatsApp message (or anything pasted) into the Quick add
 * fields: name, WhatsApp number, email, course, city or area, Fresher or
 * Experienced, Online or Offline, qualification, call-back time and remark.
 *
 * Rule-based on purpose: it runs in the page and in the mobile API without
 * sending a student's message to any outside service, and costs nothing.
 * It is a first draft for the counsellor, never saved on its own — the
 * fields are shown for checking before "Add" is pressed.
 *
 * What it understands, in order of trust:
 *   1. Labelled lines — "Name: …", "Mobile: …", "Course: …", "Remark: …".
 *   2. A copied WhatsApp chat line — "[26/11/26, 10:15 am] Rahul Patil: hi".
 *   3. Free text — "my name is …", a phone number anywhere, course names
 *      and common short forms ("java fsd", "gen ai", "power bi" is NOT a
 *      course here so it stays in the remark).
 * Whatever is left over becomes the remark.
 */

import { coursesSummary } from "@/data/courses-minimal";

export interface ParsedEnquiry {
  name: string;
  phone: string;
  email: string;
  courseInterest: string;
  /** "Kothrud, Pune" for a Pune area, otherwise the city ("Sangli"). */
  city: string;
  experienceLevel: "" | "Fresher" | "Experienced";
  modePreference: "" | "Online" | "Offline" | "Hybrid" | "No preference";
  qualification: string;
  /** When they asked to be called, e.g. "after 6 pm". */
  callbackTime: string;
  remark: string;
}

export function emptyParsedEnquiry(): ParsedEnquiry {
  return {
    name: "",
    phone: "",
    email: "",
    courseInterest: "",
    city: "",
    experienceLevel: "",
    modePreference: "",
    qualification: "",
    callbackTime: "",
    remark: "",
  };
}

/** Short forms people actually type, mapped to the catalogue title. */
const COURSE_ALIASES: Record<string, string> = {
  "java full stack": "Java Full Stack Development",
  "java fullstack": "Java Full Stack Development",
  "java fsd": "Java Full Stack Development",
  jfs: "Java Full Stack Development",
  "full stack java": "Java Full Stack Development",
  "python full stack": "Python Full Stack Development",
  "python fullstack": "Python Full Stack Development",
  "python fsd": "Python Full Stack Development",
  "dot net full stack": ".NET Full Stack Development",
  ".net full stack": ".NET Full Stack Development",
  "dotnet full stack": ".NET Full Stack Development",
  mern: "MERN Stack Development",
  mean: "MEAN Stack Development",
  "core java": "Core Java Programming",
  java: "Core Java Programming",
  "core python": "Core Python Programming",
  python: "Core Python Programming",
  javascript: "JavaScript Programming",
  "c++": "C++ Programming",
  cpp: "C++ Programming",
  "c#": "C# Programming",
  "spring boot": "Spring Boot & Microservices",
  springboot: "Spring Boot & Microservices",
  microservices: "Spring Boot & Microservices",
  react: "React.js Development",
  reactjs: "React.js Development",
  "react js": "React.js Development",
  angular: "Angular Development",
  "next js": "Next.js Development",
  nextjs: "Next.js Development",
  typescript: "TypeScript Development",
  node: "Node.js Development",
  nodejs: "Node.js Development",
  "node js": "Node.js Development",
  aws: "AWS Cloud Computing",
  azure: "Microsoft Azure",
  gcp: "Google Cloud Platform",
  devops: "DevOps Engineering",
  "dev ops": "DevOps Engineering",
  k8s: "Kubernetes",
  "machine learning": "Machine Learning",
  ml: "Machine Learning",
  "ai ml": "Machine Learning",
  "ai/ml": "Machine Learning",
  "data science": "Data Science",
  "data scientist": "Data Science",
  "data analytics": "Data Analytics",
  "data analyst": "Data Analytics",
  "data analysis": "Data Analytics",
  "data engineering": "Data Engineering",
  "data engineer": "Data Engineering",
  "generative ai": "Generative AI",
  "gen ai": "Generative AI",
  genai: "Generative AI",
  chatgpt: "ChatGPT & LLMs",
  llm: "ChatGPT & LLMs",
  "prompt engineering": "Prompt Engineering",
  "agentic ai": "Agentic AI",
  android: "Android App Development",
  flutter: "Flutter App Development",
  "react native": "React Native Development",
  ios: "iOS App Development",
  mysql: "MySQL Database",
  sql: "MySQL Database",
  postgresql: "PostgreSQL Database",
  postgres: "PostgreSQL Database",
  mongodb: "MongoDB Database",
  mongo: "MongoDB Database",
  oracle: "Oracle Database",
  firebase: "Firebase Development",
  selenium: "Selenium with Java",
  "selenium python": "Selenium with Python",
  "selenium with python": "Selenium with Python",
  playwright: "Playwright with TypeScript",
  "api testing": "API Testing & Automation",
  "software testing": "Software Testing & QA",
  "manual testing": "Software Testing & QA",
  testing: "Software Testing & QA",
  qa: "Software Testing & QA",
  salesforce: "Salesforce Admin + Developer",
  "salesforce admin": "Salesforce Administrator",
  "salesforce developer": "Salesforce Developer",
};

/** Words that end a name ("I am Rahul from Pune" → "Rahul"). */
const NAME_STOP = new Set(
  (
    "and from i im i'm want wants looking interested here my mobile number no phone contact " +
    "whatsapp course courses class classes for in about the a an is am to sir madam mam maam " +
    "please pls plz details detail info information fees fee batch batches regarding need " +
    "student fresher working with of at this that hi hello hey ok okay thanks thank you " +
    "hai ahe aahe hoon hu bol bolat speaking currently staying living near online offline"
  ).split(" "),
);

const GREETING =
  /^(hi+|hii+|hello+|hey+|dear|good\s+(morning|afternoon|evening)|namaste|namaskar|sir|madam|mam|ma'am|maam)[\s,.!:-]*/i;

const LABELS: Array<[keyof ParsedEnquiry, RegExp]> = [
  ["name", /^(full\s*name|student\s*name|candidate\s*name|name|naam)\s*[:\-–=]\s*(.*)$/i],
  [
    "phone",
    /^(whats\s*app(\s*(no|number))?|mobile(\s*(no|number))?|mob|phone(\s*(no|number))?|contact(\s*(no|number))?|cell|number|no)\.?\s*[:\-–=]\s*(.*)$/i,
  ],
  [
    "courseInterest",
    /^(course(s)?(\s*interested(\s*in)?)?|interested\s*in|interest|course\s*name|technology|subject)\s*[:\-–=]\s*(.*)$/i,
  ],
  ["email", /^(e-?mail(\s*id)?|mail(\s*id)?)\s*[:\-–=]\s*(.*)$/i],
  ["city", /^(city|location|area|place|from|current\s*location|native(\s*place)?|address)\s*[:\-–=]\s*(.*)$/i],
  [
    "qualification",
    /^(qualification|highest\s*qualification|education|degree|edu|graduation)\s*[:\-–=]\s*(.*)$/i,
  ],
  ["experienceLevel", /^(experience|exp|work\s*experience|total\s*experience|work\s*exp)\.?\s*[:\-–=]\s*(.*)$/i],
  ["modePreference", /^(mode|preferred\s*mode|training\s*mode|batch\s*mode|mode\s*of\s*training)\s*[:\-–=]\s*(.*)$/i],
  [
    "callbackTime",
    /^(call\s*(back\s*)?time|best\s*time(\s*to\s*call)?|call\s*back|callback|available\s*time|call\s*after|time\s*to\s*call)\s*[:\-–=]\s*(.*)$/i,
  ],
  ["remark", /^(remark(s)?|note(s)?|message|msg|query|comment(s)?|requirement)\s*[:\-–=]\s*(.*)$/i],
];

/** "[26/11/26, 10:15 am] Rahul Patil: hi" or "26/11/2026, 10:15 - Rahul Patil: hi". */
const CHAT_PREFIX =
  /^\[?\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:[ap]\.?\s?m\.?)?\]?\s*(?:-\s*)?([^:]{1,60}):\s?(.*)$/i;

/** A run of digits that could be a phone, allowing +, spaces, dashes and brackets. */
const PHONE_RUN = /(?:\+|00)?\d[\d\s\-().]{6,18}\d/g;

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Tidy a phone for the form: Indian mobiles as ten digits, others kept with +. */
export function tidyPhone(raw: string): string | null {
  const plus = /^\s*(\+|00)/.test(raw);
  let digits = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("00")) digits = digits.slice(2);
  else if (!plus) digits = digits.replace(/^0+/, "");
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  if (digits.length === 10 && /^[6-9]/.test(digits) && !plus) return digits;
  if (plus && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

type CourseMatcher = Array<{ phrase: RegExp; title: string }>;

function buildMatcher(titles: readonly string[]): CourseMatcher {
  const known = new Set(titles);
  const phrases = new Map<string, string>();
  for (const title of titles) phrases.set(title.toLowerCase(), title);
  for (const [alias, title] of Object.entries(COURSE_ALIASES)) {
    if (known.has(title) && !phrases.has(alias)) phrases.set(alias, title);
  }
  // Longest first, so "java full stack" wins over "java".
  return [...phrases.entries()]
    .sort((a, b) => b[0].length - a[0].length)
    .map(([phrase, title]) => ({
      phrase: new RegExp(`(^|[^\\p{L}\\d+#])${escapeRegExp(phrase)}(?=$|[^\\p{L}\\d+#])`, "iu"),
      title,
    }));
}

/** Pull every course out of `text`. Returns the titles and the text without them. */
function takeCourses(text: string, matcher: CourseMatcher): { titles: string[]; rest: string } {
  const titles: string[] = [];
  let rest = text;
  for (const { phrase, title } of matcher) {
    let match = phrase.exec(rest);
    while (match) {
      if (!titles.includes(title)) titles.push(title);
      const start = match.index + match[1].length;
      rest = `${rest.slice(0, start)} ${rest.slice(match.index + match[0].length)}`;
      match = phrase.exec(rest);
    }
  }
  return { titles, rest };
}

/** "my name is rahul patil and …" → "Rahul Patil"; also returns the text without it. */
function takeIntroducedName(text: string): { name: string; rest: string } {
  const intro =
    /\b(?:my\s+name\s+is|my\s+name['’]?s|name\s+is|i\s+am|i['’]m|this\s+is|myself|it['’]s|maza\s+naav|maza\s+nav|majhe\s+nav|majha\s+nav|mera\s+naam|mera\s+nam|mi)\s+([\p{L}.'’]+(?:\s+[\p{L}.'’]+){0,3})/iu;
  const match = intro.exec(text);
  if (!match) return { name: "", rest: text };
  const words: string[] = [];
  for (const raw of match[1].split(/\s+/)) {
    const word = raw.replace(/\.+$/, "");
    if (!/\p{L}/u.test(word) || NAME_STOP.has(word.toLowerCase().replace(/[.'’]/g, ""))) break;
    const initial = word.length === 1 && word !== raw;
    words.push(initial ? raw : word);
    if (word !== raw && !initial) break; // "I am Neha. …": the full stop ends the name
  }
  if (words.length === 0) return { name: "", rest: text };
  const consumed = match[0].slice(0, match[0].indexOf(match[1])) + words.join(" ");
  const start = match.index;
  return {
    name: titleCase(words.join(" ").replace(/[.]+$/, "")),
    rest: `${text.slice(0, start)} ${text.slice(start + consumed.length)}`,
  };
}

/** A line that is just a name: 1–4 words of letters, none of them filler. */
function looksLikeName(line: string): boolean {
  const words = line.trim().split(/\s+/);
  if (words.length === 0 || words.length > 4) return false;
  return words.every(
    (word) => /^[\p{L}.'’]{2,}$/u.test(word) && !NAME_STOP.has(word.toLowerCase().replace(/[.'’]/g, "")),
  );
}

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

/** Pune areas people write, mapped to how the area is spelt on the site. */
const PUNE_AREAS: Record<string, string> = {
  kothrud: "Kothrud",
  "karve nagar": "Karve Nagar",
  karvenagar: "Karve Nagar",
  "karve road": "Karve Road",
  erandwane: "Erandwane",
  warje: "Warje",
  bavdhan: "Bavdhan",
  aundh: "Aundh",
  baner: "Baner",
  balewadi: "Balewadi",
  pashan: "Pashan",
  hinjewadi: "Hinjewadi",
  hinjawadi: "Hinjewadi",
  wakad: "Wakad",
  "pimple saudagar": "Pimple Saudagar",
  pimpri: "Pimpri",
  chinchwad: "Chinchwad",
  "pimpri chinchwad": "Pimpri-Chinchwad",
  "pimpri-chinchwad": "Pimpri-Chinchwad",
  pcmc: "Pimpri-Chinchwad",
  nigdi: "Nigdi",
  akurdi: "Akurdi",
  ravet: "Ravet",
  bhosari: "Bhosari",
  moshi: "Moshi",
  deccan: "Deccan",
  shivajinagar: "Shivajinagar",
  "shivaji nagar": "Shivajinagar",
  kharadi: "Kharadi",
  "viman nagar": "Viman Nagar",
  "kalyani nagar": "Kalyani Nagar",
  "koregaon park": "Koregaon Park",
  yerawada: "Yerawada",
  vishrantwadi: "Vishrantwadi",
  wagholi: "Wagholi",
  hadapsar: "Hadapsar",
  magarpatta: "Magarpatta",
  kondhwa: "Kondhwa",
  nibm: "NIBM",
  katraj: "Katraj",
  dhankawadi: "Dhankawadi",
  bibwewadi: "Bibwewadi",
  "sahakar nagar": "Sahakar Nagar",
  "sinhagad road": "Sinhagad Road",
  dhayari: "Dhayari",
  swargate: "Swargate",
  "pune camp": "Pune Camp",
};

/** Cities outside Pune that enquiries come from. */
const CITIES = [
  "Pune",
  "Sangli",
  "Miraj",
  "Kolhapur",
  "Satara",
  "Karad",
  "Solapur",
  "Ahmednagar",
  "Ahilyanagar",
  "Nashik",
  "Navi Mumbai",
  "Mumbai",
  "Thane",
  "Nagpur",
  "Aurangabad",
  "Sambhajinagar",
  "Latur",
  "Jalgaon",
  "Baramati",
  "Ichalkaranji",
  "Belgaum",
  "Belagavi",
  "Bangalore",
  "Bengaluru",
  "Hyderabad",
];

type PlaceMatcher = Array<{ phrase: RegExp; value: string }>;

const PLACE_MATCHER: PlaceMatcher = [
  ...Object.entries(PUNE_AREAS).map(([phrase, area]) => ({ phrase, value: `${area}, Pune` })),
  ...CITIES.map((city) => ({ phrase: city.toLowerCase(), value: city })),
]
  .sort((a, b) => b.phrase.length - a.phrase.length)
  .map(({ phrase, value }) => ({
    // Takes the connecting words too, so "staying in Kothrud" leaves nothing behind.
    phrase: new RegExp(
      `(?:\\b(?:i\\s+am\\s+|i'm\\s+)?(?:from|near|staying\\s+(?:in|at|near)|living\\s+in|located\\s+(?:in|at)|based\\s+in|in|at)\\s+)?\\b${escapeRegExp(phrase)}\\b(?:\\s*,?\\s*pune\\b)?`,
      "i",
    ),
    value,
  }));

/** The first place mentioned, and the text without it. */
function takePlace(text: string): { city: string; rest: string } {
  let best: { index: number; length: number; value: string } | null = null;
  for (const { phrase, value } of PLACE_MATCHER) {
    const match = phrase.exec(text);
    if (match && (!best || match.index < best.index)) {
      best = { index: match.index, length: match[0].length, value };
    }
  }
  if (!best) return { city: "", rest: text };
  return {
    city: best.value,
    rest: `${text.slice(0, best.index)} ${text.slice(best.index + best.length)}`,
  };
}

/** Normalise a typed place ("kothrud pune", "sangli") or keep it as written. */
function placeFromLabel(value: string): string {
  const found = takePlace(value);
  return found.city || titleCase(value);
}

const DEGREES: Record<string, string> = {
  be: "B.E.",
  btech: "B.Tech",
  me: "M.E.",
  mtech: "M.Tech",
  bsc: "B.Sc",
  msc: "M.Sc",
  bca: "BCA",
  mca: "MCA",
  bcs: "BCS",
  mcs: "MCS",
  bcom: "B.Com",
  mcom: "M.Com",
  bba: "BBA",
  mba: "MBA",
  ba: "B.A.",
  ma: "M.A.",
  diploma: "Diploma",
  phd: "PhD",
  hsc: "12th (HSC)",
  "12th": "12th (HSC)",
  ssc: "10th (SSC)",
  "10th": "10th (SSC)",
  graduate: "Graduate",
  graduation: "Graduate",
  postgraduate: "Post Graduate",
  "post graduate": "Post Graduate",
  postgraduation: "Post Graduate",
};

/** Two-letter degrees are also ordinary words ("be", "me", "ma"), so they must be written as degrees. */
const AMBIGUOUS_DEGREES = new Set(["be", "me", "ba", "ma"]);

const BRANCHES: Record<string, string> = {
  computer: "Computer",
  "computer science": "Computer Science",
  "computer engineering": "Computer",
  cs: "CS",
  cse: "CS",
  it: "IT",
  mechanical: "Mechanical",
  mech: "Mechanical",
  civil: "Civil",
  electrical: "Electrical",
  electronics: "Electronics",
  entc: "E&TC",
  "e&tc": "E&TC",
  extc: "E&TC",
  "ai&ds": "AI & DS",
  "ai & ds": "AI & DS",
  aids: "AI & DS",
  chemical: "Chemical",
  instrumentation: "Instrumentation",
};

const DEGREE_PATTERN =
  /(?<![\p{L}\d])(b\.?\s?e\.?|b\.?\s?tech|m\.?\s?e\.?|m\.?\s?tech|b\.?\s?sc|m\.?\s?sc|bca|mca|bcs|mcs|b\.?\s?com|m\.?\s?com|bba|mba|b\.?\s?a\.?|m\.?\s?a\.?|diploma|ph\.?\s?d|hsc|ssc|12th|10th|post\s?graduat(?:e|ion)|graduat(?:e|ion))(?![\p{L}\d])(?:\s*(?:\(|in\s+|-\s*)?\s*(computer\s+science|computer\s+engineering|computer|cse|cs|it|mechanical|mech|civil|electrical|electronics|entc|e&tc|extc|ai\s?&\s?ds|aids|chemical|instrumentation)(?![\p{L}])\)?)?/giu;

/** "BE computer" → "B.E. (Computer)"; also returns the text without it. */
function takeQualification(text: string): { qualification: string; rest: string } {
  DEGREE_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = DEGREE_PATTERN.exec(text))) {
    const written = match[1];
    const key = written.toLowerCase().replace(/[.\s]/g, "");
    const degree = DEGREES[key] ?? DEGREES[written.toLowerCase().replace(/\./g, "").trim()];
    if (!degree) continue;
    // "be"/"me"/"ba"/"ma" only count as "BE", "B.E." and so on.
    if (AMBIGUOUS_DEGREES.has(key) && !/\./.test(written) && written !== written.toUpperCase()) continue;
    const branchKey = match[2]?.toLowerCase().replace(/\s+/g, " ").replace(/\s?&\s?/, "&");
    const branch = branchKey ? (BRANCHES[branchKey] ?? BRANCHES[branchKey.replace("&", " & ")]) : undefined;
    // "IT" after a degree is the branch; on its own the word "it" is not.
    if (match[2] && !branch) continue;
    return {
      qualification: branch ? `${degree} (${branch})` : degree,
      rest: `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`,
    };
  }
  return { qualification: "", rest: text };
}

const EXPERIENCED =
  /\b(?:[1-9]\d?(?:\.\d+)?\+?\s*(?:years?|yrs?|yr)\.?\s*(?:of\s+)?(?:exp|experience|work)|experienced|working\s+(?:professional|in|at|as|with|for)|currently\s+working|working\s+currently|job\s+(?:in|at)|employed|work\s+experience|switch(?:ing)?\s+(?:job|career|domain)|career\s+switch|i\s+am\s+working)\b/i;
const FRESHER =
  /\b(?:fresher|freshers|final\s+year|last\s+year\s+student|student|studying|pursuing|pass\s*out|passed\s*out|graduated\s+in|no\s+experience|0\s*(?:years?|yrs?)?\s*(?:of\s+)?exp(?:erience)?|career\s+gap|year\s+gap)\b/i;

function experienceFrom(text: string): ParsedEnquiry["experienceLevel"] {
  if (EXPERIENCED.test(text)) return "Experienced";
  if (FRESHER.test(text)) return "Fresher";
  return "";
}

function modeFrom(text: string): ParsedEnquiry["modePreference"] {
  const online = /\bonline\b/i.test(text);
  const offline = /\b(?:offline|classroom|class\s+room|in[\s-]person|physical(?:ly)?|centre|center)\b/i.test(text);
  if (/\bhybrid\b/i.test(text)) return "Hybrid";
  if (/\b(?:any\s+mode|any\s+one|either|both\s+(?:ok|fine|okay))\b/i.test(text) || (online && offline)) {
    return "No preference";
  }
  if (online) return "Online";
  if (offline) return "Offline";
  return "";
}

const CALLBACK =
  /\b(?:please\s+|pls\s+|plz\s+|kindly\s+)?(?:call|contact|reach|ping|phone)(?:\s+me)?(?:\s+back)?\s+((?:after|before|at|around|between|by|tomorrow|today|tonight|in\s+the|on|this|next|anytime|any\s+time|morning|evening|afternoon|weekend|sunday|saturday|monday|tuesday|wednesday|thursday|friday)\b[^,.;!?\n]{0,30})/i;
const AVAILABLE =
  /\b(?:i\s+am\s+|i'm\s+)?(?:available|free)\s+((?:after|before|at|around|between|on|in\s+the|tomorrow|today|morning|evening|afternoon|on\s+weekends?|weekends?)\b[^,.;!?\n]{0,25})/i;

/** "please call after 6 pm" → "after 6 pm"; also returns the text without it. */
function takeCallback(text: string): { callbackTime: string; rest: string } {
  const match = CALLBACK.exec(text) ?? AVAILABLE.exec(text);
  if (!match) return { callbackTime: "", rest: text };
  const callbackTime = match[1]
    .replace(/\s+(?:sir|madam|mam|maam|please|pls|plz|thanks?|thank\s+you)\b.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return {
    callbackTime,
    rest: `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`,
  };
}

/** What a sentence is reduced to once the name, number and course are lifted out of it. */
const FILLER =
  /^(and|also|for|about|regarding|course|courses|class|classes|details?|info|information|i\s+want|want|i\s+need|need|i\s+am\s+interested(\s+in)?|interested(\s+in)?|my\s+(whats\s*app\s+|mobile\s+|phone\s+|contact\s+)?(number|no)(\s+is)?|(whats\s*app|mobile|phone|contact)(\s+(number|no))?(\s+is)?|(my\s+)?e-?mail(\s+id)?(\s+is)?|this\s+is|thanks?|thank\s+you|ok|okay)$/i;

function cleanSentence(sentence: string): string {
  let next = sentence.replace(/\s+/g, " ").trim();
  // Greetings and connective filler left behind once name/phone/course are gone.
  for (let i = 0; i < 3; i += 1) next = next.replace(GREETING, "").trim();
  next = next
    .replace(/\b(my\s+)?(e-?mail(\s*id)?|mail\s*id|whats\s*app|mobile|phone|contact)\s*(no|number|id)?\.?\s*(is)?\s*[:\-]?\s*$/i, "")
    .replace(/^(e-?mail(\s*id)?|mail\s*id)\s*(is)?\s*[:\-]?\s*(?=\S)/i, "")
    .replace(/^(and|,|-|:)+\s*/i, "")
    .replace(/\s+([,!?])/g, "$1")
    .replace(/([,;:-]\s*){2,}/g, "$1")
    .replace(/^[,;:\-\s]+|[,;:\-\s]+$/g, "")
    .trim();
  // Drop clauses that are only filler: "course, call after 6pm" → "call after 6pm".
  next = next
    .split(/,\s*/)
    .filter((clause) => {
      const bare = clause.replace(/[.!?]+$/, "").trim();
      return bare.length >= 2 && !FILLER.test(bare);
    })
    .join(", ");
  return next;
}

function cleanRemark(text: string): string {
  return text
    .split("\n")
    .map((line) =>
      line
        .replace(/\s+([.!?])/g, "$1")
        .split(/(?<=[.!?])\s+/)
        .map(cleanSentence)
        .filter(Boolean)
        .join(" "),
    )
    .filter((line) => line.length > 1 || /\d/.test(line))
    .join("\n")
    .trim();
}

/**
 * Sort pasted text into Quick add fields. Missing parts come back as "".
 * `courseTitles` defaults to the site's course catalogue.
 */
export function parseEnquiryText(
  input: string,
  courseTitles: readonly string[] = coursesSummary.map((course) => course.title),
): ParsedEnquiry {
  const matcher = buildMatcher(courseTitles);
  const result = emptyParsedEnquiry();
  const courses: string[] = [];
  const extraPhones: string[] = [];
  const extraEmails: string[] = [];
  const remarks: string[] = [];
  const free: string[] = [];
  let labelledExperience = "";
  let chatSender = "";

  const lines = input.replace(/\r\n?/g, "\n").split("\n");
  for (const rawLine of lines) {
    let line = rawLine.replace(/[‎‏‪-‮]/g, "").trim();
    if (!line) continue;

    const chat = CHAT_PREFIX.exec(line);
    if (chat) {
      const sender = chat[1].trim();
      const senderPhone = tidyPhone(sender);
      if (senderPhone) {
        if (!result.phone) result.phone = senderPhone;
      } else if (/^you$/i.test(sender)) {
        continue; // the counsellor's own replies say nothing about the student
      } else if (!chatSender) {
        chatSender = sender;
      }
      line = chat[2].trim();
      if (!line || /^<media omitted>$/i.test(line)) continue;
    }

    let labelled = false;
    for (const [field, pattern] of LABELS) {
      const match = pattern.exec(line);
      if (!match) continue;
      const value = (match[match.length - 1] ?? "").trim();
      labelled = true;
      if (!value) break;
      switch (field) {
        case "name":
          if (!result.name) result.name = titleCase(value);
          break;
        case "phone": {
          const phone = tidyPhone(value);
          if (phone && !result.phone) result.phone = phone;
          else if (phone) extraPhones.push(phone);
          else remarks.push(value);
          break;
        }
        case "email": {
          const email = value.match(EMAIL)?.[0]?.toLowerCase();
          if (email && !result.email) result.email = email;
          else remarks.push(value);
          break;
        }
        case "courseInterest": {
          const found = takeCourses(value, matcher);
          if (found.titles.length) {
            for (const title of found.titles) if (!courses.includes(title)) courses.push(title);
          } else courses.push(value);
          break;
        }
        case "city":
          if (!result.city) result.city = placeFromLabel(value);
          break;
        case "qualification":
          if (!result.qualification) {
            result.qualification = takeQualification(value).qualification || value;
          }
          break;
        case "experienceLevel":
          labelledExperience = value;
          break;
        case "modePreference":
          result.modePreference = modeFrom(value) || result.modePreference;
          break;
        case "callbackTime":
          if (!result.callbackTime) result.callbackTime = value;
          break;
        default:
          remarks.push(value);
      }
      break;
    }
    if (!labelled) free.push(line);
  }

  // Free text: numbers and emails first, so they never reach the name or remark.
  const freeLines = free.map((line) =>
    line
      .replace(EMAIL, (email) => {
        const lower = email.toLowerCase();
        if (!result.email) result.email = lower;
        else if (lower !== result.email) extraEmails.push(lower);
        return " ";
      })
      .replace(PHONE_RUN, (run) => {
        const phone = tidyPhone(run);
        if (!phone) return run;
        if (!result.phone) result.phone = phone;
        else if (phone !== result.phone && !extraPhones.includes(phone)) extraPhones.push(phone);
        return " ";
      }),
  );

  let text = freeLines.join("\n");
  // Read before anything is lifted out: "3 years experience in TCS" stays in the remark.
  const freeExperience = experienceFrom(text);
  const freeMode = modeFrom(text);

  if (!result.name) {
    const introduced = takeIntroducedName(text);
    if (introduced.name) {
      result.name = introduced.name;
      text = introduced.rest;
    }
  }

  const found = takeCourses(text, matcher);
  for (const title of found.titles) if (!courses.includes(title)) courses.push(title);
  text = found.rest;

  if (!result.callbackTime) {
    const callback = takeCallback(text);
    result.callbackTime = callback.callbackTime;
    text = callback.rest;
  }
  if (!result.qualification) {
    const qualification = takeQualification(text);
    result.qualification = qualification.qualification;
    text = qualification.rest;
  }
  if (!result.city) {
    const place = takePlace(text);
    result.city = place.city;
    text = place.rest;
  }

  if (labelledExperience) {
    result.experienceLevel =
      /^(?:0|nil|none|no|na|n\/a|fresher)\b/i.test(labelledExperience) ? "Fresher" : "Experienced";
    if (result.experienceLevel === "Experienced") remarks.push(`Experience: ${labelledExperience}`);
  } else {
    result.experienceLevel = freeExperience;
  }
  if (!result.modePreference) result.modePreference = freeMode;

  if (!result.name) {
    // A line that is only a name ("Rahul Patil" from a pasted contact card).
    const lines2 = text.split("\n");
    const index = lines2.findIndex((line) => looksLikeName(line.replace(GREETING, "")));
    if (index >= 0) {
      result.name = titleCase(lines2[index].replace(GREETING, "").trim());
      lines2.splice(index, 1);
      text = lines2.join("\n");
    } else if (chatSender) {
      result.name = titleCase(chatSender);
    }
  }

  result.courseInterest = courses.join(", ");
  const leftover = cleanRemark(text);
  result.remark = [
    leftover,
    ...remarks,
    ...extraPhones.map((phone) => `Other number: ${phone}`),
    ...extraEmails.map((email) => `Other email: ${email}`),
  ]
    .filter(Boolean)
    .join("\n");
  return result;
}
