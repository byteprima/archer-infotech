import Link from "next/link";
import { ChevronLeft, UserPlus } from "lucide-react";
import { LeadForm } from "@/components/admin/lead-form";
import { requireAdminPage } from "@/lib/admin";

export default async function AdminLeadNewPage() {
  await requireAdminPage("/admin/leads/new");

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Same header shape as the lead page this form leads to. */}
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-5">
          <Link
            href="/admin/leads"
            className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Leads
          </Link>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            New Lead
          </p>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
              <UserPlus className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Add Lead</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Record a phone, WhatsApp or walk-in enquiry. It gets its ENQ number when saved.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <LeadForm />
      </main>
    </div>
  );
}
