import type { Enquiry, WebsiteSettings } from "@/types/database";

export interface SiteStatsConfig {
  show_live_activity: boolean;
  lawyers_online_count: string;
  lawyers_online_label: string;
  active_calls_count: string;
  active_calls_label: string;
  active_chats_count: string;
  active_chats_label: string;
  show_trust_stats: boolean;
  rating_value: string;
  rating_label: string;
  experienced_lawyers_value: string;
  experienced_lawyers_label: string;
  satisfied_clients_value: string;
  satisfied_clients_label: string;
  years_experience_value: string;
  years_experience_label: string;
}

export const DEFAULT_SITE_STATS: SiteStatsConfig = {
  show_live_activity: true,
  lawyers_online_count: "4,787",
  lawyers_online_label: "Lawyers Online Now",
  active_calls_count: "339",
  active_calls_label: "Active Calls",
  active_chats_count: "488",
  active_chats_label: "Active Chats",
  show_trust_stats: true,
  rating_value: "4.3",
  rating_label: "Based on 500 Reviews",
  experienced_lawyers_value: "18K+",
  experienced_lawyers_label: "Experienced Lawyers",
  satisfied_clients_value: "1M+",
  satisfied_clients_label: "Satisfied Clients",
  years_experience_value: "20+ Years",
  years_experience_label: "Experience",
};

export interface ExtendedWebsiteSettings extends WebsiteSettings {
  mission_text?: string | null;
  vision_text?: string | null;
  how_we_help_text?: string | null;
  registration_info?: string | null;
  free_legal_aid_eligibility?: string | null;
  legal_notice_aid_note?: string | null;
  map_embed_url?: string | null;
  site_stats?: SiteStatsConfig | null;
}

export interface ExtendedEnquiry extends Enquiry {
  enquiry_code?: string | null;
  age?: number | null;
  district?: string | null;
  taluk?: string | null;
  police_station?: string | null;
  nearby_court?: string | null;
  nearby_landmark?: string | null;
  opponent_district?: string | null;
  opponent_taluk?: string | null;
  document_paths?: string[];
  photo_paths?: string[];
  voice_path?: string | null;
  source_type?: string | null;
}

export interface AppointmentSlot {
  id: string;
  slot_label: string;
  start_time: string;
  end_time: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppointmentBlockedDate {
  id: string;
  blocked_date: string;
  slot_id: string | null;
  reason: string | null;
  created_at: string;
}

export type AppointmentStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface AppointmentRecord {
  id: string;
  reference_code: string;
  appointment_date: string;
  slot_id: string;
  slot_label: string;
  client_name: string;
  mobile: string;
  email: string;
  legal_problem: string;
  lawyer_id: string | null;
  consultation_mode: string;
  notes: string | null;
  status: AppointmentStatus;
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface AssociateProfile {
  id: string;
  full_name: string;
  designation: string;
  specialization: string;
  practice_location: string;
  experience_years: number;
  profile_info: string | null;
  photo_url: string | null;
  bar_council_id: string | null;
  languages: string[];
  is_verified: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface AdvocateRegistration {
  id: string;
  registration_code: string;
  full_name: string;
  mobile: string;
  email: string;
  gender: string;
  district: string;
  practice_location: string;
  enrolment_number: string;
  enrolment_year: number;
  specialization: string;
  years_of_practice: number;
  practising_court: string;
  free_legal_aid_interest: boolean;
  photo_path: string | null;
  document_paths: string[];
  status: "Pending" | "Approved" | "Rejected";
  admin_remarks: string | null;
  approved_associate_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface JuniorAdvocateRegistration {
  id: string;
  user_id?: string | null;
  registration_code: string;
  full_name: string;
  age?: number | null;
  gender?: string | null;
  mobile: string;
  email: string;
  district: string;
  college_university?: string | null;
  qualification?: string | null;
  current_practice_details?: string | null;
  experience_details?: string | null;
  currently_practising_at?: string | null;
  court_name?: string | null;
  office_or_individual?: string | null;
  native_place?: string | null;
  enrolment_number: string | null;
  enrolment_year: number | null;
  senior_advocate_name: string | null;
  court_location: string | null;
  resource_interests: string[];
  document_paths: string[];
  status: "Pending" | "Approved" | "Rejected";
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface LegalResource {
  id: string;
  title: string;
  category: string;
  description: string | null;
  file_path: string | null;
  external_url: string | null;
  is_paid?: boolean;
  fee_inr?: number;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface LawStudentRegistration {
  id: string;
  user_id?: string | null;
  registration_code: string;
  full_name: string;
  age: number;
  gender: string;
  mobile: string;
  email: string;
  college_name: string;
  course: string;
  current_year: string;
  percentage: number | null;
  native_district: string;
  internship_interests: string[];
  preferred_internship_type?: string | null;
  additional_details?: string | null;
  career_interest: string | null;
  resume_path: string | null;
  status: "Pending" | "Reviewed" | "Shortlisted" | "Archived";
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface FreeLegalAidRequest {
  id: string;
  reference_code: string;
  applicant_name: string;
  age: number | null;
  mobile: string;
  email: string;
  district: string;
  annual_income: string | null;
  legal_problem: string;
  income_proof_path: string | null;
  supporting_doc_paths: string[];
  status: "Pending" | "Under Review" | "Approved" | "Declined" | "Closed";
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface LegalNoticeRequest {
  id: string;
  reference_code: string;
  applicant_name: string;
  mobile: string;
  email: string;
  legal_problem: string;
  opposite_party_details: string;
  is_sponsored_aid_request: boolean;
  document_paths: string[];
  status: "Pending" | "Under Review" | "In Progress" | "Completed" | "Closed";
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface LegalOpinionRequest {
  id: string;
  reference_code: string;
  applicant_name: string;
  mobile: string;
  email: string;
  property_details: string;
  document_number: string | null;
  survey_number: string | null;
  patta_number: string | null;
  ec_number: string | null;
  property_location: string;
  document_paths: string[];
  status: "Pending" | "Under Review" | "Completed" | "Closed";
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkFromHomeApplication {
  id: string;
  reference_code: string;
  applicant_name: string;
  age: number | null;
  mobile: string;
  email: string;
  district: string;
  role_type: string;
  languages_known: string | null;
  experience_details: string | null;
  resume_path: string | null;
  status: "Pending" | "Shortlisted" | "Rejected" | "Hired";
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface ImportantLinkItem {
  id: string;
  category: string;
  title: string;
  url: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FounderProfile {
  id: string;
  full_name: string;
  designation: string;
  photo_url: string | null;
  short_biography: string;
  professional_background: string | null;
  experience_details: string | null;
  additional_info: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface DisclaimerRecord {
  id: string;
  title: string;
  content: string;
  agree_button_text: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
