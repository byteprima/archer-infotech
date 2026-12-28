import Link from "next/link";
import { ChevronLeft, ExternalLink, MessageSquareQuote, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SeminarReviewActions } from "@/components/admin/seminar-review-actions";
import { getAllSeminarReviews } from "@/lib/actions/seminar-reviews";
import { requireAdminPage } from "@/lib/admin";

const TABS = [
  { key: "pending", label: "Waiting for approval" },
  { key: "approved", label: "On the website" },
  { key: "rejected", label: "Hidden" },
] as const;

export default async function AdminSeminarReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdminPage("/admin/seminars");
  const { status: raw } = await searchParams;
  const status = TABS.some((t) => t.key === raw) ? raw! : "pending";
  const all = await getAllSeminarReviews();
  const counts = Object.fromEntries(TABS.map((t) => [t.key, all.filter((r) => r.status === t.key).length]));
  const rows = all.filter((r) => r.status === status);

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/admin/seminars"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" /> Seminars &amp; sessions
          </Link>
          <h1 className="mt-1 text-2xl font-bold">Session reviews</h1>
          <p className="text-sm text-muted-foreground">
            Written by attendees on /corporate-training. Nothing appears on the website until you approve it.
          </p>
          <nav className="mt-4 flex flex-wrap gap-2">
            {TABS.map((t) => (
              <Link
                key={t.key}
                href={`/admin/seminars/reviews?status=${t.key}`}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  status === t.key ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                }`}
              >
                {t.label} · {counts[t.key]}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="container mx-auto space-y-3 px-4 py-8">
        {rows.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <MessageSquareQuote className="mx-auto mb-3 h-8 w-8 opacity-50" />
              <p>No reviews here.</p>
            </CardContent>
          </Card>
        ) : (
          rows.map((r) => (
            <Card key={r.id}>
              <CardContent className="space-y-3 py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {r.reviewerName}
                      {(r.reviewerRole || r.reviewerOrganisation) && (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          · {[r.reviewerRole, r.reviewerOrganisation].filter(Boolean).join(", ")}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {r.email} · {r.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <span className="flex gap-0.5" aria-label={`${r.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${n <= r.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                      />
                    ))}
                  </span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {r.sessionLabel}
                </Badge>
                <p className="whitespace-pre-line text-sm leading-relaxed">{r.content}</p>
                {(r.linkedinUrl || r.githubUrl || r.otherProfileUrl) && (
                  <div className="flex flex-wrap gap-3 text-sm">
                    {[
                      ["LinkedIn", r.linkedinUrl],
                      ["GitHub", r.githubUrl],
                      ["Other profile", r.otherProfileUrl],
                    ]
                      .filter(([, href]) => href)
                      .map(([label, href]) => (
                        <a
                          key={label}
                          href={href!}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          {label} <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ))}
                  </div>
                )}
                <SeminarReviewActions id={r.id} status={r.status} />
              </CardContent>
            </Card>
          ))
        )}
      </main>
    </div>
  );
}
