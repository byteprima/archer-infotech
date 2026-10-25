import Link from "next/link";
import { CalendarDays, ChevronLeft } from "lucide-react";
import { requireAdminPage } from "@/lib/admin";
import { getCrmBatches } from "@/lib/actions/crm-batches";
import { CrmBatchesPanel } from "@/components/admin/crm-batches-panel";
import { COURSE_OPTIONS } from "@/components/admin/admitted-interested-list";

export const metadata = { title: "Batches" };

export default async function CrmBatchesPage({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  await requireAdminPage("/admin/crm/batches");
  const [batches, params] = await Promise.all([getCrmBatches(), searchParams]);

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <div className="mb-2 flex items-center gap-4">
            <Link
              href="/admin/crm"
              className="flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to CRM
            </Link>
          </div>
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <CalendarDays className="h-5 w-5 text-primary" />
            Batches
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <CrmBatchesPanel batches={batches} courses={COURSE_OPTIONS} openAdd={params.add === "1"} />
      </main>
    </div>
  );
}
