-- ============================================================================
-- VakilforYou Role-Based Signup & Login Migration (011)
-- Extends profiles roles safely (preserving existing customer & admin users)
-- Links category registration records to auth.users(id) via user_id
-- Adds missing role-specific columns without breaking existing tables/data.
-- ============================================================================

-- 1. Expand profiles.role CHECK constraint to support all 4 signup roles
--    while keeping existing 'customer', 'lawyer', and 'admin' intact.
DO $$
DECLARE
  con_name TEXT;
BEGIN
  SELECT c.conname INTO con_name
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  JOIN pg_namespace n ON n.oid = t.relnamespace
  WHERE n.nspname = 'public'
    AND t.relname = 'profiles'
    AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) ILIKE '%role%';

  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.profiles DROP CONSTRAINT %I;', con_name);
  END IF;
END $$;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('customer', 'client', 'admin', 'lawyer', 'advocate', 'junior_advocate', 'law_student'));

-- 2. Add user_id & role-specific columns cleanly to existing tables
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_enquiries_user_id ON public.enquiries(user_id);

ALTER TABLE public.advocate_registrations
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_advocate_reg_user_unique
  ON public.advocate_registrations(user_id)
  WHERE user_id IS NOT NULL;

ALTER TABLE public.junior_advocate_registrations
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS age INTEGER,
  ADD COLUMN IF NOT EXISTS gender TEXT,
  ADD COLUMN IF NOT EXISTS currently_practising_at TEXT,
  ADD COLUMN IF NOT EXISTS court_name TEXT,
  ADD COLUMN IF NOT EXISTS office_or_individual TEXT,
  ADD COLUMN IF NOT EXISTS native_place TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_junior_adv_reg_user_unique
  ON public.junior_advocate_registrations(user_id)
  WHERE user_id IS NOT NULL;

ALTER TABLE public.law_student_registrations
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS preferred_internship_type TEXT,
  ADD COLUMN IF NOT EXISTS additional_details TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_law_student_reg_user_unique
  ON public.law_student_registrations(user_id)
  WHERE user_id IS NOT NULL;

ALTER TABLE public.legal_resources
  ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS fee_inr INTEGER NOT NULL DEFAULT 0 CHECK (fee_inr >= 0);

-- 3. Authenticated user read-own-record RLS policies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='enquiries' AND policyname='Users read own enquiries') THEN
    CREATE POLICY "Users read own enquiries" ON public.enquiries FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='advocate_registrations' AND policyname='Users read own advocate reg') THEN
    CREATE POLICY "Users read own advocate reg" ON public.advocate_registrations FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='junior_advocate_registrations' AND policyname='Users read own junior reg') THEN
    CREATE POLICY "Users read own junior reg" ON public.junior_advocate_registrations FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='law_student_registrations' AND policyname='Users read own student reg') THEN
    CREATE POLICY "Users read own student reg" ON public.law_student_registrations FOR SELECT USING (auth.uid() = user_id);
  END IF;
END $$;
