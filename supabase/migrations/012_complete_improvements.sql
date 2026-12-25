-- ============================================================================
-- VakilforYou Complete Improvements Migration (012)
-- Adds:
-- 1. Payment Indication support ('Payment Pending Verification', 'Rejected') on bookings & payments
-- 2. Founder Profile Management table (founder_profiles) + founder-images bucket
-- 3. Disclaimer Management table (disclaimers)
-- 4. Consultation time slots covering 10:00 AM to 11:00 PM (Asia/Kolkata)
-- 5. Relaxed private storage MIME restrictions for mobile/desktop audio & evidence uploads
-- ============================================================================

-- 1. Expand bookings.payment_status & payments.status for Payment Indication workflow
DO $$
DECLARE
  con_name TEXT;
BEGIN
  SELECT c.conname INTO con_name
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  JOIN pg_namespace n ON n.oid = t.relnamespace
  WHERE n.nspname = 'public' AND t.relname = 'bookings' AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) ILIKE '%payment_status%';
  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.bookings DROP CONSTRAINT %I;', con_name);
  END IF;

  SELECT c.conname INTO con_name
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  JOIN pg_namespace n ON n.oid = t.relnamespace
  WHERE n.nspname = 'public' AND t.relname = 'payments' AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) ILIKE '%status%';
  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.payments DROP CONSTRAINT %I;', con_name);
  END IF;
END $$;

ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_payment_status_check
  CHECK (payment_status IN ('Pending', 'Payment Pending Verification', 'Successful', 'Failed', 'Rejected', 'Refunded'));

ALTER TABLE public.payments
  ADD CONSTRAINT payments_status_check
  CHECK (status IN ('Pending', 'Payment Pending Verification', 'Successful', 'Failed', 'Rejected', 'Refunded'));

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS evidence_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS voice_path TEXT,
  ADD COLUMN IF NOT EXISTS payment_indication_submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS payment_indication_note TEXT,
  ADD COLUMN IF NOT EXISTS payment_verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS payment_verified_at TIMESTAMPTZ;

-- 2. Founder Profile Management
CREATE TABLE IF NOT EXISTS public.founder_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  designation TEXT NOT NULL,
  short_biography TEXT NOT NULL,
  professional_background TEXT,
  experience_details TEXT,
  additional_info TEXT,
  photo_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Disclaimer Management
CREATE TABLE IF NOT EXISTS public.disclaimers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  agree_button_text TEXT NOT NULL DEFAULT 'Agree & Continue',
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Triggers
DROP TRIGGER IF EXISTS trg_founder_profiles_updated_at ON public.founder_profiles;
CREATE TRIGGER trg_founder_profiles_updated_at
  BEFORE UPDATE ON public.founder_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_disclaimers_updated_at ON public.disclaimers;
CREATE TRIGGER trg_disclaimers_updated_at
  BEFORE UPDATE ON public.disclaimers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS & Grants
ALTER TABLE public.founder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disclaimers ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='founder_profiles' AND policyname='Public read published founder') THEN
    CREATE POLICY "Public read published founder" ON public.founder_profiles FOR SELECT USING (is_published = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='founder_profiles' AND policyname='Admins full access founder') THEN
    CREATE POLICY "Admins full access founder" ON public.founder_profiles FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='disclaimers' AND policyname='Public read published disclaimer') THEN
    CREATE POLICY "Public read published disclaimer" ON public.disclaimers FOR SELECT USING (is_published = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='disclaimers' AND policyname='Admins full access disclaimers') THEN
    CREATE POLICY "Admins full access disclaimers" ON public.disclaimers FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;
END $$;

GRANT SELECT ON public.founder_profiles, public.disclaimers TO anon, authenticated;
GRANT ALL ON public.founder_profiles, public.disclaimers TO service_role, authenticated;

-- 4. Storage buckets: founder-images (public) + ensure private buckets allow all standard audio/doc MIME types
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('founder-images', 'founder-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

UPDATE storage.buckets
SET allowed_mime_types = NULL, file_size_limit = 20971520
WHERE id IN ('client-uploads', 'registration-docs');

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read founder-images') THEN
    CREATE POLICY "Public read founder-images" ON storage.objects FOR SELECT USING (bucket_id = 'founder-images');
  END IF;
END $$;

-- 5. Consultation Time Slots: 10:00 AM to 11:00 PM (Asia/Kolkata)
INSERT INTO public.appointment_slots (slot_label, start_time, end_time, display_order, is_active)
SELECT v.slot_label, v.start_time, v.end_time, v.display_order, true
FROM (
  VALUES
    ('06:00 PM – 07:00 PM', '18:00', '19:00', 10),
    ('07:00 PM – 08:00 PM', '19:00', '20:00', 11),
    ('08:00 PM – 09:00 PM', '20:00', '21:00', 12),
    ('09:00 PM – 10:00 PM', '21:00', '22:00', 13),
    ('10:00 PM – 11:00 PM', '22:00', '23:00', 14)
) AS v(slot_label, start_time, end_time, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.appointment_slots s WHERE s.start_time = v.start_time
);
