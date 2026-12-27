/**
 * Validation for the Career & Employability Skills enquiry, kept free of
 * "use server" and database imports so it can be unit-tested directly.
 */
import { z } from "zod";
import { careerSkillsCourses, isCareerSkillsCourseId } from "@/data/career-skills";

export const BOTH_COURSES = "both" as const;

export const careerSkillsEnquirySchema = z.object({
  courseId: z.string(),
  name: z.string().trim().min(2, "Enter your name."),
  phone: z.string().regex(/^\d{10}$/, "Enter a 10-digit mobile number."),
  email: z.string().trim().email("Enter a valid email, or leave it empty.").or(z.literal("")),
  status: z.enum(["Student", "Fresher", "Working professional"]),
  mode: z.enum(["Classroom", "Online", "No preference"]),
  contactConsent: z.literal(true),
  honeypot: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmContent: z.string().optional(),
  utmTerm: z.string().optional(),
  currentPath: z.string().max(300).optional(),
  referrer: z.string().max(500).optional(),
  analyticsDistinctId: z.string().optional(),
});

export type CareerSkillsEnquiryInput = z.input<typeof careerSkillsEnquirySchema>;

/** The lead's course text for a valid ID, or null for anything else. */
export function enquiryCourseTitle(courseId: string): string | null {
  if (courseId === BOTH_COURSES) {
    return `${careerSkillsCourses["aptitude-reasoning"].title} + ${careerSkillsCourses["english-communication"].title}`;
  }
  return isCareerSkillsCourseId(courseId) ? careerSkillsCourses[courseId].title : null;
}
