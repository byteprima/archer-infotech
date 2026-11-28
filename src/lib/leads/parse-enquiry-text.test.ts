import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { emptyParsedEnquiry, parseEnquiryText, tidyPhone } from "./parse-enquiry-text";

describe("tidyPhone", () => {
  it("keeps Indian mobiles as ten digits however they are written", () => {
    assert.equal(tidyPhone("98765 43210"), "9876543210");
    assert.equal(tidyPhone("+91 98765-43210"), "9876543210");
    assert.equal(tidyPhone("091 9876543210"), "9876543210");
    assert.equal(tidyPhone("09876543210"), "9876543210");
  });

  it("keeps foreign numbers with their country code", () => {
    assert.equal(tidyPhone("+1 415 555 0134"), "+14155550134");
  });

  it("rejects things that are not phones", () => {
    assert.equal(tidyPhone("2026"), null);
    assert.equal(tidyPhone("12345 67890"), null);
  });
});

describe("parseEnquiryText", () => {
  it("sorts a free-text WhatsApp message", () => {
    const parsed = parseEnquiryText(
      "hi sir my name is Rahul Patil 98765 43210 want java full stack details, weekend batch possible?",
    );
    assert.equal(parsed.name, "Rahul Patil");
    assert.equal(parsed.phone, "9876543210");
    assert.equal(parsed.courseInterest, "Java Full Stack Development");
    assert.match(parsed.remark, /weekend batch possible\?/);
    assert.doesNotMatch(parsed.remark, /rahul|9876|java/i);
  });

  it("reads labelled lines", () => {
    const parsed = parseEnquiryText(
      "Name: sneha kulkarni\nMobile No: +91 91234 56789\nCourse: data analyst\nRemark: call after 6pm",
    );
    assert.deepEqual(parsed, {
      ...emptyParsedEnquiry(),
      name: "Sneha Kulkarni",
      phone: "9123456789",
      courseInterest: "Data Analytics",
      remark: "call after 6pm",
    });
  });

  it("keeps an unknown labelled course as typed", () => {
    assert.equal(parseEnquiryText("Course: Power BI").courseInterest, "Power BI");
  });

  it("reads a pasted contact card", () => {
    const parsed = parseEnquiryText("Amit Shinde\n8805012345\nPython and SQL");
    assert.equal(parsed.name, "Amit Shinde");
    assert.equal(parsed.phone, "8805012345");
    assert.equal(parsed.courseInterest, "Core Python Programming, MySQL Database");
  });

  it("uses the sender of a copied WhatsApp chat line", () => {
    const parsed = parseEnquiryText(
      "[26/11/26, 10:15 am] Priya Deshmukh: Hello, gen ai course fees?\n[26/11/26, 10:16 am] You: Sure",
    );
    assert.equal(parsed.name, "Priya Deshmukh");
    assert.equal(parsed.courseInterest, "Generative AI");
    assert.match(parsed.remark, /fees\?/);
  });

  it("takes the phone from a chat line sent by an unsaved number", () => {
    const parsed = parseEnquiryText("26/11/2026, 10:15 - +91 99220 11223: I am Kunal from Kothrud, devops?");
    assert.equal(parsed.phone, "9922011223");
    assert.equal(parsed.name, "Kunal");
    assert.equal(parsed.courseInterest, "DevOps Engineering");
    assert.equal(parsed.city, "Kothrud, Pune");
  });

  it("puts a second number in the remark", () => {
    const parsed = parseEnquiryText("Rohit 9876543210, father 9123456789");
    assert.equal(parsed.phone, "9876543210");
    assert.match(parsed.remark, /Other number: 9123456789/);
  });

  it("stops the name at a full stop", () => {
    const parsed = parseEnquiryText("Hello I am Test Kale. 9000012345. data analyst course, call after 6pm");
    assert.equal(parsed.name, "Test Kale");
    assert.equal(parsed.courseInterest, "Data Analytics");
    assert.equal(parsed.callbackTime, "after 6pm");
    assert.equal(parsed.remark, "");
  });

  it("keeps initials in a name", () => {
    assert.equal(parseEnquiryText("my name is R. K. Patil, java").name, "R. K. Patil");
  });

  it("prefers the longest course name", () => {
    assert.equal(parseEnquiryText("python full stack").courseInterest, "Python Full Stack Development");
  });

  it("returns empty fields for empty text", () => {
    assert.deepEqual(parseEnquiryText("  "), emptyParsedEnquiry());
  });

  it("picks out every field from a long free-text message", () => {
    const parsed = parseEnquiryText(
      "Hello sir, I am Neha Joshi from Karve Nagar. BE computer 2024 passout, fresher. " +
        "Interested in data science online batch. Email neha.j@gmail.com, 9822012345. " +
        "Please call after 6 pm. Fees?",
    );
    assert.equal(parsed.name, "Neha Joshi");
    assert.equal(parsed.phone, "9822012345");
    assert.equal(parsed.email, "neha.j@gmail.com");
    assert.equal(parsed.courseInterest, "Data Science");
    assert.equal(parsed.city, "Karve Nagar, Pune");
    assert.equal(parsed.qualification, "B.E. (Computer)");
    assert.equal(parsed.experienceLevel, "Fresher");
    assert.equal(parsed.modePreference, "Online");
    assert.equal(parsed.callbackTime, "after 6 pm");
    assert.match(parsed.remark, /Fees\?/);
    assert.doesNotMatch(parsed.remark, /neha|9822|karve|computer|6 pm|email/i);
  });

  it("recognises working professionals and keeps their details in the remark", () => {
    const parsed = parseEnquiryText("Kiran here, 3 years experience in TCS as tester, want devops offline, staying in Hinjawadi");
    assert.equal(parsed.experienceLevel, "Experienced");
    assert.equal(parsed.modePreference, "Offline");
    assert.equal(parsed.city, "Hinjewadi, Pune");
    assert.equal(parsed.courseInterest, "DevOps Engineering");
    assert.match(parsed.remark, /3 years experience in TCS/);
  });

  it("reads Hinglish and Marathi introductions", () => {
    assert.equal(parseEnquiryText("mera naam Rohit Pawar hai, python sikhna hai").name, "Rohit Pawar");
    assert.equal(parseEnquiryText("maza naav Sagar Jadhav ahe, Sangli").name, "Sagar Jadhav");
    assert.equal(parseEnquiryText("maza naav Sagar Jadhav ahe, Sangli").city, "Sangli");
    assert.equal(parseEnquiryText("[26/11/26, 9:02 pm] Akash: sir mi Akash Shinde, Satara").name, "Akash Shinde");
  });

  it("does not mistake ordinary words for degrees or places", () => {
    const parsed = parseEnquiryText("Can you call me, it would be great to be in the java batch");
    assert.equal(parsed.qualification, "");
    assert.equal(parsed.city, "");
  });

  it("reads the extra labelled fields", () => {
    const parsed = parseEnquiryText(
      "Name: Amol\nEmail: AMOL@Example.com\nCity: kothrud\nQualification: BCA\nExperience: 2 years\nMode: Online\nBest time to call: evening",
    );
    assert.equal(parsed.email, "amol@example.com");
    assert.equal(parsed.city, "Kothrud, Pune");
    assert.equal(parsed.qualification, "BCA");
    assert.equal(parsed.experienceLevel, "Experienced");
    assert.equal(parsed.modePreference, "Online");
    assert.equal(parsed.callbackTime, "evening");
    assert.match(parsed.remark, /Experience: 2 years/);
  });

  it("treats both modes as no preference", () => {
    assert.equal(parseEnquiryText("online or offline both ok").modePreference, "No preference");
  });
});
