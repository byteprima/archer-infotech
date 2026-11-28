import Link from "next/link";
import { ChevronLeft, Download, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/admin";
import { getNewsletterSubscribers } from "@/lib/actions/newsletter";
import { NewsletterSubscribeToggle } from "@/components/admin/newsletter-subscribe-toggle";

export const metadata = { title: "Newsletter subscribers" };

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/**
 * People who signed up for the monthly email. Separate from leads: they
 * haven't asked about a course, so they don't belong in a counsellor's list.
 */
export default async function NewsletterSubscribersPage() {
  await requireAdminPage("/admin/crm/newsletter");
  const rows = await getNewsletterSubscribers();
  const active = rows.filter((row) => !row.unsubscribedAt);
  const withWhatsApp = active.filter((row) => row.whatsapp).length;

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/admin/crm"
            className="mb-2 flex items-center text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to CRM
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2 text-xl font-bold">
                <Mail className="h-5 w-5 text-primary" />
                Newsletter subscribers
              </h1>
              <p className="text-sm text-muted-foreground">
                {active.length} subscribed · {withWhatsApp} gave a WhatsApp number · {rows.length - active.length}{" "}
                unsubscribed
              </p>
            </div>
            <Button variant="outline" size="sm" nativeButton={false} render={<a href="/admin/crm/newsletter/export" />}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="overflow-x-auto rounded-lg border bg-background">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">WhatsApp</th>
                <th className="px-3 py-2 font-medium">Signed up from</th>
                <th className="px-3 py-2 font-medium">Signed up on</th>
                <th className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center text-muted-foreground">
                    No one has signed up yet.
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr key={row.id} className={`border-t ${row.unsubscribedAt ? "text-muted-foreground" : ""}`}>
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{index + 1}</td>
                    <td className="px-3 py-2">
                      <a href={`mailto:${row.email}`} className="hover:underline">
                        {row.email}
                      </a>
                    </td>
                    <td className="px-3 py-2 tabular-nums">{row.whatsapp || "—"}</td>
                    <td className="px-3 py-2">{row.placement || "—"}</td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">{dateFormat.format(row.createdAt)}</td>
                    <td className="px-3 py-2">
                      <NewsletterSubscribeToggle id={row.id} subscribed={!row.unsubscribedAt} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
