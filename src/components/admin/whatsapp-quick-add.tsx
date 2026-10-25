"use client";

/**
 * "Quick add from WhatsApp": someone messaged the business WhatsApp. Paste
 * their name and number; the lead is found (by phone) or added, and their
 * profile link is ready to send in the same chat.
 */

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, MessageCircle, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileLinkShare } from "@/components/admin/profile-link-share";
import { quickAddWhatsAppLead, type QuickAddResult } from "@/lib/actions/lead-profile-invites";

export function WhatsAppQuickAdd() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [course, setCourse] = useState("");
  const [result, setResult] = useState<QuickAddResult | null>(null);
  const [pending, startTransition] = useTransition();

  const reset = () => {
    setName("");
    setPhone("");
    setCourse("");
    setResult(null);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const next = await quickAddWhatsAppLead({ name, phone, courseInterest: course });
      setResult(next);
      if (next.success) router.refresh();
    });
  };

  const done = result?.success ? result : null;
  const failure = result && !result.success ? result : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger
        render={<Button variant="outline" className="border-green-300 bg-green-50 text-green-800 hover:bg-green-100" />}
      >
        <MessageCircle className="h-4 w-4" />
        Quick add from WhatsApp
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Quick add from WhatsApp</DialogTitle>
          <DialogDescription>
            Someone messaged you on WhatsApp? Add them here and send their profile link in the same chat.
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="space-y-4">
            <p className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
              {done.existed ? (
                <>
                  <strong>{done.leadName}</strong> was already a lead with this number, so no duplicate
                  was made.
                </>
              ) : (
                <>
                  <strong>{done.leadName}</strong> added as a new WhatsApp lead.
                </>
              )}
            </p>
            <ProfileLinkShare url={done.url} message={done.message} waLink={done.waLink} expiresAt={done.expiresAt} />
            <div className="flex justify-between gap-2 border-t pt-3">
              <Button variant="ghost" onClick={reset}>
                <UserPlus className="h-4 w-4" />
                Add another
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href={`/admin/leads/${done.leadId}`} />}>
                Open lead
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="qa-name">Name (as shown in WhatsApp)</Label>
              <Input id="qa-name" value={name} onChange={(event) => setName(event.target.value)} autoFocus />
              {failure?.errors?.name && <p className="text-sm text-red-600">{failure.errors.name[0]}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qa-phone">WhatsApp number</Label>
              <Input
                id="qa-phone"
                inputMode="tel"
                placeholder="98765 43210"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
              {failure?.errors?.phone && <p className="text-sm text-red-600">{failure.errors.phone[0]}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qa-course">Course they asked about (optional)</Label>
              <Input
                id="qa-course"
                placeholder="Java Full Stack"
                value={course}
                onChange={(event) => setCourse(event.target.value)}
              />
            </div>
            {failure && !failure.errors && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{failure.message}</p>
            )}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
              Add and make profile link
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
