-- ============================================================================
-- VakilforYou Upgrade Migration (009)
-- Additive & idempotent schema for Client Enquiries, Calendar Appointments,
-- Advocate/Junior/Law Student Registrations, Associates, Free Legal Aid,
-- Legal Notice, Legal Opinion, Work From Home, Important Links, and Private Storage.
-- Does NOT alter or delete existing production records.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Extend existing enquiries table with structured client enquiry columns
-- ----------------------------------------------------------------------------
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS enquiry_code TEXT,
  ADD COLUMN IF NOT EXISTS age INTEGER,
  ADD COLUMN IF NOT EXISTS district TEXT,
  ADD COLUMN IF NOT EXISTS taluk TEXT,
  ADD COLUMN IF NOT EXISTS police_station TEXT,
  ADD COLUMN IF NOT EXISTS nearby_court TEXT,
  ADD COLUMN IF NOT EXISTS nearby_landmark TEXT,
  ADD COLUMN IF NOT EXISTS opponent_district TEXT,
  ADD COLUMN IF NOT EXISTS opponent_taluk TEXT,
  ADD COLUMN IF NOT EXISTS document_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS photo_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS voice_path TEXT,
  ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'contact';

CREATE UNIQUE INDEX IF NOT EXISTS idx_enquiries_code_unique
  ON public.enquiries (enquiry_code)
  WHERE enquiry_code IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 2. Extend website_settings for About Us, Chennai office, and notices
-- ----------------------------------------------------------------------------
ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS mission_text TEXT,
  ADD COLUMN IF NOT EXISTS vision_text TEXT,
  ADD COLUMN IF NOT EXISTS how_we_help_text TEXT,
  ADD COLUMN IF NOT EXISTS registration_info TEXT,
  ADD COLUMN IF NOT EXISTS free_legal_aid_eligibility TEXT,
  ADD COLUMN IF NOT EXISTS legal_notice_aid_note TEXT,
  ADD COLUMN IF NOT EXISTS map_embed_url TEXT;

UPDATE public.website_settings
SET
  contact_phone = CASE
    WHEN contact_phone IS NULL OR contact_phone IN ('+91 90000 00000', '')
    THEN '8122570684'
    ELSE contact_phone
  END,
  whatsapp_number = CASE
    WHEN whatsapp_number IS NULL OR whatsapp_number IN ('+919000000000', '')
    THEN '8122570684'
    ELSE whatsapp_number
  END,
  office_address = CASE
    WHEN office_address IS NULL OR office_address IN ('Connaught Place, New Delhi, India', '')
    THEN '9C Nelson Square, Nelson Manickam Road, Aminjikarai, Chennai, Near Sangeetha Hotel'
    ELSE office_address
  END,
  hero_headline = CASE
    WHEN hero_headline IS NULL OR hero_headline = ''
    THEN 'ALL PROBLEMS, ONE SOLUTION – VAKIL FOR YOU'
    ELSE hero_headline
  END,
  hero_subheading = CASE
    WHEN hero_subheading IS NULL OR hero_subheading = ''
    THEN 'Your Unpaid Personal Assistant for All Your Difficult Times.'
    ELSE hero_subheading
  END,
  mission_text = COALESCE(
    mission_text,
    'To make trustworthy legal assistance accessible, transparent, and approachable for every citizen, advocate, and law student across India.'
  ),
  vision_text = COALESCE(
    vision_text,
    'To stand as every person''s reliable legal companion—simplifying complex procedures from police station guidance to High Court and Supreme Court representation.'
  ),
  how_we_help_text = COALESCE(
    how_we_help_text,
    'VakilforYou listens to your legal concern, connects you with suitable legal guidance, helps arrange free legal aid or sponsored legal notice assistance where eligible, and streamlines appointment scheduling.'
  ),
  free_legal_aid_eligibility = COALESCE(
    free_legal_aid_eligibility,
    'Free Legal Aid assistance is intended for eligible individuals facing financial hardship, senior citizens, women, persons with disabilities, and deserving cases under legal aid criteria, subject to verification.'
  ),
  legal_notice_aid_note = COALESCE(
    legal_notice_aid_note,
    'Sponsored free legal notice assistance may be available for eligible applicants subject to document verification and applicable terms.'
  );

-- ----------------------------------------------------------------------------
-- 3. Calendar Appointment Booking System
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointment_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_label TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.appointment_blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocked_date DATE NOT NULL,
  slot_id UUID REFERENCES public.appointment_slots(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_blocked_date_slot_unique
  ON public.appointment_blocked_dates (blocked_date, COALESCE(slot_id, '00000000-0000-0000-0000-000000000000'::uuid));

CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  appointment_date DATE NOT NULL,
  slot_id UUID NOT NULL REFERENCES public.appointment_slots(id) ON DELETE RESTRICT,
  slot_label TEXT NOT NULL,
  client_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  legal_problem TEXT NOT NULL,
  lawyer_id UUID REFERENCES public.lawyers(id) ON DELETE SET NULL,
  consultation_mode TEXT NOT NULL DEFAULT 'Office / Phone Consultation',
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prevent duplicate active bookings for the same date and slot
CREATE UNIQUE INDEX IF NOT EXISTS idx_appointments_unique_active_slot
  ON public.appointments (appointment_date, slot_id)
  WHERE status <> 'Cancelled';

CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments (appointment_date);

-- ----------------------------------------------------------------------------
-- 4. Our Associates Directory
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.associates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  designation TEXT NOT NULL,
  specialization TEXT NOT NULL,
  practice_location TEXT NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  profile_info TEXT,
  photo_url TEXT,
  bar_council_id TEXT,
  languages TEXT[] NOT NULL DEFAULT ARRAY['English', 'Tamil'],
  is_verified BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 5. Advocate Registrations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.advocate_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  gender TEXT NOT NULL,
  district TEXT NOT NULL,
  practice_location TEXT NOT NULL,
  enrolment_number TEXT NOT NULL,
  enrolment_year INTEGER NOT NULL,
  specialization TEXT NOT NULL,
  years_of_practice INTEGER NOT NULL DEFAULT 0,
  practising_court TEXT NOT NULL,
  free_legal_aid_interest BOOLEAN NOT NULL DEFAULT false,
  photo_path TEXT,
  document_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  admin_remarks TEXT,
  approved_associate_id UUID REFERENCES public.associates(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 6. Junior Advocate Section & Legal Resources
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.junior_advocate_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  district TEXT NOT NULL,
  college_university TEXT,
  qualification TEXT,
  current_practice_details TEXT,
  experience_details TEXT,
  enrolment_number TEXT,
  enrolment_year INTEGER,
  senior_advocate_name TEXT,
  court_location TEXT,
  resource_interests TEXT[] NOT NULL DEFAULT '{}'::text[],
  document_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.legal_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  file_path TEXT,
  external_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 7. Law Student Registrations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.law_student_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  college_name TEXT NOT NULL,
  course TEXT NOT NULL,
  current_year TEXT NOT NULL,
  percentage NUMERIC(5,2),
  native_district TEXT NOT NULL,
  internship_interests TEXT[] NOT NULL DEFAULT '{}'::text[],
  career_interest TEXT,
  resume_path TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Reviewed', 'Shortlisted', 'Archived')),
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 8. Free Legal Aid, Legal Notice, Legal Opinion, Work From Home
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.free_legal_aid_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  applicant_name TEXT NOT NULL,
  age INTEGER,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  district TEXT NOT NULL,
  annual_income TEXT,
  legal_problem TEXT NOT NULL,
  income_proof_path TEXT,
  supporting_doc_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Under Review', 'Approved', 'Declined', 'Closed')),
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.legal_notice_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  applicant_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  legal_problem TEXT NOT NULL,
  opposite_party_details TEXT NOT NULL,
  is_sponsored_aid_request BOOLEAN NOT NULL DEFAULT false,
  document_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Under Review', 'In Progress', 'Completed', 'Closed')),
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.legal_opinion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  applicant_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  property_details TEXT NOT NULL,
  document_number TEXT,
  survey_number TEXT,
  patta_number TEXT,
  ec_number TEXT,
  property_location TEXT NOT NULL,
  document_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Under Review', 'Completed', 'Closed')),
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.work_from_home_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  applicant_name TEXT NOT NULL,
  age INTEGER,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  district TEXT NOT NULL,
  role_type TEXT NOT NULL,
  languages_known TEXT,
  experience_details TEXT,
  resume_path TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Shortlisted', 'Rejected', 'Hired')),
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 9. Important Links
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.important_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_important_links_category ON public.important_links (category, display_order);

-- ----------------------------------------------------------------------------
-- 10. Updated_at triggers (reusing set_updated_at from 001)
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  tbls TEXT[] := ARRAY[
    'appointment_slots',
    'appointments',
    'associates',
    'advocate_registrations',
    'junior_advocate_registrations',
    'legal_resources',
    'law_student_registrations',
    'free_legal_aid_requests',
    'legal_notice_requests',
    'legal_opinion_requests',
    'work_from_home_applications',
    'important_links'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 11. Row Level Security & Policies
-- ----------------------------------------------------------------------------
ALTER TABLE public.appointment_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.associates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advocate_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.junior_advocate_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.law_student_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.free_legal_aid_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_notice_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_opinion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_from_home_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.important_links ENABLE ROW LEVEL SECURITY;

-- Public READ policies ONLY for non-confidential published catalogs
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'appointment_slots' AND policyname = 'Public read active slots') THEN
    CREATE POLICY "Public read active slots" ON public.appointment_slots FOR SELECT USING (is_active = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'appointment_blocked_dates' AND policyname = 'Public read blocked dates') THEN
    CREATE POLICY "Public read blocked dates" ON public.appointment_blocked_dates FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'associates' AND policyname = 'Public read verified associates') THEN
    CREATE POLICY "Public read verified associates" ON public.associates FOR SELECT USING (is_active = true AND is_verified = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'legal_resources' AND policyname = 'Public read published resources') THEN
    CREATE POLICY "Public read published resources" ON public.legal_resources FOR SELECT USING (is_published = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'important_links' AND policyname = 'Public read active important links') THEN
    CREATE POLICY "Public read active important links" ON public.important_links FOR SELECT USING (is_active = true);
  END IF;
END $$;

-- Admin ALL policies on every new table
DO $$
DECLARE
  tbl TEXT;
  tbls TEXT[] := ARRAY[
    'appointment_slots',
    'appointment_blocked_dates',
    'appointments',
    'associates',
    'advocate_registrations',
    'junior_advocate_registrations',
    'legal_resources',
    'law_student_registrations',
    'free_legal_aid_requests',
    'legal_notice_requests',
    'legal_opinion_requests',
    'work_from_home_applications',
    'important_links'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = tbl AND policyname = 'Admins full access'
    ) THEN
      EXECUTE format(
        'CREATE POLICY "Admins full access" ON public.%I FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());',
        tbl
      );
    END IF;
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 12. Grants (required in Supabase PostgreSQL alongside RLS)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON public.appointment_slots, public.appointment_blocked_dates, public.associates, public.legal_resources, public.important_links TO anon, authenticated;
GRANT ALL ON public.appointment_slots, public.appointment_blocked_dates, public.appointments, public.associates, public.advocate_registrations, public.junior_advocate_registrations, public.legal_resources, public.law_student_registrations, public.free_legal_aid_requests, public.legal_notice_requests, public.legal_opinion_requests, public.work_from_home_applications, public.important_links TO service_role;
GRANT ALL ON public.appointment_slots, public.appointment_blocked_dates, public.appointments, public.associates, public.advocate_registrations, public.junior_advocate_registrations, public.legal_resources, public.law_student_registrations, public.free_legal_aid_requests, public.legal_notice_requests, public.legal_opinion_requests, public.work_from_home_applications, public.important_links TO authenticated;

-- ----------------------------------------------------------------------------
-- 13. Storage Buckets (Private for confidential submissions, Public for associate photos)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('client-uploads', 'client-uploads', false, 15728640, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'audio/webm', 'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav']),
  ('registration-docs', 'registration-docs', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('legal-resources', 'legal-resources', false, 20971520, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('associate-images', 'associate-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read associate-images') THEN
    CREATE POLICY "Public read associate-images" ON storage.objects FOR SELECT USING (bucket_id = 'associate-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admin read all private buckets') THEN
    CREATE POLICY "Admin read all private buckets" ON storage.objects FOR SELECT USING (public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admin manage associate-images') THEN
    CREATE POLICY "Admin manage associate-images" ON storage.objects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;
END $$;
