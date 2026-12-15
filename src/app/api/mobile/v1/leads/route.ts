import { NextRequest } from "next/server";
import { and, desc, eq, inArray, like, or, type SQL } from "drizzle-orm";

import { db, leads } from "@/db";
import { ApiError, handle, json, readJson, requireMobile } from "@/lib/mobile-api/guard";
import { normalizeExperienceLevel } from "@/lib/leads/experience-level";
import { LEGACY_STATUS_MAP } from "@/lib/leads/lifecycle";
import { insertLeadWithEnquiryNumber } from "@/lib/leads/allocate-enquiry-number";
import { phoneKey } from "@/lib/leads/phone";

export const runtime = "nodejs";

function sourceCondition(source: string): SQL | undefined {
  if (!source) return undefined;
  if (source === "newsletter") return like(leads.source, "newsletter_signup%");
  if (source === "reports") return like(leads.source, "report_download%");
  return eq(leads.source, source);
}

export async function GET(req: NextRequest) {
  return handle(async () => {
    requireMobile(req);
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status")?.trim();
    const source = searchParams.get("source")?.trim() || "";

    const conds: SQL[] = [];
    if (q) {
      const term = `%${q}%`;
      const search = or(
        like(leads.name, term),
        like(leads.email, term),
        like(leads.phone, term),
      );
      if (search) conds.push(search);
    }
    if (status) {
      // Some older leads still carry pre-2026 status values ("contacted",
      // "converted"…); a filter on the current status should include them.
      const values = [status, ...Object.entries(LEGACY_STATUS_MAP).filter(([, to]) => to === status).map(([from]) => from)];
      conds.push(inArray(leads.status, values));
    }
    const sc = sourceCondition(source);
    if (sc) conds.push(sc);

    const rows = await db
      .select()
      .from(leads)
      .where(conds.length ? and(...conds) : undefined)
      .orderBy(desc(leads.createdAt));
    return json(rows);
  });
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    requireMobile(req);
    const body = await readJson(req);
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    if (name.length < 2) throw new ApiError(422, "Name is required");
    if (phone.length < 8) throw new ApiError(422, "A valid phone is required");

    const status = String(body.status || "NEW");
    const created = insertLeadWithEnquiryNumber({
      name,
      email: String(body.email || ""),
      phone,
      phoneNormalised: phoneKey(phone),
      courseInterest: (body.courseInterest as string) || null,
      // Anything that isn't "Fresher" or "Experienced" is stored as null
      // rather than verbatim — the admin panel groups on this column.
      experienceLevel: normalizeExperienceLevel(body.experienceLevel) || null,
      message: (body.message as string) || null,
      source: (body.source as string) || "manual",
      status: LEGACY_STATUS_MAP[status] ?? status,
      notes: (body.notes as string) || null,
      assignedTo: (body.assignedTo as string) || null,
      followUpDate: body.followUpDate ? new Date(String(body.followUpDate)) : null,
    });
    const inserted = await db.select().from(leads).where(eq(leads.id, created.id)).limit(1);
    return json(inserted[0], 201);
  });
}
