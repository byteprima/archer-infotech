"use server";

/**
 * Course enquiry for the Career & Employability Skills pages.
 *
 * A thin, validating front for submitLead — not a second CRM. It exists for
 * one reason: the browser sends a course ID, and the server must decide
 * whether that ID is real before anything is written. submitLead itself
 * accepts any course text (the contact form sends free titles), so the check
 * has to live here.
 *
 * The sample-lesson inputs never reach this action: they have no `name`
 * attributes and live outside the enquiry <form>.
 */

import { submitLead, type ActionResult } from "@/lib/actions/leads";
import {
  careerSkillsEnquirySchema as schema,
  enquiryCourseTitle,
  type CareerSkillsEnquiryInput,
} from "@/lib/courses/career-skills-enquiry-schema";

export async function submitCareerSkillsEnquiry(input: CareerSkillsEnquiryInput): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Please check the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const course = enquiryCourseTitle(d.courseId);
  if (!course) {
    return { success: false, message: "Please choose a course.", errors: { courseId: ["Unknown course."] } };
  }

  return submitLead({
    name: d.name,
    phone: d.phone,
    email: d.email,
    course,
    modePreference: d.mode === "Classroom" ? "Offline" : d.mode === "Online" ? "Online" : "No preference",
    experienceLevel: d.status === "Working professional" ? "Experienced" : "Fresher",
    message: [`Course enquiry: ${course}`, `Current status: ${d.status}`, `Mode preference: ${d.mode}`].join("\n"),
    honeypot: d.honeypot,
    source: "career_skills_course",
    utmSource: d.utmSource,
    utmMedium: d.utmMedium,
    utmCampaign: d.utmCampaign,
    utmContent: d.utmContent,
    utmTerm: d.utmTerm,
    currentPath: d.currentPath,
    referrer: d.referrer,
    analyticsDistinctId: d.analyticsDistinctId,
  });
}
