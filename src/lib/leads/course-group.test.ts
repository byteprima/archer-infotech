import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  classifyCourseGroup,
  COURSE_GROUPS,
  effectiveCourseGroup,
  isCourseGroup,
} from "./course-group";

// Cases taken from the counselling team's own "Leads Merged by Course"
// workbook (2026-10-05), where every lead was filed by hand. The classifier
// agreed with 178 of its 179 distinct course entries.
const FILED_BY_THE_TEAM: Array<[string, string]> = [
  ["Java Full Stack", "Java Full Stack"],
  ["Core Java to Spring Boot", "Java Full Stack"],
  ["Full stack java", "Java Full Stack"],
  ["React + Spring Boot", "Java Full Stack"],
  ["Python Full Stack Development", "Python Full Stack"],
  ["Python / DSA / Data Science / Data Analytics", "Python Full Stack"],
  ["Power BI", "Data Analytics"],
  ["SQL", "Data Analytics"],
  ["Kubernetes, Docker, AWS Cloud Computing", "Cloud & DevOps"],
  ["AWS Cloud Computing, Python", "Cloud & DevOps"],
  ["Azure AZ-104 & AZ-700", "Cloud & DevOps"],
  ["MERN stack", "MERN / Web Development"],
  ["Full Stack", "MERN / Web Development"],
  ["Full stack developer, testing manual and automation", "MERN / Web Development"],
  ["Java Selenium Testing / Data Analytics", "Software Testing & QA"],
  ["Java + Playwright", "Software Testing & QA"],
  ["Python + Testing", "Software Testing & QA"],
  ["GenAI / LLM Testing", "Software Testing & QA"],
  ["AI & Data Science", "Data Science, ML & Data Engineering"],
  ["Data Engineering", "Data Science, ML & Data Engineering"],
  ["GCP (Vertex AI)", "Generative AI & AI Tools"],
  ["AI, Python Full Stack", "Generative AI & AI Tools"],
  [".NET/C# Programming, Angular Development", ".NET Full Stack"],
  ["C#", ".NET Full Stack"],
  ["Salesforce Admin + Developer, Data Analytics", "Salesforce"],
  ["Data Science Internship", "Internship / Apprenticeship"],
  ["Internship (MEAN/MERN)", "Internship / Apprenticeship"],
  ["C++ with DSA", "C / C++ / DSA"],
  ["C Programming, C++ Programming, Java Programming, Python Programming", "C / C++ / DSA"],
  ["Flutter", "Mobile App Development"],
  [
    "Android App Development, Java Programming, React.js Development, Software Testing & QA",
    "Mobile App Development",
  ],
  ["PostgreSQL Database", "Databases"],
  ["Trainer opportunity (Spring)", "Other"],
  ["Career guidance", "Other"],
];

describe("classifyCourseGroup", () => {
  it("files enquiries the way the counselling team does", () => {
    for (const [interest, group] of FILED_BY_THE_TEAM) {
      assert.equal(classifyCourseGroup(interest), group, interest);
    }
  });

  it("puts an empty interest under Not Specified, never null", () => {
    for (const blank of [null, undefined, "", "  ", "Not specified", "N/A"]) {
      assert.equal(classifyCourseGroup(blank), "Not Specified", String(blank));
    }
  });

  it("puts an unknown course under Other rather than dropping it", () => {
    assert.equal(classifyCourseGroup("Blockchain basics"), "Other");
  });

  it("only ever returns a known group", () => {
    for (const [interest] of FILED_BY_THE_TEAM) {
      assert.ok(isCourseGroup(classifyCourseGroup(interest)), interest);
    }
  });
});

describe("effectiveCourseGroup", () => {
  it("prefers the group a counsellor chose", () => {
    assert.equal(
      effectiveCourseGroup({ courseGroup: "Salesforce", courseInterest: "Java" }),
      "Salesforce",
    );
  });

  it("falls back to the classifier for a missing or stale group", () => {
    assert.equal(
      effectiveCourseGroup({ courseGroup: null, courseInterest: "Java" }),
      "Java Full Stack",
    );
    assert.equal(
      effectiveCourseGroup({ courseGroup: "Retired group", courseInterest: "Java" }),
      "Java Full Stack",
    );
  });

  it("keeps Other and Not Specified as the last two tabs", () => {
    assert.deepEqual(COURSE_GROUPS.slice(-2), ["Other", "Not Specified"]);
  });
});
