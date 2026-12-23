import { z } from "zod";

export function generateReferenceCode(prefix: string): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${y}${m}${d}-${rand}`;
}

export const clientEnquiryExtendedSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(120),
  age: z.coerce.number().int().min(1).max(120).optional().nullable(),
  phone: z.string().trim().min(8, "Valid mobile number required").max(20),
  email: z.string().trim().email("Valid email address required"),
  district: z.string().trim().min(2, "District is required").max(100),
  taluk: z.string().trim().max(100).optional().nullable(),
  police_station: z.string().trim().max(120).optional().nullable(),
  nearby_court: z.string().trim().max(120).optional().nullable(),
  nearby_landmark: z.string().trim().max(150).optional().nullable(),
  legal_problem: z.string().trim().min(2, "Legal problem type is required").max(180),
  message: z.string().trim().min(10, "Please describe your legal problem clearly").max(4000),
  opponent_district: z.string().trim().max(100).optional().nullable(),
  opponent_taluk: z.string().trim().max(100).optional().nullable(),
  document_paths: z.array(z.string()).max(10).default([]),
  photo_paths: z.array(z.string()).max(10).default([]),
  voice_path: z.string().max(400).optional().nullable(),
  source_type: z.enum(["contact", "looking-for-advocate", "talk-to-lawyer"]).default("looking-for-advocate"),
});

export const appointmentCreateSchema = z.object({
  appointment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid YYYY-MM-DD date required"),
  slot_id: z.string().uuid("Valid time slot is required"),
  client_name: z.string().trim().min(2, "Full name is required").max(120),
  mobile: z.string().trim().min(8, "Valid mobile number required").max(20),
  email: z.string().trim().email("Valid email required"),
  legal_problem: z.string().trim().min(3, "Legal problem is required").max(250),
  lawyer_id: z.string().uuid().optional().nullable(),
  consultation_mode: z.string().trim().max(80).default("Office / Phone Consultation"),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const advocateRegistrationSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  gender: z.enum(["Male", "Female", "Other"]),
  district: z.string().trim().min(2).max(100),
  practice_location: z.string().trim().min(2).max(150),
  enrolment_number: z.string().trim().min(2).max(80),
  enrolment_year: z.coerce.number().int().min(1950).max(new Date().getFullYear()),
  specialization: z.string().trim().min(2).max(200),
  years_of_practice: z.coerce.number().int().min(0).max(75),
  practising_court: z.string().trim().min(2).max(160),
  free_legal_aid_interest: z.boolean().default(false),
  photo_path: z.string().max(400).optional().nullable(),
  document_paths: z.array(z.string()).max(10).default([]),
});

export const juniorAdvocateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  district: z.string().trim().min(2).max(100),
  college_university: z.string().trim().max(200).optional().nullable(),
  qualification: z.string().trim().min(2, "Qualification is required").max(150),
  current_practice_details: z
    .string()
    .trim()
    .min(3, "Current practice details are required")
    .max(1000),
  experience_details: z.string().trim().max(500).optional().nullable(),
  enrolment_number: z.string().trim().max(80).optional().nullable(),
  enrolment_year: z.coerce.number().int().min(1980).max(new Date().getFullYear()).optional().nullable(),
  senior_advocate_name: z.string().trim().max(120).optional().nullable(),
  court_location: z.string().trim().max(140).optional().nullable(),
  resource_interests: z.array(z.string()).default([]),
  document_paths: z.array(z.string()).max(5).default([]),
});

export const lawStudentSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  age: z.coerce.number().int().min(16).max(70),
  gender: z.enum(["Male", "Female", "Other"]),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  college_name: z.string().trim().min(2).max(200),
  course: z.enum(["3 Years LL.B.", "5 Years Integrated LL.B."]),
  current_year: z.string().trim().min(1).max(40),
  percentage: z.coerce.number().min(0).max(100).optional().nullable(),
  native_district: z.string().trim().min(2).max(100),
  internship_interests: z.array(z.string()).min(1, "Select at least one interest"),
  career_interest: z.string().trim().max(250).optional().nullable(),
  resume_path: z.string().max(400).optional().nullable(),
});

export const freeLegalAidSchema = z.object({
  applicant_name: z.string().trim().min(2).max(120),
  age: z.coerce.number().int().min(1).max(120).optional().nullable(),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  district: z.string().trim().min(2).max(100),
  annual_income: z.string().trim().max(100).optional().nullable(),
  legal_problem: z.string().trim().min(10).max(4000),
  income_proof_path: z.string().max(400).optional().nullable(),
  supporting_doc_paths: z.array(z.string()).max(8).default([]),
});

export const legalNoticeSchema = z.object({
  applicant_name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  legal_problem: z.string().trim().min(10).max(4000),
  opposite_party_details: z.string().trim().min(5).max(2000),
  is_sponsored_aid_request: z.boolean().default(false),
  document_paths: z.array(z.string()).max(8).default([]),
});

export const legalOpinionSchema = z.object({
  applicant_name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  property_details: z.string().trim().min(5).max(3000),
  document_number: z.string().trim().max(100).optional().nullable(),
  survey_number: z.string().trim().max(100).optional().nullable(),
  patta_number: z.string().trim().max(100).optional().nullable(),
  ec_number: z.string().trim().max(100).optional().nullable(),
  property_location: z.string().trim().min(2).max(200),
  document_paths: z.array(z.string()).max(10).default([]),
});

export const workFromHomeSchema = z.object({
  applicant_name: z.string().trim().min(2).max(120),
  age: z.coerce.number().int().min(18).max(75).optional().nullable(),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  district: z.string().trim().min(2).max(100),
  role_type: z.enum(["Telecalling", "Office-Related Assistance", "Other Remote Opportunity"]),
  languages_known: z.string().trim().max(200).optional().nullable(),
  experience_details: z.string().trim().max(2000).optional().nullable(),
  resume_path: z.string().max(400).optional().nullable(),
});
