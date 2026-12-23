-- VakilforYou Legal Services Platform
-- Migration 004: Extend schema for rich categories (practice + specialist),
-- category-level FAQs, optional service consultation pricing, and booking country.
-- Safe and idempotent; does not delete any existing records.

-- 1. Extend service_categories with category_type, issues, assistance, image, and SEO metadata
ALTER TABLE public.service_categories
  ADD COLUMN IF NOT EXISTS category_type TEXT NOT NULL DEFAULT 'practice'
    CHECK (category_type IN ('practice', 'specialist')),
  ADD COLUMN IF NOT EXISTS common_issues JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS how_we_help JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS seo_title TEXT,
  ADD COLUMN IF NOT EXISTS seo_description TEXT;

CREATE INDEX IF NOT EXISTS idx_service_categories_type_active_order
  ON public.service_categories(category_type, is_active, display_order);

-- 2. Allow services.consultation_fee to be NULL when pricing is not configured
ALTER TABLE public.services
  ALTER COLUMN consultation_fee DROP NOT NULL,
  ALTER COLUMN consultation_fee DROP DEFAULT;

-- 3. Extend faqs to support category-level FAQs in addition to service-level and general FAQs
ALTER TABLE public.faqs
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.service_categories(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_faqs_category_active
  ON public.faqs(category_id, is_active, display_order);

-- 4. Extend bookings with country field
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'India';

-- 5. Add category-images bucket (public read, admin write)
INSERT INTO storage.buckets (id, name, public)
VALUES ('category-images', 'category-images', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'Public read access for VakilforYou category images'
  ) THEN
    CREATE POLICY "Public read access for VakilforYou category images"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'category-images');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'Admins can upload VakilforYou category images'
  ) THEN
    CREATE POLICY "Admins can upload VakilforYou category images"
      ON storage.objects FOR INSERT
      WITH CHECK (bucket_id = 'category-images' AND public.is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'Admins can update VakilforYou category images'
  ) THEN
    CREATE POLICY "Admins can update VakilforYou category images"
      ON storage.objects FOR UPDATE
      USING (bucket_id = 'category-images' AND public.is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'Admins can delete VakilforYou category images'
  ) THEN
    CREATE POLICY "Admins can delete VakilforYou category images"
      ON storage.objects FOR DELETE
      USING (bucket_id = 'category-images' AND public.is_admin());
  END IF;
END $$;
