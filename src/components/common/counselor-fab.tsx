"use client";

/**
 * Floating "Enquire Now" and "Ask Counsellor" pills — sitewide.
 *
 * Both render the shared CounselorDialog behind fixed pills at bottom-left,
 * Enquire Now stacked above Ask Counsellor. Each is tagged with its own
 * analytics location; the leads they create land in /admin/leads as
 * counsellor-popup enquiries either way.
 * It sits on the LEFT so it never collides with the right-corner stack
 * (WhatsApp at bottom-6 right-6, chat widget at bottom-24 right-6).
 *
 * Mounted lazily via counselor-fab-lazy.tsx so its JS stays out of the
 * first-paint bundle.
 */

import { Headset, Send } from "lucide-react";
import { CounselorDialog } from "./counselor-dialog";

const PILL =
  "inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-lg transition-all hover:scale-105";

export function CounselorFab() {
  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-3">
      <CounselorDialog
        location="floating_enquiry_button"
        title="Enquire Now"
        description="Tell us which course you're interested in and we'll call you back with fees, batch dates and the syllabus. Free, no obligation."
        triggerLabel="Enquire Now"
        triggerIcon={<Send className="h-5 w-5" />}
        triggerClassName={`${PILL} bg-secondary text-secondary-foreground hover:bg-secondary/90`}
      />
      <CounselorDialog
        location="floating_button"
        triggerLabel="Ask Counsellor"
        triggerIcon={<Headset className="h-5 w-5" />}
        triggerClassName={`${PILL} bg-accent text-accent-foreground hover:bg-accent/90`}
      />
    </div>
  );
}
