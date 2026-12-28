"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, EyeOff, Loader2, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteSeminarReview, setSeminarReviewStatus } from "@/lib/actions/seminar-reviews";

/** Approve / hide / delete for one review. Delete needs a second click. */
export function SeminarReviewActions({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [armed, setArmed] = useState(false);

  function run(fn: () => Promise<{ success: boolean; message: string }>) {
    start(async () => {
      const r = await fn();
      if (r.success) toast.success(r.message);
      else toast.error(r.message);
      setArmed(false);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {pending && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden />}
      {status !== "approved" && (
        <Button size="sm" disabled={pending} onClick={() => run(() => setSeminarReviewStatus(id, "approved"))}>
          <Check className="mr-1.5 h-4 w-4" /> Approve &amp; show
        </Button>
      )}
      {status !== "rejected" && (
        <Button
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => run(() => setSeminarReviewStatus(id, "rejected"))}
        >
          <EyeOff className="mr-1.5 h-4 w-4" /> {status === "approved" ? "Hide from website" : "Reject"}
        </Button>
      )}
      {status === "rejected" && (
        <Button
          size="sm"
          variant="ghost"
          disabled={pending}
          onClick={() => run(() => setSeminarReviewStatus(id, "pending"))}
        >
          <Undo2 className="mr-1.5 h-4 w-4" /> Back to pending
        </Button>
      )}
      <Button
        size="sm"
        variant={armed ? "destructive" : "ghost"}
        disabled={pending}
        onClick={() => (armed ? run(() => deleteSeminarReview(id)) : setArmed(true))}
        onBlur={() => setArmed(false)}
      >
        <Trash2 className="mr-1.5 h-4 w-4" /> {armed ? "Click again to delete" : "Delete"}
      </Button>
    </div>
  );
}
