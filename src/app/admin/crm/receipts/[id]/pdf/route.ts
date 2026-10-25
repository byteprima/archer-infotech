import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getReceipt } from "@/lib/actions/batch-fees";
import { receiptPdf } from "@/lib/fees/receipt";

/** A fee receipt as a PDF download, e.g. RCPT-2026-0001.pdf. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new NextResponse("Not found", { status: 404 });
  const receipt = await getReceipt(id);
  if (!receipt) return new NextResponse("Not found", { status: 404 });

  const bytes = await receiptPdf(receipt);
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${receipt.receiptNumber}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
