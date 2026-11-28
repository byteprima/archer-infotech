"use client";

/**
 * "Profile link" on the lead page: send the student a personal link so they
 * fill in their own profile, and see whether they have.
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Link2, Loader2, Send, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileLinkShare } from "@/components/admin/profile-link-share";
import {
  createProfileInvite,
  revokeProfileInvite,
  type InviteStatus,
} from "@/lib/actions/lead-profile-invites";
import type { CreatedInvite } from "@/lib/leads/quick-add";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

function fmt(iso: string) {
  return dateFormat.format(new Date(iso));
}

export function ProfileInviteCard({
  leadId,
  status,
  profileSubmittedAt,
  className,
}: {
  leadId: number;
  status: InviteStatus | null;
  profileSubmittedAt: string | null;
  className?: string;
}) {
  const router = useRouter();
  const [created, setCreated] = useState<CreatedInvite | null>(null);
  const [pending, startTransition] = useTransition();

  const make = () =>
    startTransition(async () => {
      const result = await createProfileInvite(leadId);
      if (result.success) {
        setCreated(result);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  const cancel = () =>
    startTransition(async () => {
      const result = await revokeProfileInvite(leadId);
      if (result.success) {
        setCreated(null);
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  const live = status?.state === "active";

  return (
    <Card className={className}>
      <CardHeader className="border-b">
        <div className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          <CardTitle>Profile Link</CardTitle>
        </div>
        <p className="text-sm text-muted-foreground">
          Send the student a personal link to fill in their own profile.
        </p>
      </CardHeader>
      <CardContent className="space-y-3 pt-2">
        {profileSubmittedAt && (
          <p className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
            Student filled in their profile on {fmt(profileSubmittedAt)}.
          </p>
        )}

        {created ? (
          <ProfileLinkShare {...created} />
        ) : status ? (
          <p className="text-sm text-muted-foreground">
            {live
              ? `A link was made on ${fmt(status.createdAt)} and works until ${fmt(status.expiresAt)}.`
              : status.state === "revoked"
                ? `The last link was cancelled.`
                : `The last link expired on ${fmt(status.expiresAt)}.`}{" "}
            {live && "For security it can't be shown again; make a new one to resend."}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">No link sent yet.</p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button onClick={make} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {created || live ? "Make a new link" : "Make profile link"}
          </Button>
          {(created || live) && (
            <Button variant="ghost" onClick={cancel} disabled={pending} className="text-red-600 hover:text-red-700">
              <XCircle className="h-4 w-4" />
              Cancel link
            </Button>
          )}
        </div>
        {(created || live) && (
          <p className="text-xs text-muted-foreground">A new link replaces the old one; the old one stops working.</p>
        )}
      </CardContent>
    </Card>
  );
}
