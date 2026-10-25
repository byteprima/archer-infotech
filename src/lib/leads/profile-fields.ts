import { z } from "zod";

/**
 * The student-profile fields: details the COUNSELLOR fills in, not the visitor.
 *
 * A student enquiring from the website gives name, mobile, email, mode and
 * fresher/experienced — nothing more. Do not add these to any public enquiry
 * form: short forms are what keep enquiries coming.
 *
 * The one exception is the personal profile link (/p/[token]): a counsellor
 * sends it to one lead after first contact, and the student fills in their
 * own profile there. That is not a public form — it is tied to one lead and
 * expires.
 */
export const counsellorFields = {
  altPhone: z.string().trim().max(20).optional(),
  qualification: z.string().trim().max(120).optional(),
  college: z.string().trim().max(200).optional(),
  passingYear: z
    .union([z.literal(""), z.coerce.number().int().min(1950).max(2100)])
    .optional(),
  currentStatus: z.string().trim().max(120).optional(),
  preferredTiming: z.string().trim().max(120).optional(),
  expectedJoining: z.string().trim().max(120).optional(),
  modePreference: z.string().trim().max(40).optional(),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.")
    .or(z.literal(""))
    .optional(),
  gender: z.string().trim().max(20).optional(),
  city: z.string().trim().max(120).optional(),
  address: z.string().trim().max(500).optional(),
  permanentAddress: z.string().trim().max(500).optional(),
  specialisation: z.string().trim().max(120).optional(),
  percentage: z.string().trim().max(20).optional(),
  totalExperience: z.string().trim().max(40).optional(),
  currentCompany: z.string().trim().max(200).optional(),
  designation: z.string().trim().max(120).optional(),
  currentCtc: z.string().trim().max(40).optional(),
  noticePeriod: z.string().trim().max(40).optional(),
  skills: z.string().trim().max(1000).optional(),
};

export const profileSchema = z.object(counsellorFields).omit({ modePreference: true });
export type ProfileFields = z.infer<typeof profileSchema>;
export const PROFILE_FIELD_KEYS = Object.keys(profileSchema.shape) as (keyof ProfileFields)[];
