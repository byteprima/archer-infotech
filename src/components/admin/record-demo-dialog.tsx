"use client";

/**
 * "Record demo" for one course group: which students attended a demo, their
 * feedback, and (optionally) a new status for all of them. Saved as one demo
 * session with an attendance row per student, plus a line in each student's
 * follow-up history.
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck, Loader2 } from "lucide-react";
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
import { recordDemoAttendance } from "@/lib/actions/demo-attendance";
import { leadStatusLabel } from "@/lib/leads/lifecycle";
import { leadStatusStyle } from "@/lib/leads/status-style";

export interface DemoLead {
  id: number;
  name: string;
  state: string;
}

export interface CourseOption {
  slug: string;
  title: string;
}

const SELECT =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const STATUS_AFTER = [
  { value: "INTERESTED", label: "Interested" },
  { value: "ADMITTED", label: "Admitted" },
  { value: "DEMO_REQUIRED", label: "Required Demo (another demo)" },
  { value: "", label: "Leave each status as it is" },
] as const;

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export function RecordDemoDialog({
  course,
  defaultCourseSlug,
  courses,
  leads,
}: {
  course: string;
  defaultCourseSlug: string;
  courses: CourseOption[];
  leads: DemoLead[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [courseSlug, setCourseSlug] = useState(defaultCourseSlug);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("");
  const [mode, setMode] = useState("offline");
  const [trainer, setTrainer] = useState("");
  const [statusAfter, setStatusAfter] = useState<string>("INTERESTED");
  const [attended, setAttended] = useState<Set<number>>(
    () => new Set(leads.filter((l) => l.state === "DEMO_REQUIRED").map((l) => l.id)),
  );
  const [feedback, setFeedback] = useState<Record<number, string>>({});
  const [pending, startTransition] = useTransition();

  const toggle = (id: number) =>
    setAttended((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const submit = () =>
    startTransition(async () => {
      const result = await recordDemoAttendance({
        courseSlug,
        date,
        time,
        mode: mode as "offline" | "online" | "hybrid",
        trainer,
        statusAfter: statusAfter as "" | "INTERESTED",
        attendees: leads
          .filter((l) => attended.has(l.id))
          .map((l) => ({ leadId: l.id, feedback: feedback[l.id] ?? "" })),
      });
      if (result.success) {
        toast.success(`${result.message} You can now send them the After demo message.`);
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" variant="outline" />}>
        <ClipboardCheck className="h-4 w-4" />
        Record demo
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Record demo attended · {course}</DialogTitle>
          <DialogDescription>
            Tick the students who attended and note their feedback. It is saved on each student&apos;s record.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="rd-course">Demo for course</Label>
              <select id="rd-course" className={SELECT} value={courseSlug} onChange={(e) => setCourseSlug(e.target.value)}>
                <option value="">Choose a course</option>
                {courses.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rd-date">Demo date</Label>
              <Input id="rd-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rd-time">Time (optional)</Label>
              <Input id="rd-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rd-mode">Mode</Label>
              <select id="rd-mode" className={SELECT} value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="offline">In person</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rd-trainer">Trainer (optional)</Label>
              <Input id="rd-trainer" value={trainer} onChange={(e) => setTrainer(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Who attended</Label>
            <ul className="mt-1.5 divide-y rounded-lg border">
              {leads.map((lead) => {
                const on = attended.has(lead.id);
                return (
                  <li key={lead.id} className={`px-3 py-2 ${on ? "bg-emerald-50/60" : ""}`}>
                    <label className="flex cursor-pointer items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-primary"
                        checked={on}
                        onChange={() => toggle(lead.id)}
                      />
                      <span className="min-w-0 flex-1 truncate font-medium">{lead.name}</span>
                      <span
                        className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${leadStatusStyle(lead.state)}`}
                      >
                        {leadStatusLabel(lead.state)}
                      </span>
                    </label>
                    {on && (
                      <Input
                        aria-label={`Feedback from ${lead.name}`}
                        placeholder="Feedback / remarks (optional), e.g. liked the trainer, wants weekend batch"
                        className="mt-2 h-8"
                        value={feedback[lead.id] ?? ""}
                        onChange={(e) => setFeedback((current) => ({ ...current, [lead.id]: e.target.value }))}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rd-status">After the demo, set their status to</Label>
            <select id="rd-status" className={SELECT} value={statusAfter} onChange={(e) => setStatusAfter(e.target.value)}>
              {STATUS_AFTER.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <Button className="w-full" onClick={submit} disabled={pending || attended.size === 0 || !courseSlug || !date}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardCheck className="h-4 w-4" />}
            Save demo for {attended.size} {attended.size === 1 ? "student" : "students"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
