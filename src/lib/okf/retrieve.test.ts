import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { retrieveAnswer } from "./retrieve";

const reply = (q: string) => retrieveAnswer(q).reply;

describe("retrieveAnswer", () => {
  it("knows the Sangli centre", () => {
    assert.match(reply("Do you have a branch in Sangli?"), /416415/);
  });

  it("finds a tool taught inside a course", () => {
    assert.match(reply("Do you teach Power BI?"), /Power BI/);
    assert.match(reply("Do you teach Power BI?"), /Data Analytics/);
  });

  it("reads AI ML as Machine Learning", () => {
    assert.match(reply("AI ML course"), /\*\*Machine Learning\*\*/);
  });

  it("gives advice, not a cloud course, to a career switcher", () => {
    const r = retrieveAnswer("I am a mechanical engineer, can I switch to IT?");
    assert.doesNotMatch(r.reply, /GCP/);
    assert.equal(r.intent, "lead");
  });

  it("answers review questions with the verified figures", () => {
    assert.match(reply("how many reviews do you have on google"), /4\.9★ from 24 Google reviews/);
  });

  it("gives the student course certificate, not corporate certification", () => {
    assert.match(reply("Do you provide certificate?"), /completion certificate/);
  });

  it("points batch-date questions at the schedule", () => {
    assert.match(reply("what is the next batch date for python"), /batch-schedule/);
  });

  it("still sends a named course to that course", () => {
    assert.match(reply("data analytics course duration"), /\*\*Data Analytics\*\*/);
    assert.match(reply("python for freshers"), /Python/);
  });

  it("never claims 100% placement", () => {
    for (const q of ["placement", "do you guarantee job", "placement for freshers"]) {
      assert.doesNotMatch(reply(q), /100%/);
    }
  });
});
