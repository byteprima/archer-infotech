import Link from "next/link";
import { ChevronLeft, GraduationCap } from "lucide-react";
import { requireAdminPage } from "@/lib/admin";
import { AdmittedInterestedList } from "@/components/admin/admitted-interested-list";

export const metadata = { title: "Admitted and interested" };

export default async function AdmittedInterestedPage() {
  await requireAdminPage("/admin/crm/admitted-interested");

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
            <GraduationCap className="h-5 w-5 text-primary" />
            Admitted and interested
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <AdmittedInterestedList />
      </main>
    </div>
  );
}
