import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { guessCourseSlug } from "./course-match";

describe("guessCourseSlug", () => {
  it("finds the course a loose interest names", () => {
    assert.equal(guessCourseSlug("Java full stack"), "java-full-stack-training-in-pune");
    assert.equal(guessCourseSlug("Java Full Stack Training in Pune"), "java-full-stack-training-in-pune");
    assert.equal(guessCourseSlug("python full-stack"), "python-full-stack-training-in-pune");
  });

  it("does not guess from a single vague word or nothing", () => {
    assert.equal(guessCourseSlug("Java"), null);
    assert.equal(guessCourseSlug(""), null);
    assert.equal(guessCourseSlug(null), null);
  });
});
