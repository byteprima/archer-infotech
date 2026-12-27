/**
 * Downloadable syllabus for the Career & Employability Skills courses, as
 * Markdown, generated from src/data/career-skills.ts so the download can
 * never disagree with the page. Ungated on purpose: the full syllabus is on
 * the page without a form, and the download is the same content in a file.
 *
 * Markdown, labelled as Markdown. There is no PDF pipeline for these
 * courses yet; the page link says ".md" so nobody expects a PDF.
 *
 * Any other course (or a category/slug mismatch) gets a real 404.
 */

import { NextResponse } from "next/server";
import { CAREER_SKILLS_CATEGORY, getCareerSkillsCourseBySlug } from "@/data/career-skills";
import { buildSyllabusMarkdown, syllabusFilename } from "@/lib/courses/career-skills-syllabus";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [
    { category: CAREER_SKILLS_CATEGORY.slug, slug: "aptitude-and-reasoning-training-in-pune" },
    { category: CAREER_SKILLS_CATEGORY.slug, slug: "spoken-english-communication-skills-training-in-pune" },
  ];
}

export async function GET(_req: Request, { params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const course = getCareerSkillsCourseBySlug(slug);
  if (!course || category !== CAREER_SKILLS_CATEGORY.slug) {
    return new NextResponse("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  return new NextResponse(buildSyllabusMarkdown(course), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${syllabusFilename(course)}"`,
      // The page is the canonical, indexable version of this content.
      "X-Robots-Tag": "noindex",
      "Cache-Control": "public, max-age=300",
    },
  });
}
