/** Mechanism strings written by the public forms, shown the way the team says them. */
export const SOURCE_LABELS: Record<string, string> = {
  contact_form: "Website (contact form)",
  counselor_modal: "Website (counsellor popup)",
  chat_widget: "Website (chat)",
  popup: "Website (popup)",
  manual: "Added by staff",
  whatsapp: "WhatsApp",
  website: "Website",
  referral: "Referral",
  internship_interest: "Internship form",
  final_year_internship: "Final-year internship page",
  codeleap_2027: "CodeLeap 2027 page",
  careercode_foundations: "CareerCode foundation course page",
  career_skills_course: "Aptitude / English course page",
};

export function sourceLabel(source: string | null): string {
  if (!source) return "";
  if (SOURCE_LABELS[source]) return SOURCE_LABELS[source];
  if (source.startsWith("report_download:") && source.includes("syllabus")) {
    return "Syllabus download";
  }
  if (source.startsWith("report_download")) return "Report download";
  if (source.startsWith("newsletter_signup")) return "Newsletter";
  return source;
}
