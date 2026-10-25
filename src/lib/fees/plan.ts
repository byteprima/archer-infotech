/**
 * Fee arithmetic for a student in a batch: splitting a fee into instalments,
 * applying payments to the plan, and the words on a receipt.
 *
 * All amounts are PAISE (integers), as everywhere money is stored — see
 * src/lib/admissions/money.ts. Pure functions, so they can be tested without
 * a database and used on both server and browser.
 */

import { formatPaise } from "@/lib/admissions/money";

export const PAYMENT_MODE_LABELS: Record<string, string> = {
  CASH: "Cash",
  UPI: "UPI",
  CARD: "Card",
  BANK_TRANSFER: "Bank transfer",
  CHEQUE: "Cheque",
};

/** "2026-10-26" + n months, keeping the day where the month allows it. */
export function addMonths(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

/**
 * Split a fee into `count` instalments, `intervalMonths` apart.
 *
 * Every instalment is a whole number of rupees; whatever does not divide
 * evenly goes on the first one, so the plan always adds up to the fee exactly.
 */
export function splitInstallments(
  totalPaise: number,
  count: number,
  firstDate: string,
  intervalMonths = 1,
): { dueDate: string; amount: number }[] {
  const n = Math.max(1, Math.min(24, Math.floor(count)));
  const base = Math.floor(totalPaise / n / 100) * 100;
  const rows = Array.from({ length: n }, (_, i) => ({
    dueDate: addMonths(firstDate, i * intervalMonths),
    amount: base,
  }));
  rows[0].amount += totalPaise - base * n;
  return rows;
}

export type InstallmentState = "PAID" | "PART_PAID" | "DUE" | "OVERDUE";
export type FeeState = "NOT_DECIDED" | "NO_PLAN" | "PAID" | "OVERDUE" | "DUE";

export interface InstallmentInput {
  seq: number;
  dueDate: Date;
  amount: number;
}

export interface FeeSummary {
  state: FeeState;
  finalFee: number | null;
  paid: number;
  balance: number;
  installments: (InstallmentInput & { paid: number; state: InstallmentState })[];
  nextDue: { dueDate: Date; amount: number } | null;
}

function dayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
}

/**
 * Where a student stands: what has been paid, what is left, and each
 * instalment's state. Payments are applied to the instalments in date order,
 * so a part payment fills the earliest instalment first.
 */
export function summariseFees(
  finalFee: number | null,
  installments: InstallmentInput[],
  paid: number,
  today: Date = new Date(),
): FeeSummary {
  if (finalFee === null) {
    return { state: "NOT_DECIDED", finalFee, paid, balance: 0, installments: [], nextDue: null };
  }
  const balance = Math.max(0, finalFee - paid);
  const todayKey = dayKey(today);
  let left = paid;

  const rows = [...installments]
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime() || a.seq - b.seq)
    .map((inst) => {
      const applied = Math.min(inst.amount, Math.max(0, left));
      left -= applied;
      const state: InstallmentState =
        applied >= inst.amount
          ? "PAID"
          : dayKey(inst.dueDate) < todayKey
            ? "OVERDUE"
            : applied > 0
              ? "PART_PAID"
              : "DUE";
      return { ...inst, paid: applied, state };
    });

  const open = rows.find((r) => r.state !== "PAID");
  const nextDue = open ? { dueDate: open.dueDate, amount: open.amount - open.paid } : null;

  const state: FeeState =
    balance === 0
      ? "PAID"
      : rows.length === 0
        ? "NO_PLAN"
        : rows.some((r) => r.state === "OVERDUE")
          ? "OVERDUE"
          : "DUE";

  return { state, finalFee, paid, balance, installments: rows, nextDue };
}

export const FEE_STATE_LABELS: Record<FeeState, string> = {
  NOT_DECIDED: "Fee not decided",
  NO_PLAN: "No instalment plan",
  PAID: "Fully paid",
  OVERDUE: "Overdue",
  DUE: "On track",
};

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(n: number): string {
  return n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`;
}

function threeDigits(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  return [hundred ? `${ONES[hundred]} Hundred` : "", rest ? twoDigits(rest) : ""].filter(Boolean).join(" ");
}

/** Indian numbering in words: 125000 → "One Lakh Twenty Five Thousand". */
export function numberInWords(value: number): string {
  let n = Math.floor(value);
  if (n === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(n / 1_00_00_000);
  n %= 1_00_00_000;
  const lakh = Math.floor(n / 1_00_000);
  n %= 1_00_000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  if (crore) parts.push(`${numberInWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (n) parts.push(threeDigits(n));
  return parts.join(" ");
}

/** "Rupees Five Thousand Only", with paise when there are any. */
export function rupeesInWords(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const rest = paise % 100;
  return `Rupees ${numberInWords(rupees)}${rest ? ` and ${twoDigits(rest)} Paise` : ""} Only`;
}

const dateText = (date: Date) =>
  date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** The WhatsApp message sent with a receipt. */
export function receiptMessage(input: {
  name: string;
  course: string;
  receiptNumber: string;
  amount: number;
  paidAt: Date;
  mode: string;
  paidTotal: number;
  finalFee: number | null;
  nextDue: { dueDate: Date; amount: number } | null;
}): string {
  const first = input.name.trim().split(/\s+/)[0] ?? "";
  const lines = [
    `*Fee receipt ${input.receiptNumber}*`,
    "",
    `Hi ${first},`,
    "",
    `We have received ${formatPaise(input.amount)} towards your ${input.course} fees on ${dateText(input.paidAt)} (${PAYMENT_MODE_LABELS[input.mode] ?? input.mode}). Thank you!`,
  ];
  if (input.finalFee !== null) {
    const balance = Math.max(0, input.finalFee - input.paidTotal);
    lines.push("", `Total paid: ${formatPaise(input.paidTotal)} of ${formatPaise(input.finalFee)}`);
    lines.push(balance === 0 ? "Your fees are fully paid." : `Balance: ${formatPaise(balance)}`);
    if (balance > 0 && input.nextDue) {
      lines.push(`Next instalment: ${formatPaise(input.nextDue.amount)} due on ${dateText(input.nextDue.dueDate)}`);
    }
  }
  lines.push("", "Your receipt PDF is attached. Please keep it for your records.", "", "Archer Infotech · +91 9850 678451");
  return lines.join("\n");
}

/**
 * How many instalments, from the earliest, are fully covered by what has
 * been paid. Those are history: they can't be edited, moved or removed.
 */
export function paidInstallmentCount(plan: { dueDate: string; amount: number }[], paid: number): number {
  let left = paid;
  let count = 0;
  for (const row of [...plan].sort((a, b) => a.dueDate.localeCompare(b.dueDate))) {
    if (left < row.amount) break;
    left -= row.amount;
    count++;
  }
  return count;
}

/**
 * Keep the paid instalments and split what is left of the fee evenly over
 * `count` more, `intervalMonths` apart from `firstDate`.
 */
export function splitRemaining(
  finalFee: number,
  paidRows: { dueDate: string; amount: number }[],
  count: number,
  firstDate: string,
  intervalMonths = 1,
): { dueDate: string; amount: number }[] {
  const lockedTotal = paidRows.reduce((sum, r) => sum + r.amount, 0);
  const remaining = finalFee - lockedTotal;
  if (remaining <= 0) return paidRows;
  return [...paidRows, ...splitInstallments(remaining, count, firstDate, intervalMonths)];
}

/**
 * Null when `next` keeps every paid instalment of `current` exactly (same
 * date, same amount, still first); otherwise why it doesn't.
 */
export function checkPaidInstallmentsKept(
  current: { dueDate: string; amount: number }[],
  paid: number,
  next: { dueDate: string; amount: number }[],
): string | null {
  const sortedCurrent = [...current].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const sortedNext = [...next].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const locked = paidInstallmentCount(sortedCurrent, paid);
  for (let i = 0; i < locked; i++) {
    const was = sortedCurrent[i];
    const now = sortedNext[i];
    if (!now || now.dueDate !== was.dueDate || now.amount !== was.amount) {
      return `Instalment ${i + 1} (${formatPaise(was.amount)}, due ${was.dueDate.split("-").reverse().join("/")}) is already paid and can't be changed.`;
    }
  }
  return null;
}
