import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { Clock, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { leadProfileInvites, leads } from "@/db/schema";
import { ProfileLinkForm, type ProfileLinkInitial } from "@/components/forms/profile-link-form";
import { PROFILE_FIELD_KEYS } from "@/lib/leads/profile-fields";
import {
  firstName,
  hashInviteToken,
  inviteState,
  looksLikeInviteToken,
  maskPhone,
} from "@/lib/leads/profile-invite";
import { siteConfig } from "@/data/site-config";

/**
 * A student's personal profile link. The token is the credential, so the page
 * is per-request (never cached at the edge) and kept out of search engines.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your details | Archer Infotech",
  robots: { index: false, follow: false },
};

const expiryFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});

function Unavailable() {
  return (
    <main className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <Clock className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-bold">This link has expired</h1>
      <p className="mt-2 text-muted-foreground">
        It may have been replaced by a newer one. Please message us on WhatsApp and we&apos;ll send you a
        fresh link.
      </p>
      <a
        href={`https://wa.me/${siteConfig.contact.whatsapp.replace(/\D/g, "")}`}
        className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        Message Archer Infotech
      </a>
    </main>
  );
}

export default async function ProfileLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!looksLikeInviteToken(token)) return <Unavailable />;

  const [invite] = await db
    .select()
    .from(leadProfileInvites)
    .where(eq(leadProfileInvites.tokenHash, hashInviteToken(token)))
    .limit(1);
  if (!invite || inviteState(invite, new Date()) !== "active") return <Unavailable />;

  const [lead] = await db.select().from(leads).where(eq(leads.id, invite.leadId)).limit(1);
  if (!lead) return <Unavailable />;

  // Pre-filled with what is already recorded, so the student corrects rather
  // than retypes. Only profile fields: nothing internal (notes, status) is sent.
  const initial = Object.fromEntries(
    PROFILE_FIELD_KEYS.map((key) => [key, lead[key] == null ? "" : String(lead[key])]),
  ) as ProfileLinkInitial;
  initial.experienceLevel = lead.experienceLevel ?? "";
  initial.modePreference = lead.modePreference ?? "";

  return (
    <main className="bg-muted/30 pb-16">
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-2xl px-4 py-8">
          <p className="text-sm font-medium text-primary-foreground/70">Archer Infotech</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            {firstName(lead.name) ? `Hi ${firstName(lead.name)}, tell us about yourself` : "Tell us about yourself"}
          </h1>
          <p className="mt-2 text-primary-foreground/85">
            A few details help our counsellor suggest the right course, batch and timing for you. It takes
            about 2 minutes.
          </p>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg bg-primary-foreground/10 px-3 py-2">
              <dt className="text-primary-foreground/70">Mobile</dt>
              <dd className="font-semibold tracking-wide">{maskPhone(lead.phone)}</dd>
            </div>
            <div className="rounded-lg bg-primary-foreground/10 px-3 py-2">
              <dt className="text-primary-foreground/70">Course enquiry</dt>
              <dd className="font-semibold">{lead.courseInterest || "Not decided yet"}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mx-auto -mt-2 max-w-2xl px-4">
        <p className="mb-4 mt-6 flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-green-600" />
          This link is personal to you and works until {expiryFormat.format(invite.expiresAt)}.
        </p>
        <ProfileLinkForm token={token} initial={initial} />
      </div>
    </main>
  );
}
