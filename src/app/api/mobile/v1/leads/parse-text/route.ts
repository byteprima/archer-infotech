import { NextRequest } from "next/server";

import { ApiError, handle, json, readJson, requireMobile } from "@/lib/mobile-api/guard";
import { parseEnquiryText } from "@/lib/leads/parse-enquiry-text";
import { isSmartSortConfigured, smartSortEnquiryText } from "@/lib/leads/ai-parse-enquiry";

export const runtime = "nodejs";

/**
 * Sort a pasted WhatsApp message into Quick add fields, the same way the
 * admin panel's "Paste text" tab does. Nothing is saved.
 *
 * Body: { text, mode?: "rules" | "ai" }. "ai" is Smart sort; it answers 503
 * when the server has no ANTHROPIC_API_KEY. Every response says whether
 * Smart sort is available, so the app can show or hide the button.
 */
export async function POST(req: NextRequest) {
  return handle(async () => {
    requireMobile(req);
    const body = await readJson(req);
    const text = String(body.text || "");
    if (!text.trim()) throw new ApiError(422, "Paste some text first");
    if (text.length > 5000) throw new ApiError(422, "That text is too long (5,000 characters at most)");

    const aiAvailable = isSmartSortConfigured();
    if (body.mode === "ai") {
      if (!aiAvailable) throw new ApiError(503, "Smart sort isn't set up on the server yet. Sort it still works.");
      const result = await smartSortEnquiryText(text);
      if (!result.success) throw new ApiError(502, result.message);
      return json({ ...result.parsed, sortedBy: "ai", aiAvailable });
    }
    return json({ ...parseEnquiryText(text), sortedBy: "rules", aiAvailable });
  });
}
