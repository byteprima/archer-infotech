"use client";

/**
 * Batches on the Admitted and interested page: every open batch (planned,
 * upcoming, ongoing) with its students and seats, an Add batch form, and a
 * way to take a student out. Students are put in from the lead rows below
 * with BatchPicker.
 */

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarPlus, Loader2, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addStudentToBatch,
  createCrmBatch,
  removeStudentFromBatch,
  type CrmBatch,
} from "@/lib/actions/crm-batches";
import type { CourseOption } from "@/components/admin/record-demo-dialog";

const SELECT =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const STATUS_TONE: Record<string, string> = {
  planned: "bg-slate-100 text-slate-700",
  upcoming: "bg-blue-100 text-blue-800",
  ongoing: "bg-emerald-100 text-emerald-800",
};

function AddBatchDialog({ courses, openAtStart = false }: { courses: CourseOption[]; openAtStart?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(openAtStart);
  const [form, setForm] = useState({
    courseSlug: "",
    batchName: "",
    startDate: "",
    timing: "",
    duration: "",
    mode: "offline",
    status: "upcoming",
    totalSeats: "20",
    instructor: "",
    location: "Kothrud, Pune",
    meetingLink: "",
  });
  const [pending, startTransition] = useTransition();
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await createCrmBatch({
        ...form,
        mode: form.mode as "offline",
        status: form.status as "upcoming",
        totalSeats: Number(form.totalSeats),
      });
      if (result.success) {
        toast.success(result.message);
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <CalendarPlus className="h-4 w-4" />
        Add batch
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add a batch</DialogTitle>
          <DialogDescription>
            It also appears in Batches and on the public batch schedule, like any other batch.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="nb-course">Course</Label>
            <select id="nb-course" className={SELECT} value={form.courseSlug} onChange={set("courseSlug")} required>
              <option value="">Choose a course</option>
              {courses.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="nb-name">Batch name (optional)</Label>
            <Input id="nb-name" placeholder="Java FS - Nov Weekend" value={form.batchName} onChange={set("batchName")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nb-start">Start date</Label>
            <Input id="nb-start" type="date" value={form.startDate} onChange={set("startDate")} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nb-timing">Timing</Label>
            <Input id="nb-timing" placeholder="Sat-Sun 10:00-13:00" value={form.timing} onChange={set("timing")} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nb-duration">Duration (optional)</Label>
            <Input id="nb-duration" placeholder="From the course if left blank" value={form.duration} onChange={set("duration")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nb-seats">Seats</Label>
            <Input id="nb-seats" type="number" min={1} value={form.totalSeats} onChange={set("totalSeats")} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nb-mode">Mode</Label>
            <select id="nb-mode" className={SELECT} value={form.mode} onChange={set("mode")}>
              <option value="offline">In person</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nb-status">Status</Label>
            <select id="nb-status" className={SELECT} value={form.status} onChange={set("status")}>
              <option value="planned">Planned (not taking students yet)</option>
              <option value="upcoming">Upcoming (taking students)</option>
              <option value="ongoing">Ongoing</option>
            </select>
          </div>
          {form.mode !== "online" && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="nb-location">Location</Label>
              <Input id="nb-location" value={form.location} onChange={set("location")} />
            </div>
          )}
          {form.mode !== "offline" && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="nb-link">Meeting link</Label>
              <Input id="nb-link" placeholder="https://meet.google.com/…" value={form.meetingLink} onChange={set("meetingLink")} />
            </div>
          )}
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="nb-trainer">Trainer (optional)</Label>
            <Input id="nb-trainer" value={form.instructor} onChange={set("instructor")} />
          </div>
          <Button type="submit" className="sm:col-span-2" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarPlus className="h-4 w-4" />}
            Add batch
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CrmBatchesPanel({
  batches,
  courses,
  openAdd = false,
}: {
  batches: CrmBatch[];
  courses: CourseOption[];
  /** Open the Add batch form straight away (the CRM card's "Add batch"). */
  openAdd?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const remove = (batchId: number, leadId: number, name: string) =>
    startTransition(async () => {
      const result = await removeStudentFromBatch({ batchId, leadId });
      if (result.success) {
        toast.success(`${name} removed from the batch.`);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  return (
    <section className="rounded-xl border border-slate-200 bg-background shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <Users className="h-4 w-4 text-primary" />
            Batches
          </h2>
          <p className="text-xs text-muted-foreground">
            Open batches and who is in them. Put a student in a batch from the Admitted and interested list.
          </p>
        </div>
        <AddBatchDialog courses={courses} openAtStart={openAdd} />
      </div>

      {batches.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted-foreground">No open batches. Add one to start placing students.</p>
      ) : (
        <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch) => {
            const filled = batch.totalSeats - batch.seatsAvailable;
            const pct = Math.min(100, Math.round((filled / Math.max(1, batch.totalSeats)) * 100));
            return (
              <div key={batch.id} className="flex flex-col rounded-lg border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={`/admin/crm/batches/${batch.id}`} className="block truncate font-medium text-primary hover:underline">
                      {batch.batchName || batch.courseName}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">{batch.courseName}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS_TONE[batch.status] ?? ""}`}>
                    {batch.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  Starts {dateFormat.format(new Date(batch.startDate))} · {batch.timing} · {batch.mode}
                  {batch.instructor ? ` · ${batch.instructor}` : ""}
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="tabular-nums text-slate-600">
                    {filled}/{batch.totalSeats} seats
                  </span>
                </div>
                <div className="mt-3 flex flex-1 flex-wrap content-start gap-1.5">
                  {batch.students.length === 0 ? (
                    <span className="text-xs text-muted-foreground">No students yet</span>
                  ) : (
                    batch.students.map((s) => (
                      <span
                        key={s.leadId}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 py-0.5 pl-2 pr-1 text-xs"
                      >
                        <a href={`/admin/leads/${s.leadId}`} className="hover:underline">
                          {s.name}
                        </a>
                        <button
                          type="button"
                          onClick={() => remove(batch.id, s.leadId, s.name)}
                          disabled={pending}
                          className="rounded-full p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove ${s.name} from this batch`}
                          title="Remove from batch"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
                <Link
                  href={`/admin/crm/batches/${batch.id}`}
                  className="mt-3 inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
                >
                  Students &amp; fees →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** "Add to batch…" on a lead row. Batches the lead is already in are left out. */
export function BatchPicker({
  leadId,
  leadName,
  batches,
  memberOf,
}: {
  leadId: number;
  leadName: string;
  batches: { id: number; label: string; full: boolean }[];
  memberOf: number[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const options = batches.filter((b) => !memberOf.includes(b.id));
  if (options.length === 0) return null;

  return (
    <span className="inline-flex items-center gap-1">
      <select
        aria-label={`Add ${leadName} to a batch`}
        className="h-7 max-w-[11rem] rounded-md border border-input bg-background px-1.5 text-xs"
        value=""
        disabled={pending}
        onChange={(event) => {
          const batchId = Number(event.target.value);
          if (!batchId) return;
          startTransition(async () => {
            const result = await addStudentToBatch({ leadId, batchId });
            if (result.success) {
              toast.success(result.message);
              router.refresh();
            } else {
              toast.error(result.message);
            }
          });
        }}
      >
        <option value="">+ Add to batch…</option>
        {options.map((b) => (
          <option key={b.id} value={b.id} disabled={b.full}>
            {b.label}
            {b.full ? " (full)" : ""}
          </option>
        ))}
      </select>
      {pending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
    </span>
  );
}
