"use client";

/**
 * Every course with its online and offline fee. Edit a row in place: the
 * pencil turns the two fees and the note into inputs; Save writes them.
 * A blank fee means "not set".
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPaise, paiseToRupeeInput } from "@/lib/admissions/money";
import { saveCourseFee } from "@/lib/actions/course-fees";

export interface CourseFeeRow {
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  duration: string;
  modes: string[];
  onlineFee: number | null;
  offlineFee: number | null;
  note: string | null;
  updatedAt: string | null;
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function FeeCell({ value }: { value: number | null }) {
  return value ? (
    <span className="font-medium tabular-nums">{formatPaise(value)}</span>
  ) : (
    <span className="text-xs text-amber-700">Not set</span>
  );
}

export function CourseFeesTable({ rows }: { rows: CourseFeeRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ online: "", offline: "", note: "" });
  const [pending, startTransition] = useTransition();

  const priced = rows.filter((r) => r.onlineFee || r.offlineFee).length;
  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (!q || r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)) &&
      (!onlyMissing || !r.onlineFee || !r.offlineFee),
  );
  const groups = [...new Set(visible.map((r) => r.category))];

  const edit = (r: CourseFeeRow) => {
    setEditing(r.slug);
    setDraft({ online: paiseToRupeeInput(r.onlineFee), offline: paiseToRupeeInput(r.offlineFee), note: r.note ?? "" });
  };

  const save = (slug: string) =>
    startTransition(async () => {
      const result = await saveCourseFee({ courseSlug: slug, onlineFee: draft.online, offlineFee: draft.offline, note: draft.note });
      if (result.success) {
        toast.success(result.message);
        setEditing(null);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search courses" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-primary" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
          Only courses missing a fee
        </label>
        <span className="ml-auto rounded-lg border border-slate-200 bg-background px-3 py-1.5 text-sm">
          <span className="font-semibold tabular-nums">{priced}</span> of {rows.length} courses have a fee
        </span>
      </div>

      {groups.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No courses match.</p>}

      {groups.map((category) => (
        <section key={category} className="overflow-hidden rounded-xl border border-slate-200 bg-background shadow-sm">
          <h2 className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 font-semibold">{category}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] table-fixed text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="px-4 py-2 font-medium">Course</th>
                  <th className="w-[11%] px-4 py-2 font-medium">Duration</th>
                  <th className="w-[13%] px-4 py-2 text-right font-medium">Online fee</th>
                  <th className="w-[13%] px-4 py-2 text-right font-medium">Offline fee</th>
                  <th className="w-[20%] px-4 py-2 font-medium">Note</th>
                  <th className="w-[11%] px-4 py-2 font-medium">Updated</th>
                  <th className="w-[10%] px-4 py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible
                  .filter((r) => r.category === category)
                  .map((r) =>
                    editing === r.slug ? (
                      <tr key={r.slug} className="border-b border-slate-100 bg-blue-50/50 last:border-0">
                        <td className="px-4 py-2 font-medium">{r.title}</td>
                        <td className="px-4 py-2 text-slate-600">{r.duration}</td>
                        <td className="px-2 py-1.5">
                          <Input
                            aria-label={`${r.title} online fee`}
                            inputMode="numeric"
                            placeholder="₹ online"
                            className="h-8 text-right"
                            value={draft.online}
                            onChange={(e) => setDraft((d) => ({ ...d, online: e.target.value }))}
                            autoFocus
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            aria-label={`${r.title} offline fee`}
                            inputMode="numeric"
                            placeholder="₹ offline"
                            className="h-8 text-right"
                            value={draft.offline}
                            onChange={(e) => setDraft((d) => ({ ...d, offline: e.target.value }))}
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <Input
                            aria-label={`${r.title} fee note`}
                            placeholder="e.g. incl. GST, from Nov batch"
                            className="h-8"
                            value={draft.note}
                            onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
                            onKeyDown={(e) => e.key === "Enter" && save(r.slug)}
                          />
                        </td>
                        <td />
                        <td className="px-2 py-1.5">
                          <div className="flex gap-1">
                            <Button size="icon" className="h-8 w-8" onClick={() => save(r.slug)} disabled={pending} aria-label="Save">
                              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditing(null)} aria-label="Cancel">
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={r.slug} className="border-b border-slate-100 last:border-0 even:bg-slate-50/60 hover:bg-blue-50/40">
                        <td className="truncate px-4 py-2 font-medium" title={r.title}>
                          {r.title}
                        </td>
                        <td className="px-4 py-2 text-slate-600">{r.duration}</td>
                        <td className="px-4 py-2 text-right">
                          {r.modes.includes("Online") || r.onlineFee ? <FeeCell value={r.onlineFee} /> : <span className="text-xs text-slate-400">No online</span>}
                        </td>
                        <td className="px-4 py-2 text-right">
                          {r.modes.includes("Offline") || r.offlineFee ? <FeeCell value={r.offlineFee} /> : <span className="text-xs text-slate-400">No offline</span>}
                        </td>
                        <td className="truncate px-4 py-2 text-slate-600" title={r.note ?? undefined}>
                          {r.note || "—"}
                        </td>
                        <td className="px-4 py-2 text-xs text-slate-500">{r.updatedAt ? dateFormat.format(new Date(r.updatedAt)) : "—"}</td>
                        <td className="px-4 py-2">
                          <Button size="sm" variant="outline" className="h-7 px-2" onClick={() => edit(r)} disabled={editing !== null && editing !== r.slug}>
                            <Pencil className="h-3.5 w-3.5" />
                            {r.onlineFee || r.offlineFee ? "Update" : "Add"}
                          </Button>
                        </td>
                      </tr>
                    ),
                  )}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
