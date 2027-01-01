import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{8,18}$/, "Please enter a valid phone number"),
  email: z.string().trim().email("Please enter a valid email address").max(180),
  legal_problem: z
    .string()
    .trim()
    .min(2, "Please select or enter your legal issue")
    .max(180),
  message: z
    .string()
    .trim()
    .min(10, "Please describe your legal matter in at least 10 characters")
    .max(2500),
});

export const createBookingOrderSchema = z.object({
  service_category_id: z.string().uuid("Invalid legal category selected"),
  service_id: z.string().uuid("Invalid legal service selected").nullable().optional(),
  lawyer_id: z.string().uuid("Invalid lawyer selected").nullable().optional(),
  legal_problem_title: z.string().trim().min(2).max(200),
  customer_name: z.string().trim().min(2, "Full name is required").max(120),
  customer_phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{8,18}$/, "Valid mobile number is required"),
  customer_email: z.string().trim().email("Valid email address is required").max(180),
  country: z.string().trim().min(2, "Country is required").max(100).default("India"),
  state: z.string().trim().min(2, "State is required").max(100),
  city: z.string().trim().min(2, "City is required").max(100),
  preferred_language: z.string().trim().min(2, "Preferred language is required").max(60),
  problem_description: z
    .string()
    .trim()
    .min(15, "Please describe your legal issue in at least 15 characters")
    .max(4000),
  preferred_date: z.string().trim().optional().nullable(),
  preferred_slot: z.string().trim().max(80).optional().nullable(),
  consultation_mode: z.string().trim().max(60).optional().default("Phone / Video Call"),
  evidence_paths: z.array(z.string()).max(8).optional().default([]),
  voice_path: z.string().max(400).nullable().optional(),
});

export const verifyPaymentSchema = z.object({
  booking_code: z.string().trim().min(4).max(64),
  razorpay_order_id: z.string().trim().min(4),
  razorpay_payment_id: z.string().trim().min(4),
  razorpay_signature: z.string().trim().min(10),
});

export const paymentFailedSchema = z.object({
  booking_code: z.string().trim().min(4).max(64),
  razorpay_order_id: z.string().trim().min(4),
  reason: z.string().trim().max(500).optional(),
});

export const serviceCategorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().max(4000).optional().nullable(),
  icon_name: z.string().trim().max(60).optional().default("Scale"),
  category_type: z.enum(["practice", "specialist"]).default("practice"),
  common_issues: z.array(z.string().trim().min(1)).default([]),
  how_we_help: z.array(z.string().trim().min(1)).default([]),
  image_url: z.string().trim().max(1000).nullable().optional(),
  seo_title: z.string().trim().max(180).nullable().optional(),
  seo_description: z.string().trim().max(320).nullable().optional(),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const serviceSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  short_description: z.string().trim().min(10).max(320),
  description: z.string().trim().min(20).max(8000),
  common_issues: z.array(z.string().trim().min(1)).default([]),
  how_we_help: z.array(z.string().trim().min(1)).default([]),
  consultation_fee: z.coerce.number().int().min(0).max(500000).nullable().optional(),
  original_fee: z.coerce.number().int().min(0).max(500000).nullable().optional(),
  duration_minutes: z.coerce.number().int().min(10).max(240).default(30),
  image_url: z.string().trim().max(1000).nullable().optional(),
  is_featured: z.boolean().default(true),
  is_active: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
  seo_title: z.string().trim().max(180).nullable().optional(),
  seo_description: z.string().trim().max(320).nullable().optional(),
});

export const lawyerSchema = z.object({
  full_name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  qualification: z.string().trim().min(2).max(200),
  bar_council_id: z.string().trim().max(100).nullable().optional(),
  specialization: z.string().trim().min(2).max(200),
  service_category_ids: z.array(z.string().uuid()).default([]),
  experience_years: z.coerce.number().int().min(0).max(80),
  languages: z.array(z.string().trim().min(1)).min(1),
  bio: z.string().trim().max(4000).nullable().optional(),
  consultation_fee: z.coerce.number().int().min(0).max(500000),
  availability_status: z.enum(["Available", "Busy", "Unavailable"]).default("Available"),
  profile_image_url: z.string().trim().max(1000).nullable().optional(),
  city: z.string().trim().max(100).nullable().optional(),
  state: z.string().trim().max(100).nullable().optional(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const adminBookingUpdateSchema = z.object({
  booking_status: z.enum([
    "Pending Payment",
    "Confirmed",
    "Assigned",
    "In Progress",
    "Completed",
    "Cancelled",
  ]),
  payment_status: z
    .enum([
      "Pending",
      "Payment Pending Verification",
      "Successful",
      "Failed",
      "Refunded",
      "Rejected",
    ])
    .optional(),
  lawyer_id: z.string().uuid().nullable().optional(),
  admin_notes: z.string().trim().max(2000).nullable().optional(),
});

export const adminEnquiryUpdateSchema = z.object({
  status: z.enum(["New", "Contacted", "In Progress", "Resolved", "Closed"]),
  internal_notes: z.string().trim().max(2000).nullable().optional(),
});

export const testimonialSchema = z.object({
  client_name: z.string().trim().min(2).max(120),
  client_role_or_city: z.string().trim().max(120).nullable().optional(),
  service_name: z.string().trim().max(120).nullable().optional(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  content: z.string().trim().min(10).max(1500),
  is_published: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const faqSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  service_id: z.string().uuid().nullable().optional(),
  question: z.string().trim().min(5).max(500),
  answer: z.string().trim().min(5).max(3000),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const websiteSettingsSchema = z.object({
  brand_name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  logo_url: z.string().trim().min(1).max(1000),
  hero_headline: z.string().trim().min(5).max(220),
  hero_subheading: z.string().trim().min(5).max(500),
  about_title: z.string().trim().min(3).max(220),
  about_content: z.string().trim().min(10).max(4000),
  contact_phone: z.string().trim().min(5).max(60),
  contact_email: z.string().trim().email().max(160),
  office_address: z.string().trim().min(4).max(400),
  whatsapp_number: z.string().trim().max(60).nullable().optional(),
  mission_text: z.string().trim().max(3000).nullable().optional(),
  vision_text: z.string().trim().max(3000).nullable().optional(),
  how_we_help_text: z.string().trim().max(3000).nullable().optional(),
  registration_info: z.string().trim().max(1500).nullable().optional(),
  free_legal_aid_eligibility: z.string().trim().max(3000).nullable().optional(),
  legal_notice_aid_note: z.string().trim().max(2000).nullable().optional(),
  map_embed_url: z.string().trim().max(1000).nullable().optional(),
  social_links: z
    .object({
      facebook: z.string().trim().max(500).optional().default(""),
      instagram: z.string().trim().max(500).optional().default(""),
      linkedin: z.string().trim().max(500).optional().default(""),
      twitter: z.string().trim().max(500).optional().default(""),
      youtube: z.string().trim().max(500).optional().default(""),
      telegram: z.string().trim().max(500).optional().default(""),
      x: z.string().trim().max(500).optional().default(""),
      whatsapp_business: z.string().trim().max(500).optional().default(""),
    })
    .default({
      facebook: "",
      instagram: "",
      linkedin: "",
      twitter: "",
      youtube: "",
      telegram: "",
      x: "",
      whatsapp_business: "",
    }),
  footer_text: z.string().trim().min(5).max(600),
  default_consultation_fee: z.coerce.number().int().min(0).max(500000),
  site_stats: z
    .object({
      show_live_activity: z.boolean().default(true),
      lawyers_online_count: z.string().trim().max(40).default("4,787"),
      lawyers_online_label: z.string().trim().max(80).default("Lawyers Online Now"),
      active_calls_count: z.string().trim().max(40).default("339"),
      active_calls_label: z.string().trim().max(80).default("Active Calls"),
      active_chats_count: z.string().trim().max(40).default("488"),
      active_chats_label: z.string().trim().max(80).default("Active Chats"),
      show_trust_stats: z.boolean().default(true),
      rating_value: z.string().trim().max(40).default("4.3"),
      rating_label: z.string().trim().max(80).default("Based on 500 Reviews"),
      experienced_lawyers_value: z.string().trim().max(40).default("18K+"),
      experienced_lawyers_label: z.string().trim().max(80).default("Experienced Lawyers"),
      satisfied_clients_value: z.string().trim().max(40).default("1M+"),
      satisfied_clients_label: z.string().trim().max(80).default("Satisfied Clients"),
      years_experience_value: z.string().trim().max(40).default("20+ Years"),
      years_experience_label: z.string().trim().max(80).default("Experience"),
    })
    .optional(),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
