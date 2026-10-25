"use client";

/**
 * "Call on phone": a QR code of the lead's tel: link.
 *
 * A Mac cannot place a call through an Android phone, so instead the number
 * goes to the phone through its camera — scan, tap, and the dialer opens with
 * the number filled in. The QR library is loaded only when the dialog opens,
 * so the leads sheet does not pay for it on every load.
 */

import { useEffect, useState } from "react";
import { Loader2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatPhone, telHref } from "@/lib/leads/phone";

export function CallQrButton({ phone, name }: { phone: string; name: string }) {
  const href = telHref(phone);
  const [open, setOpen] = useState(false);
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !href || svg) return;
    let cancelled = false;
    import("qrcode").then(({ toString }) =>
      toString(href, { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then((markup) => {
        if (!cancelled) setSvg(markup);
      }),
    );
    return () => {
      cancelled = true;
    };
  }, [open, href, svg]);

  if (!href) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-7 w-7 p-0"
            aria-label={`Call ${name} from your phone`}
            title="Call on phone (QR code)"
          />
        }
      >
        <Smartphone className="h-3.5 w-3.5" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Call {name}</DialogTitle>
          <DialogDescription>
            Scan with your phone&apos;s camera, then tap the link to open the dialer.
          </DialogDescription>
        </DialogHeader>
        <div className="mx-auto flex h-64 w-64 items-center justify-center rounded-lg border bg-white p-2">
          {svg ? (
            <div
              className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
              // Generated locally from the lead's own number; no user HTML.
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          )}
        </div>
        <p className="text-center text-lg font-semibold tabular-nums">{formatPhone(phone)}</p>
      </DialogContent>
    </Dialog>
  );
}
