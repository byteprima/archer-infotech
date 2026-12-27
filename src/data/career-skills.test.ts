import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { careerSkillsCourses, totalHours, aptitudeSample, CAREER_SKILLS_CATEGORY } from "./career-skills";
import { courses, getCoursesByCategory } from "./courses";
import { buildSyllabusMarkdown, syllabusFilename } from "../lib/courses/career-skills-syllabus";
import { careerSkillsEnquirySchema, enquiryCourseTitle } from "../lib/courses/career-skills-enquiry-schema";

/** Totals from the owner's curriculum documents (02_ and 03_ files). */
const EXPECTED = { "aptitude-reasoning": 100, "english-communication": 80 } as const;

describe("Career & Employability Skills curricula", () => {
  for (const course of Object.values(careerSkillsCourses)) {
    describe(course.title, () => {
      it("has 14 unique, consecutive modules", () => {
        assert.equal(course.modules.length, 14);
        assert.deepEqual(course.modules.map((m) => m.position), Array.from({ length: 14 }, (_, i) => i + 1));
        assert.equal(new Set(course.modules.map((m) => m.title)).size, 14);
      });
      it(`adds up to ${EXPECTED[course.id]} guided hours`, () => {
        assert.equal(totalHours(course), EXPECTED[course.id]);
      });
      it("gives every module topics and a practice task", () => {
        for (const m of course.modules) {
          assert.ok(m.topics.length >= 3, `${m.title} topics`);
          assert.ok(m.practice.length > 20, `${m.title} practice`);
          assert.ok(m.hours > 0);
        }
      });
      it("has an assessment that totals 100%", () => {
        assert.equal(course.assessment.rows.reduce((s, r) => s + r.weight, 0), 100);
      });
      it("is registered exactly once in the catalogue, in its category", () => {
        const hits = courses.filter((c) => c.slug === course.slug);
        assert.equal(hits.length, 1);
        assert.equal(hits[0].id, course.id);
        assert.equal(hits[0].categorySlug, CAREER_SKILLS_CATEGORY.slug);
        assert.equal(hits[0].modules.length, 14);
      });
      it("builds a Markdown syllabus with the right title, modules and hours", () => {
        const md = buildSyllabusMarkdown(course);
        assert.ok(md.startsWith(`# ${course.title}\n`));
        assert.ok(md.includes(`${EXPECTED[course.id]} guided hours · 14 modules`));
        for (const m of course.modules) assert.ok(md.includes(`${m.title} (${m.hours} hours)`), m.title);
        assert.ok(!/master prompt|Claude Code/i.test(md), "no internal prompt text");
        assert.ok(syllabusFilename(course).endsWith(".md"));
      });
      it("makes no fee, placement-rate or rating claims", () => {
        const text = JSON.stringify(course);
        assert.ok(!/100% placement|placement guarantee|guaranteed job|\b\d(\.\d)?★/i.test(text));
      });
    });
  }

  it("the category has exactly the two courses", () => {
    assert.deepEqual(getCoursesByCategory(CAREER_SKILLS_CATEGORY.slug).map((c) => c.id).sort(), [
      "aptitude-reasoning",
      "english-communication",
    ]);
  });

  it("the aptitude sample's correct answer is 72%", () => {
    assert.equal(aptitudeSample.options.find((o) => o.id === aptitudeSample.correct)?.label, "72%");
  });
});

describe("career skills enquiry validation", () => {
  const valid = {
    courseId: "aptitude-reasoning",
    name: "Test Learner",
    phone: "9000000000",
    email: "",
    status: "Student",
    mode: "No preference",
    contactConsent: true,
  } as const;

  it("accepts both course IDs and 'both'", () => {
    assert.ok(enquiryCourseTitle("aptitude-reasoning"));
    assert.ok(enquiryCourseTitle("english-communication"));
    assert.ok(enquiryCourseTitle("both")?.includes(" + "));
    assert.ok(careerSkillsEnquirySchema.safeParse(valid).success);
  });
  it("rejects unknown course IDs", () => {
    assert.equal(enquiryCourseTitle("java-full-stack"), null);
    assert.equal(enquiryCourseTitle(""), null);
  });
  it("rejects missing consent, bad phone and bad status", () => {
    assert.equal(careerSkillsEnquirySchema.safeParse({ ...valid, contactConsent: false }).success, false);
    assert.equal(careerSkillsEnquirySchema.safeParse({ ...valid, phone: "12345" }).success, false);
    assert.equal(careerSkillsEnquirySchema.safeParse({ ...valid, status: "Manager" }).success, false);
  });
});
