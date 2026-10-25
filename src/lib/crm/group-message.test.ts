import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  GROUP_MESSAGE_KINDS,
  GROUP_MESSAGE_KIND_CONFIG,
  describeBatch,
  fillGroupMessage,
  fillGroupSubject,
  formatMessageAmount,
  formatMessageDate,
  formatMessageTime,
  groupMessageLabel,
  groupMessageWaLink,
} from "./group-message";

const invite = {
  course: "Data Analytics",
  date: "2026-10-28",
  time: "17:30",
  venue: "at our Kothrud centre",
  trainer: "Yogesh Patil",
};
const tpl = (kind: keyof typeof GROUP_MESSAGE_KIND_CONFIG) => GROUP_MESSAGE_KIND_CONFIG[kind].template;

describe("demo invite", () => {
  it("puts the subject in bold on the first line", () => {
    const text = fillGroupMessage("DEMO_INVITE", tpl("DEMO_INVITE"), invite, "Vivek Dome");
    assert.ok(text.startsWith("*Demo session: Data Analytics*\n\n"), text);
  });

  it("greets by first name and fills every placeholder", () => {
    const text = fillGroupMessage("DEMO_INVITE", tpl("DEMO_INVITE"), invite, "Vivek Dome");
    assert.match(text, /Hi Vivek,/);
    assert.match(text, /on Wednesday, 28 October at 5:30 pm, at our Kothrud centre\./);
    assert.match(text, /Trainer: Yogesh Patil/);
    assert.doesNotMatch(text, /\{|\}/);
  });

  it("greets without a name for a broadcast list", () => {
    assert.match(fillGroupMessage("DEMO_INVITE", tpl("DEMO_INVITE"), invite), /^Hi,$/m);
  });

  it("drops a line whose value is missing", () => {
    const text = fillGroupMessage("DEMO_INVITE", tpl("DEMO_INVITE"), { ...invite, trainer: "" }, "Vivek");
    assert.doesNotMatch(text, /Trainer/);
    assert.doesNotMatch(text, /\n\n\n/);
  });

  it("leaves unknown placeholders alone so a typo is visible", () => {
    assert.equal(fillGroupMessage("DEMO_INVITE", { subject: "", body: "See {fees}" }, invite), "See {fees}");
  });
});

describe("after demo and admission", () => {
  it("thanks for the demo and names the batch", () => {
    const text = fillGroupMessage(
      "AFTER_DEMO",
      tpl("AFTER_DEMO"),
      { course: "Java Full Stack", demo_date: "2026-10-28", batch: "Weekend batch from 7 November" },
      "Asha Patil",
    );
    assert.match(text, /^\*Thank you for attending the Java Full Stack demo\*/);
    assert.match(text, /Hi Asha,/);
    assert.match(text, /demo session on Wednesday, 28 October\./);
    assert.match(text, /Our next batch: Weekend batch from 7 November/);
  });

  it("asks for the amount in rupees by the deadline", () => {
    const text = fillGroupMessage(
      "ADMISSION_CONFIRM",
      tpl("ADMISSION_CONFIRM"),
      { course: "Java Full Stack", amount: "5000", deadline: "2026-10-31", payment: "UPI", batch: "" },
      "Asha",
    );
    assert.match(text, /admission amount of ₹5,000 by Saturday, 31 October\./);
    assert.doesNotMatch(text, /Batch:/);
    assert.match(text, /You can pay by: UPI/);
  });

  it("fills every kind's default template with no leftover placeholder", () => {
    const values = {
      course: "C",
      date: "2026-01-01",
      time: "09:00",
      venue: "here",
      trainer: "T",
      demo_date: "2026-01-01",
      batch: "B",
      amount: "1",
      deadline: "2026-01-02",
      payment: "UPI",
    };
    for (const kind of GROUP_MESSAGE_KINDS) {
      const text = fillGroupMessage(kind, tpl(kind), values, "Rahul");
      assert.doesNotMatch(text, /\{|\}/, kind);
      assert.match(text, /Hi Rahul,/, kind);
    }
  });

  it("gives the subject without bold markers", () => {
    assert.equal(fillGroupSubject("DEMO_INVITE", tpl("DEMO_INVITE"), invite), "Demo session: Data Analytics");
  });

  it("labels its own template values only", () => {
    assert.equal(groupMessageLabel("AFTER_DEMO"), "After-demo message");
    assert.equal(groupMessageLabel("FEES"), undefined);
  });
});

describe("formatting", () => {
  it("formats dates, times and rupees", () => {
    assert.equal(formatMessageDate("2026-10-28"), "Wednesday, 28 October");
    assert.equal(formatMessageTime("09:05"), "9:05 am");
    assert.equal(formatMessageTime("12:00"), "12:00 pm");
    assert.equal(formatMessageTime("00:15"), "12:15 am");
    assert.equal(formatMessageAmount("15000"), "₹15,000");
    assert.equal(formatMessageAmount("₹2,500"), "₹2,500");
  });

  it("describes a batch", () => {
    assert.equal(
      describeBatch({
        batchName: "Java FS - Oct Weekend",
        courseName: "Java",
        startDate: "2026-10-24T00:00:00+05:30",
        timing: "Sat-Sun 10:00-13:00",
      }),
      "Java FS - Oct Weekend, from Saturday, 24 October, Sat-Sun 10:00-13:00",
    );
  });

  it("builds a wa.me link with the text encoded", () => {
    assert.equal(groupMessageWaLink("919876543210", "Hi & bye"), "https://wa.me/919876543210?text=Hi%20%26%20bye");
  });
});
