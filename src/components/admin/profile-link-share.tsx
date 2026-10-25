"use client";

/**
 * The three ways to hand a profile link over: WhatsApp (opens the chat with
 * the message written, the counsellor presses Send), a QR code for someone at
 * the desk, and Copy for anything else. Nothing is sent automatically.
 *
 * The link is only ever shown here, right after it is made: the database
 * keeps a hash of it, not the link itself.
 */

import { useEffect, useState } from "react";
import { Check, Copy, Loader2, MessageCircle, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ProfileLinkShare({
  url,
  message,
  waLink,
  expiresAt,
}: {
  url: string;
  message: string;
  waLink: string | null;
  expiresAt: string;
}) {
  const [showQr, setShowQr] = useState(false);
  const [svg, setSvg] = useState<string | null>(null);
  const [copied, setCopied] = useState<"link" | "message" | null>(null);

  useEffect(() => {
    if (!showQr || svg) return;
    let cancelled = false;
    import("qrcode").then(({ toString }) =>
      toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then((markup) => {
        if (!cancelled) setSvg(markup);
      }),
    );
    return () => {
      cancelled = true;
    };
  }, [showQr, svg, url]);

  const copy = async (what: "link" | "message") => {
    try {
      await navigator.clipboard.writeText(what === "link" ? url : message);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Couldn't copy. Select the link and copy it by hand.");
    }
  };

  const expiry = new Date(expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-green-200 bg-green-50 p-3">
        <p className="text-xs font-medium text-green-900">New link, works until {expiry}</p>
        <p className="mt-1 break-all font-mono text-xs text-green-900/80">{url}</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {waLink ? (
          <Button
            nativeButton={false}
            render={<a href={waLink} target="_blank" rel="noopener noreferrer" />}
            className="bg-[#25D366] text-white hover:bg-[#1ebe5b]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
        ) : (
          <Button disabled title="This lead's number can't be used with WhatsApp">
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
        )}
        <Button variant="outline" onClick={() => setShowQr((current) => !current)}>
          <QrCode className="h-4 w-4" />
          {showQr ? "Hide QR" : "QR code"}
        </Button>
        <Button variant="outline" onClick={() => copy("link")}>
          {copied === "link" ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
          {copied === "link" ? "Copied" : "Copy link"}
        </Button>
      </div>

      {showQr && (
        <div className="flex flex-col items-center gap-2 rounded-lg border bg-white p-4">
          {svg ? (
            <div
              className="h-56 w-56 [&>svg]:h-full [&>svg]:w-full"
              // Generated locally from our own URL by the qrcode library.
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <Loader2 className="my-20 h-6 w-6 animate-spin text-muted-foreground" />
          )}
          <p className="text-center text-xs text-muted-foreground">
            The student scans this with their phone camera.
          </p>
        </div>
      )}

      <details className="rounded-lg border bg-muted/30 px-3 py-2 text-xs">
        <summary className="cursor-pointer font-medium text-muted-foreground">Message that WhatsApp opens with</summary>
        <p className="mt-2 whitespace-pre-line text-foreground">{message}</p>
        <button type="button" onClick={() => copy("message")} className="mt-2 font-medium text-primary hover:underline">
          {copied === "message" ? "Copied" : "Copy message"}
        </button>
      </details>
    </div>
  );
}
