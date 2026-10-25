"use server";

import { and, count, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { requireAdminAction } from "@/lib/admin";
import { CLOSED_LEAD_STATUSES } from "@/lib/leads/lifecycle";

/**
 * The numbers on the CRM hub's Leads tile, in one query pass.
 */
export async function getCrmOverview() {
  await requireAdminAction();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(startOfToday);
  endOfToday.setHours(23, 59, 59, 999);

  const openLead = sql`${leads.status} NOT IN (${sql.join(
    CLOSED_LEAD_STATUSES.map((s) => sql`${s}`),
    sql`, `,
  )})`;

  const [totalLeads, newLeads, hotLeads, todayEnquiries] = await Promise.all([
    db.select({ n: count() }).from(leads),
    db.select({ n: count() }).from(leads).where(eq(leads.status, "NEW")),
    db.select({ n: count() }).from(leads).where(and(eq(leads.priority, "HOT"), openLead)),
    db
      .select({ n: count() })
      .from(leads)
      .where(and(gte(leads.createdAt, startOfToday), lte(leads.createdAt, endOfToday))),
  ]);

  return {
    leads: {
      total: totalLeads[0].n,
      new: newLeads[0].n,
      hot: hotLeads[0].n,
      today: todayEnquiries[0].n,
    },
  };
}
