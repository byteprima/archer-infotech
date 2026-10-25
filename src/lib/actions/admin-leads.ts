"use server";

import { z } from "zod";
import { counsellorFields } from "@/lib/leads/profile-fields";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { LEAD_STATUS, leads } from "@/db/schema";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/leads/experience-level";
import { logAdminAction, requireAdminAction } from "@/lib/admin";
import { insertLeadWithEnquiryNumber } from "@/lib/leads/allocate-enquiry-number";
import { phoneKey } from "@/lib/leads/phone";
import { classifyCourseGroup, isCourseGroup } from "@/lib/leads/course-group";


const updateLeadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  // WhatsApp and walk-in enquiries often come with no email; requiring one
  // made those leads impossible to edit after they were imported.
  email: z.string().email("Please enter a valid email address.").or(z.literal("")),
  phone: z.string().min(10, "Please enter a valid phone number."),
  courseInterest: z.string().optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVEL_OPTIONS).or(z.literal("")).optional(),
  message: z.string().optional(),
  source: z.string().optional(),
  status: z.enum(LEAD_STATUS),
  notes: z.string().optional(),
  assignedTo: z.string().optional(),
  followUpDate: z.string().optional(),
  ...counsellorFields,
});

export type LeadUpdateData = z.infer<typeof updateLeadSchema>;

// Manual create: name + phone are required (a WhatsApp enquiry often has only a
// phone), email is optional, and source defaults to "manual".
const createLeadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address.").or(z.literal("")).optional(),
  phone: z.string().min(8, "Please enter a valid phone number."),
  courseInterest: z.string().optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVEL_OPTIONS).or(z.literal("")).optional(),
  message: z.string().optional(),
  source: z.string().optional(),
  status: z.enum(LEAD_STATUS).optional(),
  notes: z.string().optional(),
  assignedTo: z.string().optional(),
  followUpDate: z.string().optional(),
  ...counsellorFields,
});

export type LeadCreateData = z.infer<typeof createLeadSchema>;

export type ActionResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
  id?: number;
};

export async function getLeadById(id: number) {
  await requireAdminAction();

  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result[0] || null;
}

export async function createLead(data: LeadCreateData): Promise<ActionResult> {
  await requireAdminAction();

  const validation = createLeadSchema.safeParse(data);

  if (!validation.success) {
    return {
      success: false,
      message: "Validation failed.",
      errors: validation.error.flatten().fieldErrors,
    };
  }

  const followUpDate = validation.data.followUpDate
    ? new Date(validation.data.followUpDate)
    : null;

  // Through the shared allocator, so a lead typed in by hand carries the same
  // ENQ-YYYY-NNNN reference as one that arrived from the website.
  const { id: newId } = insertLeadWithEnquiryNumber({
    name: validation.data.name,
    email: validation.data.email || "",
    phone: validation.data.phone,
    courseInterest: validation.data.courseInterest || null,
    experienceLevel: validation.data.experienceLevel || null,
    message: validation.data.message || null,
    source: validation.data.source || "manual",
    status: validation.data.status || "NEW",
    notes: validation.data.notes || null,
    assignedTo: validation.data.assignedTo || null,
    followUpDate,
    altPhone: validation.data.altPhone || null,
    qualification: validation.data.qualification || null,
    college: validation.data.college || null,
    passingYear:
      validation.data.passingYear === "" || validation.data.passingYear === undefined
        ? null
        : Number(validation.data.passingYear),
    currentStatus: validation.data.currentStatus || null,
    preferredTiming: validation.data.preferredTiming || null,
    expectedJoining: validation.data.expectedJoining || null,
    modePreference: validation.data.modePreference || null,
    // The Student Profile fields, so a lead typed in with a full profile
    // keeps it, exactly as the lead page's profile tabs would save it.
    dateOfBirth: validation.data.dateOfBirth || null,
    gender: validation.data.gender || null,
    city: validation.data.city || null,
    address: validation.data.address || null,
    permanentAddress: validation.data.permanentAddress || null,
    specialisation: validation.data.specialisation || null,
    percentage: validation.data.percentage || null,
    totalExperience: validation.data.totalExperience || null,
    currentCompany: validation.data.currentCompany || null,
    designation: validation.data.designation || null,
    currentCtc: validation.data.currentCtc || null,
    noticePeriod: validation.data.noticePeriod || null,
    skills: validation.data.skills || null,
  });

  revalidatePath("/admin/leads");

  await logAdminAction({
    action: "lead.create",
    entityType: "lead",
    entityId: newId,
    summary: `Added lead "${validation.data.name}"`,
    metadata: {
      source: validation.data.source || "manual",
      status: validation.data.status || "NEW",
    },
  });

  return {
    success: true,
    message: "Lead added successfully.",
    id: newId,
  };
}

export async function updateLead(id: number, data: LeadUpdateData): Promise<ActionResult> {
  await requireAdminAction();

  const validation = updateLeadSchema.safeParse(data);

  if (!validation.success) {
    return {
      success: false,
      message: "Validation failed.",
      errors: validation.error.flatten().fieldErrors,
    };
  }

  const existing = await db.select().from(leads).where(eq(leads.id, id)).limit(1);

  if (!existing[0]) {
    return {
      success: false,
      message: "Lead not found.",
    };
  }

  const followUpDate = validation.data.followUpDate
    ? new Date(validation.data.followUpDate)
    : null;

  await db
    .update(leads)
    .set({
      name: validation.data.name,
      email: validation.data.email,
      phone: validation.data.phone,
      // Correcting a phone has to move its matching key too, or the lead stays
      // findable under the wrong number.
      phoneNormalised: phoneKey(validation.data.phone),
      courseInterest: validation.data.courseInterest || null,
      experienceLevel: validation.data.experienceLevel || null,
      message: validation.data.message || null,
      source: validation.data.source || null,
      status: validation.data.status,
      notes: validation.data.notes || null,
      assignedTo: validation.data.assignedTo || null,
      followUpDate,
      altPhone: validation.data.altPhone || null,
      qualification: validation.data.qualification || null,
      college: validation.data.college || null,
      passingYear:
        validation.data.passingYear === "" || validation.data.passingYear === undefined
          ? null
          : Number(validation.data.passingYear),
      currentStatus: validation.data.currentStatus || null,
      preferredTiming: validation.data.preferredTiming || null,
      expectedJoining: validation.data.expectedJoining || null,
      modePreference: validation.data.modePreference || null,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, id));

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);

  await logAdminAction({
    action: "lead.update",
    entityType: "lead",
    entityId: id,
    summary: `Updated lead "${validation.data.name}"`,
    metadata: {
      status: validation.data.status,
      assignedTo: validation.data.assignedTo || null,
      followUpDate: followUpDate?.toISOString() || null,
    },
  });

  return {
    success: true,
    message: "Lead updated successfully.",
  };
}

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address.").or(z.literal("")),
  phone: z.string().trim().min(8, "Please enter a valid phone number."),
  courseInterest: z.string().trim().max(500).optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVEL_OPTIONS).or(z.literal("")).optional(),
  modePreference: z.string().trim().max(40).optional(),
  source: z.string().trim().max(120).optional(),
  message: z.string().max(5000).optional(),
});
export type LeadEnquiryData = z.infer<typeof enquirySchema>;

/**
 * Saves the Lead Details card: what the enquirer gave at the time of the
 * enquiry, corrected by staff. Status and follow-ups are not touched here.
 */
export async function updateLeadEnquiry(
  id: number,
  data: LeadEnquiryData,
): Promise<ActionResult> {
  await requireAdminAction();

  const validation = enquirySchema.safeParse(data);
  if (!validation.success) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      errors: validation.error.flatten().fieldErrors,
    };
  }
  const v = validation.data;

  const existing = await db.select({ id: leads.id }).from(leads).where(eq(leads.id, id)).limit(1);
  if (!existing[0]) return { success: false, message: "Lead not found." };

  await db
    .update(leads)
    .set({
      name: v.name,
      email: v.email,
      phone: v.phone,
      // Correcting a phone has to move its matching key too.
      phoneNormalised: phoneKey(v.phone),
      courseInterest: v.courseInterest || null,
      experienceLevel: v.experienceLevel || null,
      modePreference: v.modePreference || null,
      source: v.source || null,
      message: v.message || null,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, id));

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);

  await logAdminAction({
    action: "lead.update",
    entityType: "lead",
    entityId: id,
    summary: `Updated lead details for "${v.name}"`,
  });

  return { success: true, message: "Lead details saved." };
}

// Mode is edited in the Lead Details card, so it is not part of this save.
const profileSchema = z.object(counsellorFields).omit({ modePreference: true });
export type LeadProfileData = z.infer<typeof profileSchema>;

/**
 * Saves only the counsellor-filled profile tabs (personal, academic,
 * professional) on the lead page. The enquiry details above it are shown read-only, so this never
 * touches name, phone or anything else the visitor gave.
 */
export async function updateLeadProfile(
  id: number,
  data: LeadProfileData,
): Promise<ActionResult> {
  await requireAdminAction();

  const validation = profileSchema.safeParse(data);
  if (!validation.success) {
    return {
      success: false,
      message: "Validation failed.",
      errors: validation.error.flatten().fieldErrors,
    };
  }
  const v = validation.data;

  const existing = await db
    .select({ id: leads.id, name: leads.name })
    .from(leads)
    .where(eq(leads.id, id))
    .limit(1);
  if (!existing[0]) return { success: false, message: "Lead not found." };

  await db
    .update(leads)
    .set({
      altPhone: v.altPhone || null,
      qualification: v.qualification || null,
      college: v.college || null,
      passingYear: v.passingYear === "" || v.passingYear === undefined ? null : Number(v.passingYear),
      currentStatus: v.currentStatus || null,
      preferredTiming: v.preferredTiming || null,
      expectedJoining: v.expectedJoining || null,
      dateOfBirth: v.dateOfBirth || null,
      gender: v.gender || null,
      city: v.city || null,
      address: v.address || null,
      permanentAddress: v.permanentAddress || null,
      specialisation: v.specialisation || null,
      percentage: v.percentage || null,
      totalExperience: v.totalExperience || null,
      currentCompany: v.currentCompany || null,
      designation: v.designation || null,
      currentCtc: v.currentCtc || null,
      noticePeriod: v.noticePeriod || null,
      skills: v.skills || null,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, id));

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);

  await logAdminAction({
    action: "lead.update",
    entityType: "lead",
    entityId: id,
    summary: `Updated profile for "${existing[0].name}"`,
  });

  return { success: true, message: "Profile saved." };
}

// Permanently delete a lead — used from the admin leads table to remove
// duplicate / spam enquiries. Guarded by admin auth and audit-logged.
export async function deleteLead(id: number): Promise<ActionResult> {
  await requireAdminAction();

  const existing = await db.select().from(leads).where(eq(leads.id, id)).limit(1);

  if (!existing[0]) {
    return {
      success: false,
      message: "Lead not found.",
    };
  }

  await db.delete(leads).where(eq(leads.id, id));

  revalidatePath("/admin/leads");

  await logAdminAction({
    action: "lead.delete",
    entityType: "lead",
    entityId: id,
    summary: `Deleted lead "${existing[0].name}"`,
    metadata: {
      email: existing[0].email || null,
      phone: existing[0].phone || null,
      courseInterest: existing[0].courseInterest || null,
    },
  });

  return {
    success: true,
    message: "Lead deleted successfully.",
  };
}

/**
 * Move a lead to another course group on the leads sheet.
 *
 * Passing the group the classifier would pick anyway stores null instead, so
 * the lead keeps following its course interest if that is corrected later;
 * only a genuine override is pinned.
 */
export async function setLeadCourseGroup(id: number, group: string): Promise<ActionResult> {
  await requireAdminAction();

  if (!isCourseGroup(group)) {
    return { success: false, message: "Unknown course group." };
  }

  const existing = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  const lead = existing[0];
  if (!lead) {
    return { success: false, message: "Lead not found." };
  }

  const pinned = classifyCourseGroup(lead.courseInterest) === group ? null : group;
  await db
    .update(leads)
    .set({ courseGroup: pinned, updatedAt: new Date() })
    .where(eq(leads.id, id));

  revalidatePath("/admin/leads");

  await logAdminAction({
    action: "lead.course_group",
    entityType: "lead",
    entityId: id,
    summary: `Moved lead "${lead.name}" to ${group}`,
    metadata: { from: lead.courseGroup, to: group, pinned: pinned !== null },
  });

  return { success: true, message: `Moved to ${group}.` };
}
