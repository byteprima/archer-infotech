import Link from "next/link";
import { ChevronLeft, IndianRupee } from "lucide-react";
import { requireAdminPage } from "@/lib/admin";
import { courses, categories } from "@/data/courses";
import { getCourseFees } from "@/lib/actions/course-fees";
import { CourseFeesTable, type CourseFeeRow } from "@/components/admin/course-fees-table";

export const metadata = { title: "Course fees" };

export default async function CourseFeesPage() {
  await requireAdminPage("/admin/course-fees");
  const fees = await getCourseFees();

  const order = new Map(categories.map((c, i) => [c.slug, i]));
  const rows: CourseFeeRow[] = courses
    .map((c) => {
      const fee = fees.get(c.slug);
      return {
        slug: c.slug,
        title: c.title,
        category: c.category,
        categorySlug: c.categorySlug,
        duration: c.duration,
        modes: c.mode,
        onlineFee: fee?.onlineFee ?? null,
        offlineFee: fee?.offlineFee ?? null,
        note: fee?.note ?? null,
        updatedAt: fee?.updatedAt?.toISOString() ?? null,
      };
    })
    .sort(
      (a, b) =>
        (order.get(a.categorySlug) ?? 99) - (order.get(b.categorySlug) ?? 99) || a.title.localeCompare(b.title),
    );

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Link href="/admin" className="mb-2 flex w-fit items-center text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <IndianRupee className="h-5 w-5 text-primary" />
            Course fees
          </h1>
          <p className="text-sm text-muted-foreground">
            The current online and offline fee for every course. A student&apos;s fee in a batch starts from these.
          </p>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        <CourseFeesTable rows={rows} />
      </main>
    </div>
  );
}
