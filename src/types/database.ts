export type UserRole =
  | "customer"
  | "client"
  | "admin"
  | "lawyer"
  | "advocate"
  | "junior_advocate"
  | "law_student";
export type AvailabilityStatus = "Available" | "Busy" | "Unavailable";
export type PaymentStatus =
  | "Pending"
  | "Payment Pending Verification"
  | "Successful"
  | "Failed"
  | "Refunded"
  | "Rejected";
export type BookingStatus =
  | "Pending Payment"
  | "Confirmed"
  | "Assigned"
  | "In Progress"
  | "Completed"
  | "Cancelled";
export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "In Progress"
  | "Resolved"
  | "Closed";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export type CategoryType = "practice" | "specialist";

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_name: string | null;
  category_type?: CategoryType;
  common_issues?: string[];
  how_we_help?: string[];
  image_url?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  common_issues: string[];
  how_we_help: string[];
  consultation_fee: number | null;
  original_fee: number | null;
  duration_minutes: number;
  image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  category?: ServiceCategory | null;
}

export interface Lawyer {
  id: string;
  profile_id: string | null;
  full_name: string;
  slug: string;
  qualification: string;
  bar_council_id: string | null;
  specialization: string;
  service_category_ids: string[];
  experience_years: number;
  languages: string[];
  bio: string | null;
  consultation_fee: number;
  availability_status: AvailabilityStatus;
  availability_schedule: Record<string, string[]>;
  profile_image_url: string | null;
  city: string | null;
  state: string | null;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  user_id: string | null;
  service_category_id: string | null;
  service_id: string | null;
  lawyer_id: string | null;
  legal_problem_title: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  country?: string;
  state: string;
  city: string;
  preferred_language: string;
  problem_description: string;
  preferred_date: string | null;
  preferred_slot: string | null;
  consultation_mode: string;
  consultation_fee: number;
  payment_status: PaymentStatus;
  booking_status: BookingStatus;
  evidence_paths?: string[];
  voice_path?: string | null;
  payment_indication_submitted_at?: string | null;
  payment_indication_note?: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  service?: Pick<Service, "id" | "title" | "slug"> | null;
  service_category?: Pick<ServiceCategory, "id" | "name" | "slug"> | null;
  lawyer?: Pick<Lawyer, "id" | "full_name" | "qualification" | "specialization"> | null;
}

export interface Payment {
  id: string;
  booking_id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  amount: number;
  amount_paise: number;
  currency: string;
  payment_method: string | null;
  status: PaymentStatus;
  gateway_response: Record<string, unknown> | null;
  verified_at: string | null;
  transaction_timestamp: string;
  created_at: string;
  updated_at: string;
  booking?: Pick<
    Booking,
    "id" | "booking_code" | "customer_name" | "customer_phone" | "customer_email" | "legal_problem_title"
  > | null;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  legal_problem: string;
  message: string;
  status: EnquiryStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_role_or_city: string | null;
  service_name: string | null;
  rating: number;
  content: string;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  id: string;
  category_id?: string | null;
  service_id: string | null;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  youtube?: string;
}

export interface WebsiteSettings {
  id: string;
  site_key: string;
  brand_name: string;
  tagline: string;
  logo_url: string;
  hero_headline: string;
  hero_subheading: string;
  about_title: string;
  about_content: string;
  contact_phone: string;
  contact_email: string;
  office_address: string;
  whatsapp_number: string | null;
  social_links: SocialLinks;
  footer_text: string;
  default_consultation_fee: number;
  created_at: string;
  updated_at: string;
}
