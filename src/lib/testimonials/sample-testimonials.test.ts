import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isSampleTestimonial } from "./sample-testimonials";

const seedDay = new Date("2026-04-09T10:30:00Z");

describe("sample testimonial filter", () => {
  it("hides a seeded sample row", () => {
    assert.ok(isSampleTestimonial({ name: "Priya Sharma", createdAt: seedDay }));
    assert.ok(isSampleTestimonial({ name: "  saurabh JADHAV ", createdAt: seedDay }));
  });

  it("keeps a real student who shares a sample name but was added later", () => {
    assert.ok(!isSampleTestimonial({ name: "Priya Sharma", createdAt: new Date("2026-11-02") }));
  });

  it("keeps the two seed-batch rows that look like real Google reviews", () => {
    assert.ok(!isSampleTestimonial({ name: "Amit Patil", createdAt: seedDay }));
    assert.ok(!isSampleTestimonial({ name: "Bhushan Patil", createdAt: seedDay }));
  });

  it("hides a sample name with no usable date", () => {
    assert.ok(isSampleTestimonial({ name: "Karan Singh", createdAt: null }));
  });
});
