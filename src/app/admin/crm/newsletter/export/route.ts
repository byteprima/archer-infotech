import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { isAdmin } from "@/lib/auth";
import { csvDateTime, csvResponse, toCsv } from "@/lib/reports/csv";

/** Newsletter list as CSV, for importing into an email tool. Current subscribers only. */
export async function GET() {
  if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });

  const rows = await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt));
  const csv = toCsv(
    ["Email", "WhatsApp", "Signed up from", "Signed up on"],
    rows
      .filter((row) => !row.unsubscribedAt)
      .map((row) => [row.email, row.whatsapp ?? "", row.placement ?? "", csvDateTime(row.createdAt)]),
  );
  return csvResponse("newsletter-subscribers.csv", csv);
}
