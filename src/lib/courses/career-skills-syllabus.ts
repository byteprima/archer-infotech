import { moduleLabel, totalHours, type CareerSkillsCourse } from "@/data/career-skills";
import { siteConfig } from "@/data/site-config";

export function syllabusFilename(course: CareerSkillsCourse): string {
  return `archer-infotech-${course.id}-syllabus.md`;
}

/** Student-facing syllabus in Markdown. Derived from the same data as the page. */
export function buildSyllabusMarkdown(course: CareerSkillsCourse): string {
  const url = `${siteConfig.url}/courses/career-employability-skills/${course.slug}`;
  const L: string[] = [];
  L.push(`# ${course.title}`, "");
  L.push(`**Archer Infotech, Pune · Career & Employability Skills**  `);
  L.push(`**${totalHours(course)} guided hours · ${course.modules.length} modules · ${course.levelLabel}**`, "");
  L.push(`Course page: ${url}`, "");
  L.push("## Course overview", "", course.overview, "");
  L.push("## Who should join", "");
  for (const a of course.audience) L.push(`- **${a.title}.** ${a.detail}`);
  L.push("", "**Before you start:**", "");
  for (const p of course.prerequisites) L.push(`- ${p}`);
  L.push("", "## Learning outcomes", "", "By the end of the course, learners should be able to", "");
  for (const o of course.outcomes) L.push(`- ${o}`);
  L.push("", "## Teaching plan", "");
  L.push(
    `A sample timetable is ${course.sampleTimetable}. This is illustrative; actual batch timings are confirmed at enquiry. Each session follows: ${course.sessionFlow.join(" → ")}.`,
    "",
  );
  L.push("| Module | Title | Hours |", "|---|---|---:|");
  for (const m of course.modules) L.push(`| ${String(m.position).padStart(2, "0")} | ${m.title} | ${m.hours} |`);
  L.push(`| | **Total** | **${totalHours(course)}** |`, "");
  for (const m of course.modules) {
    L.push(`### ${moduleLabel(m.position)} — ${m.title} (${m.hours} hours)`, "");
    if (m.split) for (const s of m.split) L.push(`- **${s.label}** — ${s.detail}`);
    else for (const t of m.topics) L.push(`- ${t}`);
    L.push("", `**Practice.** ${m.practice}`, "");
  }
  L.push(`## ${course.assessment.heading}`, "");
  L.push(`| ${course.assessment.columnLabel} | Weight | ${course.assessment.evidenceLabel} |`, "|---|---:|---|");
  for (const r of course.assessment.rows) L.push(`| ${r.component} | ${r.weight}% | ${r.evidence} |`);
  L.push(`| **Total** | **${course.assessment.rows.reduce((s, r) => s + r.weight, 0)}%** | ${course.assessment.footnote} |`, "");
  for (const n of course.assessment.notes) L.push(`- ${n}`);
  L.push("", "## Learner portfolio", "");
  for (const p of course.portfolio) L.push(`- ${p}`);
  L.push("", "## Curriculum references", "", course.referencesNote, "");
  for (const r of course.references) L.push(`- [${r.label}](${r.href}) — ${r.note}`);
  L.push("", course.disclaimer, "");
  L.push("## Fees and batches", "");
  L.push(
    `Fees and upcoming batch timings are confirmed by a counsellor. Call ${siteConfig.contact.phone}, email ${siteConfig.contact.email} or enquire at ${url}#enquiry.`,
    "",
  );
  return L.join("\n");
}
