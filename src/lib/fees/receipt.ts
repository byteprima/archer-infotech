/**
 * A fee receipt as printable HTML and as a PDF. Server only.
 *
 * Both are built from the same ReceiptData so they can never disagree. The
 * PDF uses a built-in font with no ₹ glyph, so it writes "Rs."; the HTML
 * page uses ₹.
 */

import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import { siteConfig } from "@/data/site-config";
import { PAYMENT_MODE_LABELS, rupeesInWords } from "@/lib/fees/plan";

export interface ReceiptData {
  receiptNumber: string;
  amount: number;
  paidAt: Date;
  mode: string;
  reference: string | null;
  note: string | null;
  cancelledAt: Date | null;
  cancelReason: string | null;
  studentName: string;
  phone: string;
  email: string | null;
  enquiryNumber: string | null;
  courseName: string;
  batchName: string | null;
  startDate: Date;
  timing: string;
  finalFee: number | null;
  paidToDate: number;
}

const dateText = (date: Date) =>
  date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

function money(paise: number, symbol: "₹" | "Rs."): string {
  const value = (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return symbol === "₹" ? `₹${value}` : `Rs. ${value}`;
}

function address(): string {
  const a = siteConfig.contact.address;
  return `${a.line1}, ${a.line2}, ${a.city}, ${a.state} - ${a.pincode}`;
}

/** Label/value rows shared by both formats. */
function rows(r: ReceiptData, symbol: "₹" | "Rs."): [string, string][] {
  const list: [string, string][] = [
    ["Received from", r.studentName],
    ["Mobile", r.phone],
  ];
  if (r.enquiryNumber) list.push(["Enquiry no.", r.enquiryNumber]);
  list.push(
    ["Course", r.courseName],
    ["Batch", `${r.batchName || r.courseName} (from ${dateText(r.startDate)}, ${r.timing})`],
    ["Payment mode", PAYMENT_MODE_LABELS[r.mode] ?? r.mode],
  );
  if (r.reference) list.push(["Reference", r.reference]);
  if (r.note) list.push(["Note", r.note]);
  if (r.finalFee !== null && !r.cancelledAt) {
    list.push(
      ["Total course fee", money(r.finalFee, symbol)],
      ["Paid to date", money(r.paidToDate, symbol)],
      ["Balance", money(Math.max(0, r.finalFee - r.paidToDate), symbol)],
    );
  }
  return list;
}

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function receiptHtml(r: ReceiptData, paymentId: number, autoPrint: boolean): string {
  const body = rows(r, "₹")
    .map(([k, v]) => `<tr><th>${escape(k)}</th><td>${escape(v)}</td></tr>`)
    .join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(r.receiptNumber)} · ${escape(r.studentName)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f1f5f9; font: 14px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: #0f172a; }
  .bar { max-width: 760px; margin: 16px auto 0; display: flex; gap: 8px; justify-content: flex-end; padding: 0 16px; }
  .bar a, .bar button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #0f172a; cursor: pointer; text-decoration: none; }
  .bar .primary { background: #0f2a4a; color: #fff; border-color: #0f2a4a; }
  .sheet { position: relative; max-width: 760px; margin: 12px auto 32px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 36px 40px; overflow: hidden; }
  header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 2px solid #0f2a4a; padding-bottom: 16px; }
  h1 { margin: 0; font-size: 22px; color: #0f2a4a; }
  .muted { color: #475569; font-size: 12px; }
  .title { text-align: right; }
  .title strong { display: block; font-size: 18px; letter-spacing: .08em; color: #0f2a4a; }
  .amount { margin: 22px 0; padding: 16px 18px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; }
  .amount b { font-size: 26px; color: #0f2a4a; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 8px 0; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
  th { width: 34%; color: #475569; font-weight: 500; }
  footer { margin-top: 36px; display: flex; justify-content: space-between; align-items: flex-end; }
  .sign { text-align: center; border-top: 1px solid #94a3b8; padding-top: 6px; min-width: 180px; color: #475569; font-size: 12px; }
  .void { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
  .void span { transform: rotate(-24deg); font-size: 84px; font-weight: 800; color: rgba(220, 38, 38, .16); letter-spacing: .1em; }
  .reason { margin-top: 12px; color: #b91c1c; font-weight: 600; }
  @media print { body { background: #fff; } .bar { display: none; } .sheet { border: 0; margin: 0; max-width: none; padding: 12mm; } }
</style></head>
<body>
<div class="bar"><a href="/admin/crm/receipts/${paymentId}/pdf">Download PDF</a><button class="primary" onclick="window.print()">Print</button></div>
<div class="sheet">
  ${r.cancelledAt ? '<div class="void"><span>CANCELLED</span></div>' : ""}
  <header>
    <div><h1>${escape(siteConfig.name)}</h1>
      <div class="muted">${escape(address())}</div>
      <div class="muted">${escape(siteConfig.contact.phone)} · ${escape(siteConfig.contact.email)} · ${escape(siteConfig.url.replace(/^https?:\/\//, ""))}</div></div>
    <div class="title"><strong>FEE RECEIPT</strong><div>${escape(r.receiptNumber)}</div><div class="muted">${escape(dateText(r.paidAt))}</div></div>
  </header>
  <div class="amount"><div class="muted">Amount received</div><b>${escape(money(r.amount, "₹"))}</b><div>${escape(rupeesInWords(r.amount))}</div></div>
  <table>${body}</table>
  ${r.cancelledAt ? `<div class="reason">Cancelled on ${escape(dateText(r.cancelledAt))}${r.cancelReason ? `: ${escape(r.cancelReason)}` : ""}</div>` : ""}
  <footer><div class="muted">This is a computer-generated receipt.</div><div class="sign">Authorised signatory</div></footer>
</div>
${autoPrint ? "<script>window.addEventListener('load', () => window.print());</script>" : ""}
</body></html>`;
}

/** Wrap text to a width, breaking on spaces. */
function wrap(text: string, width: number, size: number, measure: (t: string, s: number) => number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next, size) > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The PDF's built-in font is WinAnsi: anything outside it is replaced. */
const ansi = (text: string) => text.replace(/₹/g, "Rs.").replace(/[–—]/g, "-").replace(/[^\x20-\x7E]/g, "?");

export async function receiptPdf(r: ReceiptData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${r.receiptNumber} - ${ansi(r.studentName)}`);
  pdf.setAuthor(siteConfig.name);
  const page = pdf.addPage([595.28, 841.89]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.06, 0.16, 0.29);
  const grey = rgb(0.28, 0.33, 0.41);
  const measure = (t: string, s: number) => font.widthOfTextAtSize(t, s);
  const left = 48;
  const right = 595.28 - 48;
  let y = 790;

  const text = (t: string, x: number, size = 10, f = font, color = rgb(0.06, 0.09, 0.16)) =>
    page.drawText(ansi(t), { x, y, size, font: f, color });

  // Header
  text(siteConfig.name, left, 18, bold, navy);
  const title = "FEE RECEIPT";
  page.drawText(title, { x: right - bold.widthOfTextAtSize(title, 14), y, size: 14, font: bold, color: navy });
  y -= 16;
  for (const line of wrap(ansi(address()), 300, 8.5, measure)) {
    text(line, left, 8.5, font, grey);
    y -= 11;
  }
  text(`${siteConfig.contact.phone}  |  ${siteConfig.contact.email}`, left, 8.5, font, grey);
  const no = ansi(r.receiptNumber);
  page.drawText(no, { x: right - font.widthOfTextAtSize(no, 10), y: 774, size: 10, font });
  const when = ansi(dateText(r.paidAt));
  page.drawText(when, { x: right - font.widthOfTextAtSize(when, 9), y: 761, size: 9, font, color: grey });
  y -= 14;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 1.5, color: navy });
  y -= 34;

  // Amount box
  page.drawRectangle({ x: left, y: y - 30, width: right - left, height: 62, color: rgb(0.97, 0.98, 0.99), borderColor: rgb(0.89, 0.91, 0.94), borderWidth: 1 });
  y += 14;
  text("Amount received", left + 14, 9, font, grey);
  y -= 22;
  text(money(r.amount, "Rs."), left + 14, 20, bold, navy);
  y -= 16;
  text(rupeesInWords(r.amount), left + 14, 9.5);
  y -= 40;

  // Rows
  for (const [label, value] of rows(r, "Rs.")) {
    const lines = wrap(ansi(value), right - left - 170, 10, measure);
    text(label, left, 10, font, grey);
    lines.forEach((line, i) => {
      page.drawText(line, { x: left + 170, y: y - i * 13, size: 10, font });
    });
    y -= 13 * lines.length + 8;
    page.drawLine({ start: { x: left, y: y + 4 }, end: { x: right, y: y + 4 }, thickness: 0.5, color: rgb(0.93, 0.95, 0.97) });
  }

  if (r.cancelledAt) {
    y -= 8;
    text(`Cancelled on ${dateText(r.cancelledAt)}${r.cancelReason ? `: ${r.cancelReason}` : ""}`, left, 10, bold, rgb(0.73, 0.11, 0.11));
    page.drawText("CANCELLED", {
      x: 120,
      y: 330,
      size: 86,
      font: bold,
      color: rgb(0.86, 0.15, 0.15),
      opacity: 0.15,
      rotate: degrees(24),
    });
  }

  // Footer
  y = 120;
  text("This is a computer-generated receipt.", left, 8.5, font, grey);
  page.drawLine({ start: { x: right - 170, y: y + 4 }, end: { x: right, y: y + 4 }, thickness: 0.6, color: grey });
  y -= 8;
  const sig = "Authorised signatory";
  page.drawText(sig, { x: right - 85 - font.widthOfTextAtSize(sig, 8.5) / 2, y, size: 8.5, font, color: grey });

  return pdf.save();
}
