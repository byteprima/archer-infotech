"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setNewsletterSubscribed } from "@/lib/actions/newsletter";

/** Subscribed / Unsubscribed pill with a one-click switch. */
export function NewsletterSubscribeToggle({ id, subscribed }: { id: number; subscribed: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex items-center gap-2">
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
          subscribed ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"
        }`}
      >
        {subscribed ? "Subscribed" : "Unsubscribed"}
      </span>
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await setNewsletterSubscribed(id, !subscribed);
            toast.success(result.message);
            router.refresh();
          })
        }
      >
        {subscribed ? "Unsubscribe" : "Subscribe again"}
      </Button>
    </div>
  );
}
