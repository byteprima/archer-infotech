import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getReceipt } from "@/lib/actions/batch-fees";
import { receiptHtml } from "@/lib/fees/receipt";

/** A printable fee receipt. `?print=1` opens the print dialog straight away. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new NextResponse("Not found", { status: 404 });
  const receipt = await getReceipt(id);
  if (!receipt) return new NextResponse("Not found", { status: 404 });

  const autoPrint = new URL(request.url).searchParams.get("print") === "1";
  return new NextResponse(receiptHtml(receipt, id, autoPrint), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
