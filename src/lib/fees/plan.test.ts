import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { addMonths, numberInWords, receiptMessage, rupeesInWords, splitInstallments, summariseFees } from "./plan";

const d = (iso: string) => new Date(`${iso}T00:00:00+05:30`);

describe("splitInstallments", () => {
  it("adds up to the fee exactly, in whole rupees", () => {
    const rows = splitInstallments(40_000_00, 3, "2026-11-01");
    assert.deepEqual(
      rows.map((r) => r.amount),
      [13_334_00, 13_333_00, 13_333_00],
    );
    assert.equal(
      rows.reduce((s, r) => s + r.amount, 0),
      40_000_00,
    );
  });

  it("spaces them a month apart, clamping to month end", () => {
    assert.deepEqual(
      splitInstallments(30_000_00, 3, "2026-01-31").map((r) => r.dueDate),
      ["2026-01-31", "2026-02-28", "2026-03-31"],
    );
    assert.equal(addMonths("2026-11-15", 2), "2027-01-15");
  });
});

describe("summariseFees", () => {
  const plan = [
    { seq: 1, dueDate: d("2026-10-01"), amount: 10_000_00 },
    { seq: 2, dueDate: d("2026-11-01"), amount: 10_000_00 },
    { seq: 3, dueDate: d("2026-12-01"), amount: 10_000_00 },
  ];
  const today = d("2026-11-10");

  it("is not decided without a fee", () => {
    assert.equal(summariseFees(null, [], 0).state, "NOT_DECIDED");
  });

  it("applies payments to the earliest instalment first", () => {
    const s = summariseFees(30_000_00, plan, 15_000_00, today);
    assert.deepEqual(
      s.installments.map((i) => [i.paid, i.state]),
      [
        [10_000_00, "PAID"],
        [5_000_00, "OVERDUE"],
        [0, "DUE"],
      ],
    );
    assert.equal(s.state, "OVERDUE");
    assert.equal(s.balance, 15_000_00);
    assert.deepEqual(s.nextDue, { dueDate: d("2026-11-01"), amount: 5_000_00 });
  });

  it("is on track when nothing past due is unpaid", () => {
    const s = summariseFees(30_000_00, plan, 20_000_00, today);
    assert.equal(s.state, "DUE");
    assert.equal(s.nextDue?.amount, 10_000_00);
  });

  it("is fully paid when the balance is zero", () => {
    const s = summariseFees(30_000_00, plan, 30_000_00, today);
    assert.equal(s.state, "PAID");
    assert.equal(s.nextDue, null);
  });

  it("asks for a plan when a fee has none", () => {
    assert.equal(summariseFees(30_000_00, [], 0, today).state, "NO_PLAN");
  });
});

describe("words", () => {
  it("writes Indian numbering", () => {
    assert.equal(numberInWords(5000), "Five Thousand");
    assert.equal(numberInWords(125_000), "One Lakh Twenty Five Thousand");
    assert.equal(numberInWords(45_999), "Forty Five Thousand Nine Hundred Ninety Nine");
    assert.equal(numberInWords(1_00_00_000), "One Crore");
  });

  it("writes rupees and paise", () => {
    assert.equal(rupeesInWords(5_000_00), "Rupees Five Thousand Only");
    assert.equal(rupeesInWords(1_250_50), "Rupees One Thousand Two Hundred Fifty and Fifty Paise Only");
  });
});

describe("receiptMessage", () => {
  it("names the receipt, the amount and what is left", () => {
    const text = receiptMessage({
      name: "Asha Patil",
      course: "Java Full Stack",
      receiptNumber: "RCPT-2026-0001",
      amount: 10_000_00,
      paidAt: d("2026-10-26"),
      mode: "UPI",
      paidTotal: 10_000_00,
      finalFee: 30_000_00,
      nextDue: { dueDate: d("2026-11-26"), amount: 10_000_00 },
    });
    assert.match(text, /^\*Fee receipt RCPT-2026-0001\*/);
    assert.match(text, /Hi Asha,/);
    assert.match(text, /received ₹10,000 towards your Java Full Stack fees on 26 Oct 2026 \(UPI\)/);
    assert.match(text, /Total paid: ₹10,000 of ₹30,000/);
    assert.match(text, /Balance: ₹20,000/);
    assert.match(text, /Next instalment: ₹10,000 due on 26 Nov 2026/);
  });

  it("says fully paid when nothing is left", () => {
    const text = receiptMessage({
      name: "Asha",
      course: "Java",
      receiptNumber: "R",
      amount: 1_00,
      paidAt: d("2026-10-26"),
      mode: "CASH",
      paidTotal: 30_000_00,
      finalFee: 30_000_00,
      nextDue: null,
    });
    assert.match(text, /fully paid/);
    assert.doesNotMatch(text, /Next instalment/);
  });
});

describe("paid instalments", () => {
  const plan = [
    { dueDate: "2026-10-26", amount: 16_668_00 },
    { dueDate: "2026-11-26", amount: 16_666_00 },
    { dueDate: "2026-12-26", amount: 16_666_00 },
  ];

  it("counts the instalments fully covered by payments", async () => {
    const { paidInstallmentCount } = await import("./plan");
    assert.equal(paidInstallmentCount(plan, 16_668_00), 1);
    assert.equal(paidInstallmentCount(plan, 20_000_00), 1);
    assert.equal(paidInstallmentCount(plan, 0), 0);
    assert.equal(paidInstallmentCount(plan, 50_000_00), 3);
  });

  it("splits only what is left after the paid ones", async () => {
    const { splitRemaining } = await import("./plan");
    const rows = splitRemaining(50_000_00, [plan[0]], 2, "2026-12-01");
    assert.deepEqual(rows, [plan[0], { dueDate: "2026-12-01", amount: 16_666_00 }, { dueDate: "2027-01-01", amount: 16_666_00 }]);
  });

  it("refuses a plan that changes a paid instalment", async () => {
    const { checkPaidInstallmentsKept } = await import("./plan");
    assert.equal(checkPaidInstallmentsKept(plan, 16_668_00, [plan[0], { dueDate: "2026-12-01", amount: 33_332_00 }]), null);
    assert.match(
      checkPaidInstallmentsKept(plan, 16_668_00, [{ dueDate: "2026-10-26", amount: 10_000_00 }, { dueDate: "2026-11-26", amount: 40_000_00 }]) ?? "",
      /Instalment 1 \(₹16,668, due 26\/10\/2026\) is already paid/,
    );
    assert.equal(checkPaidInstallmentsKept(plan, 0, [{ dueDate: "2027-01-01", amount: 50_000_00 }]), null);
  });
});
