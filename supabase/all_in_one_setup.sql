-- VakilforYou Legal Services Platform
-- Migration 001: Core Schema, Constraints, Indexes, and Triggers

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Generic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'lawyer')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatically provision profile row when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', NULL),
    'customer'
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. SERVICE CATEGORIES
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon_name TEXT DEFAULT 'Scale',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_service_categories_active_order
  ON public.service_categories(is_active, display_order);

DROP TRIGGER IF EXISTS trg_service_categories_updated_at ON public.service_categories;
CREATE TRIGGER trg_service_categories_updated_at
  BEFORE UPDATE ON public.service_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. SERVICES
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  common_issues JSONB NOT NULL DEFAULT '[]'::jsonb,
  how_we_help JSONB NOT NULL DEFAULT '[]'::jsonb,
  consultation_fee INTEGER NOT NULL DEFAULT 999 CHECK (consultation_fee >= 0),
  original_fee INTEGER CHECK (original_fee IS NULL OR original_fee >= 0),
  duration_minutes INTEGER NOT NULL DEFAULT 30 CHECK (duration_minutes > 0),
  image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_services_slug ON public.services(slug);
CREATE INDEX IF NOT EXISTS idx_services_category_active ON public.services(category_id, is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_services_featured ON public.services(is_featured, is_active);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. LAWYERS
CREATE TABLE IF NOT EXISTS public.lawyers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  qualification TEXT NOT NULL,
  bar_council_id TEXT,
  specialization TEXT NOT NULL,
  service_category_ids UUID[] NOT NULL DEFAULT '{}',
  experience_years INTEGER NOT NULL DEFAULT 1 CHECK (experience_years >= 0),
  languages TEXT[] NOT NULL DEFAULT ARRAY['English', 'Hindi'],
  bio TEXT,
  consultation_fee INTEGER NOT NULL DEFAULT 999 CHECK (consultation_fee >= 0),
  availability_status TEXT NOT NULL DEFAULT 'Available'
    CHECK (availability_status IN ('Available', 'Busy', 'Unavailable')),
  availability_schedule JSONB NOT NULL DEFAULT '{}'::jsonb,
  profile_image_url TEXT,
  city TEXT,
  state TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_lawyers_active ON public.lawyers(is_active, is_featured);
CREATE INDEX IF NOT EXISTS idx_lawyers_slug ON public.lawyers(slug);
CREATE INDEX IF NOT EXISTS idx_lawyers_category_ids ON public.lawyers USING GIN(service_category_ids);

DROP TRIGGER IF EXISTS trg_lawyers_updated_at ON public.lawyers;
CREATE TRIGGER trg_lawyers_updated_at
  BEFORE UPDATE ON public.lawyers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  service_category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  lawyer_id UUID REFERENCES public.lawyers(id) ON DELETE SET NULL,
  legal_problem_title TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  preferred_language TEXT NOT NULL,
  problem_description TEXT NOT NULL,
  preferred_date DATE,
  preferred_slot TEXT,
  consultation_mode TEXT NOT NULL DEFAULT 'Phone / Video Call',
  consultation_fee INTEGER NOT NULL CHECK (consultation_fee >= 0),
  payment_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (payment_status IN ('Pending', 'Successful', 'Failed', 'Refunded')),
  booking_status TEXT NOT NULL DEFAULT 'Pending Payment'
    CHECK (booking_status IN ('Pending Payment', 'Confirmed', 'Assigned', 'In Progress', 'Completed', 'Cancelled')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_bookings_code ON public.bookings(booking_code);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(payment_status, booking_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_service_id ON public.bookings(service_id);
CREATE INDEX IF NOT EXISTS idx_bookings_lawyer_id ON public.bookings(lawyer_id);

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  amount_paise INTEGER NOT NULL CHECK (amount_paise >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_method TEXT,
  status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Successful', 'Failed', 'Refunded')),
  gateway_response JSONB,
  verified_at TIMESTAMPTZ,
  transaction_timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status, transaction_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(razorpay_order_id);

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. ENQUIRIES
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  legal_problem TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Contacted', 'In Progress', 'Resolved', 'Closed')),
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON public.enquiries(status, created_at DESC);

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. TESTIMONIALS
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  client_role_or_city TEXT,
  service_name TEXT,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  content TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_testimonials_published_order
  ON public.testimonials(is_published, display_order);

DROP TRIGGER IF EXISTS trg_testimonials_updated_at ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. FAQS
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_faqs_service_active ON public.faqs(service_id, is_active, display_order);

DROP TRIGGER IF EXISTS trg_faqs_updated_at ON public.faqs;
CREATE TRIGGER trg_faqs_updated_at
  BEFORE UPDATE ON public.faqs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. WEBSITE SETTINGS
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_key TEXT NOT NULL UNIQUE DEFAULT 'main',
  brand_name TEXT NOT NULL DEFAULT 'VakilforYou',
  tagline TEXT NOT NULL DEFAULT 'All Problem One Solution',
  logo_url TEXT NOT NULL DEFAULT '/images/vakilforyou-logo.jpg',
  hero_headline TEXT NOT NULL DEFAULT 'Expert Legal Solutions. Just One Step Away.',
  hero_subheading TEXT NOT NULL DEFAULT 'Connect with experienced legal professionals and get the right guidance for your legal matters.',
  about_title TEXT NOT NULL DEFAULT 'Trusted Legal Guidance, Built for Modern India',
  about_content TEXT NOT NULL DEFAULT 'VakilforYou connects individuals, families, and businesses with experienced legal professionals across practice areas through transparent consultation pricing, streamlined booking, and dedicated support.',
  contact_phone TEXT NOT NULL DEFAULT '+91 00000 00000',
  contact_email TEXT NOT NULL DEFAULT 'support@vakilforyou.com',
  office_address TEXT NOT NULL DEFAULT 'New Delhi, India',
  whatsapp_number TEXT,
  social_links JSONB NOT NULL DEFAULT '{"facebook":"","instagram":"","linkedin":"","twitter":"","youtube":""}'::jsonb,
  footer_text TEXT NOT NULL DEFAULT 'VakilforYou — All Problem One Solution. Connecting clients with experienced legal professionals across India.',
  default_consultation_fee INTEGER NOT NULL DEFAULT 999 CHECK (default_consultation_fee >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_website_settings_updated_at ON public.website_settings;
CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- VakilforYou Legal Services Platform
-- Migration 002: Row Level Security (RLS) & Storage Policies

-- Helper function: checks if authenticated user has admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Prevent non-admin users from escalating their own profile role
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF NOT public.is_admin() AND auth.role() <> 'service_role' THEN
      RAISE EXCEPTION 'Only administrators can change user roles.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES POLICIES
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage profiles" ON public.profiles;
CREATE POLICY "Admins can manage profiles"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 2. SERVICE CATEGORIES POLICIES
DROP POLICY IF EXISTS "Public can view active service categories" ON public.service_categories;
CREATE POLICY "Public can view active service categories"
  ON public.service_categories FOR SELECT
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage service categories" ON public.service_categories;
CREATE POLICY "Admins can manage service categories"
  ON public.service_categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. SERVICES POLICIES
DROP POLICY IF EXISTS "Public can view active services" ON public.services;
CREATE POLICY "Public can view active services"
  ON public.services FOR SELECT
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage services" ON public.services;
CREATE POLICY "Admins can manage services"
  ON public.services FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. LAWYERS POLICIES
DROP POLICY IF EXISTS "Public can view active lawyers" ON public.lawyers;
CREATE POLICY "Public can view active lawyers"
  ON public.lawyers FOR SELECT
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage lawyers" ON public.lawyers;
CREATE POLICY "Admins can manage lawyers"
  ON public.lawyers FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. BOOKINGS POLICIES (Strictly private customer information)
DROP POLICY IF EXISTS "Authenticated users can view own bookings" ON public.bookings;
CREATE POLICY "Authenticated users can view own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage all bookings" ON public.bookings;
CREATE POLICY "Admins can manage all bookings"
  ON public.bookings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Note: Public booking creation goes through server API routes using service_role
-- after strict validation and Razorpay order creation.

-- 6. PAYMENTS POLICIES (Strictly private / server-only writes)
DROP POLICY IF EXISTS "Users can view payments for own bookings" ON public.payments;
CREATE POLICY "Users can view payments for own bookings"
  ON public.payments FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = payments.booking_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins can manage payments" ON public.payments;
CREATE POLICY "Admins can manage payments"
  ON public.payments FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 7. ENQUIRIES POLICIES
DROP POLICY IF EXISTS "Anyone can submit enquiries" ON public.enquiries;
CREATE POLICY "Anyone can submit enquiries"
  ON public.enquiries FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can view and manage enquiries" ON public.enquiries;
CREATE POLICY "Admins can view and manage enquiries"
  ON public.enquiries FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
CREATE POLICY "Admins can update enquiries"
  ON public.enquiries FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete enquiries" ON public.enquiries;
CREATE POLICY "Admins can delete enquiries"
  ON public.enquiries FOR DELETE
  USING (public.is_admin());

-- 8. TESTIMONIALS POLICIES
DROP POLICY IF EXISTS "Public can view published testimonials" ON public.testimonials;
CREATE POLICY "Public can view published testimonials"
  ON public.testimonials FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage testimonials" ON public.testimonials;
CREATE POLICY "Admins can manage testimonials"
  ON public.testimonials FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 9. FAQS POLICIES
DROP POLICY IF EXISTS "Public can view active faqs" ON public.faqs;
CREATE POLICY "Public can view active faqs"
  ON public.faqs FOR SELECT
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage faqs" ON public.faqs;
CREATE POLICY "Admins can manage faqs"
  ON public.faqs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 10. WEBSITE SETTINGS POLICIES
DROP POLICY IF EXISTS "Public can read website settings" ON public.website_settings;
CREATE POLICY "Public can read website settings"
  ON public.website_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage website settings" ON public.website_settings;
CREATE POLICY "Admins can manage website settings"
  ON public.website_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- STORAGE BUCKETS (Public read for images, admin-only writes)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('service-images', 'service-images', true),
  ('lawyer-images', 'lawyer-images', true),
  ('site-assets', 'site-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read access for VakilforYou media" ON storage.objects;
CREATE POLICY "Public read access for VakilforYou media"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('service-images', 'lawyer-images', 'site-assets'));

DROP POLICY IF EXISTS "Admins can upload VakilforYou media" ON storage.objects;
CREATE POLICY "Admins can upload VakilforYou media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('service-images', 'lawyer-images', 'site-assets')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can update VakilforYou media" ON storage.objects;
CREATE POLICY "Admins can update VakilforYou media"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('service-images', 'lawyer-images', 'site-assets')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete VakilforYou media" ON storage.objects;
CREATE POLICY "Admins can delete VakilforYou media"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('service-images', 'lawyer-images', 'site-assets')
    AND public.is_admin()
  );


-- VakilforYou Legal Services Platform
-- Migration 003: Initial Website Settings, Categories, Legal Services, and General FAQs
-- Note: Testimonials are intentionally left empty so no unverified or fabricated reviews are published.

-- 1. Website Settings
INSERT INTO public.website_settings (
  site_key,
  brand_name,
  tagline,
  logo_url,
  hero_headline,
  hero_subheading,
  about_title,
  about_content,
  contact_phone,
  contact_email,
  office_address,
  whatsapp_number,
  social_links,
  footer_text,
  default_consultation_fee
)
VALUES (
  'main',
  'VakilforYou',
  'All Problem One Solution',
  '/images/vakilforyou-logo.jpg',
  'Expert Legal Solutions. Just One Step Away.',
  'Connect with experienced legal professionals and get the right guidance for your legal matters.',
  'Trusted Legal Guidance, Built for Modern India',
  'VakilforYou is dedicated to making reliable legal consultation accessible, transparent, and structured. From personal and family matters to corporate compliance, property disputes, and cyber crime guidance, we connect you with experienced advocates with clear consultation pricing.',
  '+91 90000 00000',
  'support@vakilforyou.com',
  'Connaught Place, New Delhi, India',
  '+919000000000',
  '{"facebook":"","instagram":"","linkedin":"","twitter":"","youtube":""}'::jsonb,
  'VakilforYou — All Problem One Solution. Connecting clients with experienced legal professionals across India.',
  999
)
ON CONFLICT (site_key) DO NOTHING;

-- 2. Initial 12 Service Categories
INSERT INTO public.service_categories (name, slug, description, icon_name, display_order, is_active)
VALUES
  ('Criminal Law', 'criminal-law', 'Bail applications, FIR quashing, criminal trial defense, and police station representation.', 'ShieldAlert', 1, true),
  ('Civil Law', 'civil-law', 'Civil suits, injunctions, recovery matters, contract disputes, and legal remedies.', 'Scale', 2, true),
  ('Family Law', 'family-law', 'Child custody, maintenance, domestic disputes, adoption, and succession advisory.', 'Users', 3, true),
  ('Divorce Cases', 'divorce-cases', 'Mutual consent divorce, contested divorce proceedings, alimony, and settlement agreements.', 'HeartHandshake', 4, true),
  ('Property Disputes', 'property-disputes', 'Title verification, partition suits, landlord-tenant issues, RERA, and encroachment matters.', 'Building2', 5, true),
  ('Corporate Law', 'corporate-law', 'Business structuring, shareholder agreements, commercial contracts, and board compliance.', 'Briefcase', 6, true),
  ('Cyber Crime', 'cyber-crime', 'Online financial fraud, identity theft, cyber defamation, and IT Act legal recourse.', 'Laptop', 7, true),
  ('Consumer Complaints', 'consumer-complaints', 'Consumer court filings for defective goods, service deficiency, and builder or insurance disputes.', 'ShoppingBag', 8, true),
  ('Labour Law', 'labour-law', 'Wrongful termination, unpaid salary recovery, employment contracts, and workplace compliance.', 'HardHat', 9, true),
  ('Cheque Bounce', 'cheque-bounce', 'Section 138 NI Act demand notices, complaint filing, and defense representation.', 'FileCheck2', 10, true),
  ('Documentation', 'documentation', 'Drafting and vetting of agreements, wills, affidavits, gift deeds, and power of attorney.', 'FileText', 11, true),
  ('Legal Notices', 'legal-notices', 'Professionally drafted advocate legal notices and formal replies for timely dispute resolution.', 'MailWarning', 12, true)
ON CONFLICT (slug) DO NOTHING;

-- 3. Initial 12 Services mapped to Categories
INSERT INTO public.services (
  category_id, title, slug, short_description, description,
  common_issues, how_we_help, consultation_fee, original_fee,
  duration_minutes, is_featured, is_active, display_order,
  seo_title, seo_description
)
SELECT
  c.id,
  v.title,
  v.slug,
  v.short_description,
  v.description,
  v.common_issues,
  v.how_we_help,
  v.consultation_fee,
  v.original_fee,
  30,
  true,
  true,
  v.display_order,
  v.title || ' Consultation | VakilforYou',
  v.short_description
FROM (
  VALUES
    (
      'criminal-law',
      'Criminal Law',
      'criminal-law',
      'Strategic legal advice and representation for bail, FIR matters, and criminal defense across courts.',
      'Navigating criminal proceedings requires urgent, informed, and confidential legal guidance. VakilforYou connects you with experienced criminal law advocates who evaluate case facts, explain applicable legal provisions, and outline clear next steps for bail, quashing, or defense.',
      '["Anticipatory & Regular Bail Applications","FIR Registration & Quashing Guidance","Police Notice & Investigation Support","Criminal Trial & Appeal Strategy","Economic Offences & Fraud Defense"]'::jsonb,
      '["Confidential case evaluation with an experienced criminal advocate","Review of FIR, summons, or chargesheet documents","Clear roadmap on bail, court jurisdiction, and protective remedies","Guidance on evidence preservation and procedural timelines"]'::jsonb,
      1499,
      1999,
      1
    ),
    (
      'civil-law',
      'Civil Law',
      'civil-law',
      'Comprehensive legal solutions for civil suits, injunctions, monetary recovery, and contractual disputes.',
      'Civil disputes affect personal peace and financial stability. Whether you are seeking specific performance, a court injunction, or defending a civil suit, our legal professionals help you assess remedies and build a structured litigation or settlement plan.',
      '["Money Recovery & Summary Suits","Permanent & Temporary Injunctions","Breach of Contract Claims","Defamation & Tort Remedies","Execution & Civil Appeals"]'::jsonb,
      '["Assessment of legal standing, limitation periods, and jurisdiction","Review of contracts, correspondence, and documentary proof","Advice on pre-litigation legal notices and mediation options","Structured guidance for District and High Court proceedings"]'::jsonb,
      999,
      1499,
      2
    ),
    (
      'family-law',
      'Family Law',
      'family-law',
      'Sensitive, practical legal counsel for custody, maintenance, inheritance, and domestic matters.',
      'Family disputes require both legal precision and empathetic handling. Consult experienced family law advocates to understand your rights and obligations regarding custody, guardianship, maintenance, and family settlements.',
      '["Child Custody & Visitation Rights","Maintenance & Alimony Claims","Domestic Violence Act Remedies","Succession, Wills & Probate","Restitution of Conjugal Rights"]'::jsonb,
      '["Private one-on-one consultation in your preferred language","Practical evaluation of mediation vs. family court remedies","Guidance on safeguarding parental and financial rights","Clear documentation checklist for filing or responding"]'::jsonb,
      999,
      1499,
      3
    ),
    (
      'divorce-cases',
      'Divorce Cases',
      'divorce-cases',
      'Dedicated legal guidance for mutual consent divorce, contested petitions, and structured settlements.',
      'Whether opting for an amicable mutual consent divorce or navigating a contested separation, clear legal advice prevents costly delays. Speak with an advocate to understand timelines, jurisdiction, alimony, and custody terms.',
      '["Mutual Consent Divorce Filing","Contested Divorce Petitions","Alimony & Streedhan Settlement","NRI Divorce & Cross-Border Validity","Cooling-off Period Waiver Guidance"]'::jsonb,
      '["Step-by-step explanation of mutual vs. contested divorce procedures","Review of settlement terms for assets, maintenance, and custody","Preparation checklist for petitions and supporting affidavits","Confidential guidance focused on protecting your interests"]'::jsonb,
      1199,
      1599,
      4
    ),
    (
      'property-disputes',
      'Property Disputes',
      'property-disputes',
      'Expert guidance on title disputes, partition suits, RERA complaints, and landlord-tenant matters.',
      'Real estate and ancestral property disputes often involve complex title chains and overlapping statutory rules. Get clarity on ownership rights, possession remedies, builder delays, and tenancy enforcement from property law specialists.',
      '["Ancestral Property & Partition Suits","Title Verification & Sale Deed Disputes","Illegal Possession & Eviction","RERA Builder Delay & Refund Claims","Landlord-Tenant Lease Conflicts"]'::jsonb,
      '["Preliminary legal review of title deeds, mutation, and agreements","Identification of civil, revenue, or RERA remedies","Guidance on stay orders and status-quo injunctions","Clear advice on documentation before buying or contesting property"]'::jsonb,
      1299,
      1799,
      5
    ),
    (
      'corporate-law',
      'Corporate Law',
      'corporate-law',
      'Legal advisory for startups, MSMEs, commercial agreements, compliance, and corporate disputes.',
      'Businesses need proactive legal counsel to manage risk and scale confidently. Connect with corporate law advocates for guidance on commercial contracts, founder disputes, regulatory compliance, and vendor recovery.',
      '["Shareholder & Co-Founder Agreements","Commercial Contract Review & Risk","NCLT & Corporate Governance Matters","Vendor Payment & MSME Recovery","Startup Structuring & Advisory"]'::jsonb,
      '["Actionable business-first legal analysis of contracts and disputes","Risk identification across commercial, IP, and employment terms","Guidance on arbitration, mediation, and commercial courts","Ongoing legal roadmap tailored to your business stage"]'::jsonb,
      1499,
      1999,
      6
    ),
    (
      'cyber-crime',
      'Cyber Crime',
      'cyber-crime',
      'Timely legal support for online fraud, account compromise, cyber harassment, and digital evidence.',
      'Digital offences move quickly and demand immediate legal action. Our cyber law consultations help victims and businesses take structured action under the Information Technology Act and criminal law—from cyber cell complaints to bank lien matters.',
      '["UPI, Banking & Investment Fraud","Frozen Bank Account & Cyber Lien Removal","Online Harassment, Blackmail & Stalking","Identity Theft & Social Media Impersonation","Corporate Data Breach & IT Act Compliance"]'::jsonb,
      '["Urgent guidance on Cyber Crime Portal & police complaint drafting","Legal roadmap for bank account unfreezing and court NOCs","Advice on preserving admissible electronic evidence (Section 63 BSA)","Representation strategy before Cyber Cells and Magistrates"]'::jsonb,
      1299,
      1799,
      7
    ),
    (
      'consumer-complaints',
      'Consumer Complaints',
      'consumer-complaints',
      'Assert your rights against defective products, unfair trade practices, and service deficiencies.',
      'Under the Consumer Protection Act, consumers have strong remedies against unfair practices by companies, insurers, airlines, hospitals, and builders. Consult an advocate to evaluate compensation claims and District/State Commission filings.',
      '["Defective Goods & Warranty Refusals","Insurance Claim Rejections","E-Commerce & Travel Refund Disputes","Real Estate Deficiency of Service","Medical & Service Negligence Claims"]'::jsonb,
      '["Evaluation of consumer commission pecuniary and territorial jurisdiction","Drafting strategy for formal grievance and consumer notice","Guidance on compensation, interest, and litigation cost claims","End-to-end overview of E-Jagriti / Consumer Commission filing"]'::jsonb,
      799,
      1199,
      8
    ),
    (
      'labour-law',
      'Labour Law',
      'labour-law',
      'Advisory for wrongful termination, unpaid dues, gratuity, POSH compliance, and employment terms.',
      'Employment disputes impact livelihoods and organizational compliance alike. Consult labour and employment law practitioners for guidance on severance, non-compete enforceability, unpaid wages, and workplace enquiries.',
      '["Wrongful Termination & Layoff Disputes","Unpaid Salary, Bonus & Full-and-Final Dues","Gratuity & PF Recovery Claims","Employment Agreement & Bond Review","Workplace Harassment & POSH Advisory"]'::jsonb,
      '["Review of offer letters, termination notices, and HR policies","Assessment of remedies before Labour Commissioner or Civil Court","Guidance on drafting formal demand notices for dues","Clear advice on confidentiality and non-compete clauses"]'::jsonb,
      999,
      1399,
      9
    ),
    (
      'cheque-bounce',
      'Cheque Bounce',
      'cheque-bounce',
      'Time-sensitive Section 138 NI Act consultation for dishonoured cheques, notices, and defense.',
      'Section 138 of the Negotiable Instruments Act imposes strict statutory deadlines—30 days for issuing a demand notice and 15 days for payment before filing a complaint. Speak with an advocate promptly to protect your recovery or defense.',
      '["Section 138 Statutory Demand Notices","Dishonoured Business or Loan Cheques","Criminal Complaint Filing Before Magistrate","Defense Against False Cheque Bounce Cases","Out-of-Court Compounding & Settlement"]'::jsonb,
      '["Verification of statutory limitation dates from cheque return memo","Guidance on mandatory contents of a Section 138 legal notice","Strategy for fast-track recovery or strong legal defense","Clarity on court jurisdiction and supporting invoice/loan proof"]'::jsonb,
      899,
      1299,
      10
    ),
    (
      'documentation',
      'Documentation',
      'documentation',
      'Precision drafting and legal vetting of agreements, wills, gift deeds, affidavits, and POAs.',
      'Well-drafted legal documents prevent future disputes and protect enforceability. Consult a legal drafting specialist to review existing agreements or prepare customized deeds, contracts, and declarations.',
      '["Rent, Leave & License, and Sale Agreements","Wills, Gift Deeds & Relinquishment Deeds","Partnership, NDA & Service Contracts","Power of Attorney & Legal Affidavits","Memorandum of Understanding (MoU)"]'::jsonb,
      '["Clause-by-clause review to spot hidden liabilities or ambiguities","Guidance on stamp duty, notarization, and registration rules","Custom drafting scope tailored to your transaction","Protection of exit clauses, indemnity, and dispute terms"]'::jsonb,
      799,
      1199,
      11
    ),
    (
      'legal-notices',
      'Legal Notices',
      'legal-notices',
      'Effective legal notices and formal replies drafted by advocates to resolve disputes early.',
      'A well-structured advocate notice often resolves disputes without prolonged court litigation while establishing a formal legal record. Consult a lawyer to prepare an assertive notice or respond strategically to a notice you have received.',
      '["Payment Default & Recovery Notices","Breach of Contract & Lease Notices","Defamation & Cease-and-Desist Notices","Employer-Employee Dispute Notices","Strategic Reply to Received Legal Notices"]'::jsonb,
      '["Review of facts and supporting evidence before drafting","Clear framing of legal grounds, demands, and notice period","Advice on mode of service and record preservation","Guidance on next steps if the recipient fails to comply"]'::jsonb,
      699,
      999,
      12
    )
) AS v(
  cat_slug, title, slug, short_description, description,
  common_issues, how_we_help, consultation_fee, original_fee, display_order
)
JOIN public.service_categories c ON c.slug = v.cat_slug
ON CONFLICT (slug) DO NOTHING;

-- 4. General Homepage FAQs (service_id IS NULL)
INSERT INTO public.faqs (service_id, question, answer, display_order, is_active)
SELECT NULL, v.question, v.answer, v.display_order, true
FROM (
  VALUES
    (
      'How does booking a consultation on VakilforYou work?',
      'Choose your legal service or category, share brief details about your matter, select an available lawyer if preferred, and complete the consultation fee securely via Razorpay. Once verified, you receive a unique booking ID and confirmation.',
      1
    ),
    (
      'Is my personal information and legal problem kept confidential?',
      'Yes. All consultation details and personal contact information are treated with strict confidentiality and are never exposed publicly. Access is restricted to authorized personnel and the assigned legal professional.',
      2
    ),
    (
      'What does the consultation fee cover?',
      'The consultation fee covers a dedicated one-on-one session with an experienced legal professional to review your situation, explain relevant laws, and advise on practical next steps. Formal drafting or court representation, if needed, is discussed separately with full transparency.',
      3
    ),
    (
      'Do I need to create an account before booking a lawyer?',
      'No. You can book a consultation directly without mandatory account registration. Optionally, you may sign in to view your past booking history.',
      4
    ),
    (
      'What payment methods are accepted on VakilforYou?',
      'Payments are processed securely through Razorpay, supporting UPI, Debit & Credit Cards, Net Banking, and supported wallets. A booking is confirmed only after server-side payment verification.',
      5
    )
) AS v(question, answer, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.faqs WHERE service_id IS NULL AND question = v.question
);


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


-- VakilforYou Legal Services Platform
-- Migration 005: Idempotent Seed for 18 Main Legal Categories + 7 Specialist Categories
-- Preserves existing records; enriches category descriptions, common issues, assistance info, and SEO metadata.

INSERT INTO public.service_categories (
  name, slug, description, icon_name, category_type,
  common_issues, how_we_help, seo_title, seo_description,
  display_order, is_active
)
VALUES
  (
    'Property Law',
    'property-law',
    'Comprehensive legal advisory for property ownership, title verification, RERA filings, registration, builder delays, and real estate disputes across India.',
    'Building2',
    'practice',
    '["Property ownership and title disputes","Ancestral land and partition conflicts","RERA complaints against builder delays","Sale deed, gift deed, and agreement vetting","Landlord-tenant eviction and rent recovery"]'::jsonb,
    '["Thorough review of title deeds, encumbrance records, and agreements","Drafting legal notices, sale agreements, and RERA complaints","Guidance on civil injunctions and revenue court remedies","Dedicated support for resident and NRI property owners"]'::jsonb,
    'Property Law & Real Estate Lawyers | VakilforYou',
    'Consult experienced property lawyers on VakilforYou for title verification, RERA complaints, land disputes, sale deeds, and landlord-tenant matters.',
    1,
    true
  ),
  (
    'Criminal Law',
    'criminal-law',
    'Confidential legal guidance and defense representation for FIRs, regular and anticipatory bail, criminal trials, economic offences, and FIR quashing.',
    'ShieldAlert',
    'practice',
    '["FIR registration, investigation, and police notices","Anticipatory bail and regular bail applications","Criminal trial defense and appellate representation","Economic offences, cheating, and fraud allegations","High Court petitions for quashing of FIR"]'::jsonb,
    '["Immediate case strategy and rights advisory before police or court","Review of FIR copy, summons, and chargesheet papers","Bail preparation and jurisdiction assessment across courts","Confidential representation guidance for accused or complainants"]'::jsonb,
    'Criminal Law & Bail Defense Lawyers | VakilforYou',
    'Speak with experienced criminal law advocates on VakilforYou for bail applications, anticipatory bail, FIR quashing, and criminal defense.',
    2,
    true
  ),
  (
    'Civil Law',
    'civil-law',
    'Structured civil litigation and pre-litigation advisory for money recovery, court injunctions, contractual breaches, and property or tort claims.',
    'Scale',
    'practice',
    '["Monetary recovery and summary suits","Temporary and permanent court injunctions","Breach of commercial or personal contracts","Civil defamation and damages claims","Execution petitions and civil appeals"]'::jsonb,
    '["Assessment of legal standing, jurisdiction, and limitation timelines","Drafting of civil plaints, written statements, and legal notices","Strategic guidance on mediation, settlement, or trial","Clear roadmap for District and High Court civil remedies"]'::jsonb,
    'Civil Law & Litigation Lawyers | VakilforYou',
    'Get reliable civil law consultation on VakilforYou for recovery suits, injunctions, contract disputes, and civil appeals.',
    3,
    true
  ),
  (
    'Family Law',
    'family-law',
    'Empathetic, practical legal counsel for child custody, maintenance, domestic violence protection, adoption, guardianship, and family property settlements.',
    'Users',
    'practice',
    '["Child custody, visitation, and guardianship","Spousal maintenance and child support claims","Domestic Violence Act protection orders","Adoption and marriage registration procedures","Family partition and settlement deeds"]'::jsonb,
    '["Private consultations in your preferred regional language","Balanced guidance on mediation vs. Family Court litigation","Preparation checklists for petitions and financial disclosures","Support focused on safeguarding family rights and dignity"]'::jsonb,
    'Family Law Consultation & Advocates | VakilforYou',
    'Connect with experienced family lawyers on VakilforYou for custody, maintenance, domestic violence protection, adoption, and family settlements.',
    4,
    true
  ),
  (
    'Divorce Law',
    'divorce-law',
    'Focused legal representation for mutual consent divorce, contested divorce petitions, alimony settlements, streedhan recovery, and NRI matrimonial proceedings.',
    'HeartHandshake',
    'practice',
    '["Mutual consent divorce petitions and cooling-off waivers","Contested divorce on statutory grounds","Alimony, maintenance, and asset settlement","Streedhan and child custody terms","Cross-border and NRI divorce jurisdiction"]'::jsonb,
    '["Clear comparison of mutual vs. contested divorce timelines","Drafting and review of Memorandum of Understanding (MoU)","Advice on jurisdiction, evidence, and settlement protection","Confidential one-on-one consultations with divorce advocates"]'::jsonb,
    'Divorce Law Consultation | VakilforYou',
    'Consult experienced divorce lawyers on VakilforYou for mutual consent divorce, contested petitions, alimony, and custody arrangements.',
    5,
    true
  ),
  (
    'Corporate Law',
    'corporate-law',
    'Strategic legal counsel for companies, boards, and shareholders covering corporate governance, NCLT disputes, commercial contracts, and M&A compliance.',
    'Briefcase',
    'practice',
    '["Shareholder disputes and oppression/mismanagement claims","Corporate governance and statutory ROC compliance","Commercial contract drafting and risk mitigation","NCLT insolvency and restructuring proceedings","Mergers, acquisitions, and joint venture structuring"]'::jsonb,
    '["Business-aligned legal evaluation of corporate structures and risk","Contract review covering indemnity, termination, and arbitration","Guidance on Companies Act and IBC filings before NCLT","Ongoing legal strategy for enterprises and leadership teams"]'::jsonb,
    'Corporate Law & NCLT Advisory | VakilforYou',
    'Access experienced corporate lawyers on VakilforYou for shareholder agreements, governance, commercial contracts, and NCLT advisory.',
    6,
    true
  ),
  (
    'Cyber Crime',
    'cyber-crime',
    'Urgent legal support for UPI and banking fraud, hacking, identity theft, online harassment, data breaches, and Information Technology Act remedies.',
    'Laptop',
    'practice',
    '["Online payment, UPI, and investment fraud","Frozen bank account unfreezing and cyber lien NOCs","Social media harassment, impersonation, and blackmail","Hacking, unauthorized access, and data privacy breaches","IT Act compliance and electronic evidence preservation"]'::jsonb,
    '["Rapid guidance on National Cyber Crime Portal & police filings","Legal steps for removing bank account freezes and liens","Advice on preserving admissible digital evidence","Representation strategy before Cyber Cells and Magistrates"]'::jsonb,
    'Cyber Crime & IT Act Lawyers | VakilforYou',
    'Consult cyber crime legal professionals on VakilforYou for UPI fraud, banking scams, account unfreezing, hacking, and online harassment.',
    7,
    true
  ),
  (
    'Intellectual Property',
    'intellectual-property',
    'End-to-end IP protection and enforcement for trademarks, copyrights, patents, industrial designs, brand licensing, and infringement actions.',
    'FileCheck2',
    'practice',
    '["Trademark search, filing, objections, and oppositions","Copyright registration and digital piracy takedowns","Patentability guidance and infringement defense","Industrial design protection and licensing","Cease-and-desist notices for brand misuse"]'::jsonb,
    '["IP audit and filing strategy for brands, creators, and businesses","Drafting replies to trademark examination reports and oppositions","Enforcement notices against counterfeiting and copying","Commercial IP assignment and licensing contract review"]'::jsonb,
    'Intellectual Property & Trademark Lawyers | VakilforYou',
    'Protect your brand and creations with VakilforYou IP consultations covering trademarks, copyrights, patents, and infringement actions.',
    8,
    true
  ),
  (
    'Labour & Employment',
    'labour-employment',
    'Workplace and employment law guidance for wrongful termination, unpaid salaries, gratuity claims, employment contracts, and POSH compliance.',
    'HardHat',
    'practice',
    '["Wrongful termination and constructive dismissal","Unpaid salary, bonus, and full-and-final settlement recovery","Gratuity, PF, and statutory employment benefits","Employment bonds, non-compete, and severance agreements","Workplace harassment and POSH committee compliance"]'::jsonb,
    '["Review of appointment letters, HR policies, and termination notices","Drafting formal demand notices for withheld wages and dues","Guidance for Labour Commissioner and Industrial Tribunal claims","Balanced compliance advice for employers and employees"]'::jsonb,
    'Labour & Employment Law Advocates | VakilforYou',
    'Consult labour and employment lawyers on VakilforYou for wrongful termination, unpaid salary, gratuity recovery, and contract reviews.',
    9,
    true
  ),
  (
    'Administrative Law',
    'administrative-law',
    'Legal representation and advisory for government service disputes, departmental inquiries, licensing appeals, public tenders, and administrative remedies.',
    'Gavel',
    'practice',
    '["Central and State Administrative Tribunal (CAT/SAT) matters","Departmental inquiries, suspension, and promotion disputes","Government licensing, permit, and regulatory appeals","Public procurement and tender disqualification challenges","Judicial review of arbitrary administrative orders"]'::jsonb,
    '["Evaluation of statutory appeals and departmental remedies","Drafting representations against adverse government orders","Preparation for tribunal filings and High Court writ petitions","Guidance on service rules, seniority, and pension claims"]'::jsonb,
    'Administrative Law & Service Matter Lawyers | VakilforYou',
    'Seek legal guidance on VakilforYou for administrative law, government service disputes, licensing appeals, and tribunal representation.',
    10,
    true
  ),
  (
    'Tax Law',
    'tax-law',
    'Structured legal consultation for income tax notices, GST assessments, tax appellate tribunals, penalty defense, and regulatory compliance.',
    'FileText',
    'practice',
    '["Income tax reassessment and scrutiny notices","GST show-cause notices, ITC disputes, and cancellations","Appeals before CIT(A), ITAT, and GST Appellate Authorities","Tax penalty and prosecution defense","Cross-border taxation and residential status queries"]'::jsonb,
    '["Legal review of statutory tax notices and limitation bars","Drafting factual and legal replies to tax authorities","Appellate strategy before tribunals and High Courts","Alignment of commercial documentation with tax rules"]'::jsonb,
    'Tax Law & GST Dispute Lawyers | VakilforYou',
    'Connect with tax law specialists on VakilforYou for income tax notices, GST disputes, tax appeals, and regulatory compliance.',
    11,
    true
  ),
  (
    'Consumer Protection',
    'consumer-protection',
    'Assertive consumer rights representation for defective goods, service deficiencies, e-commerce frauds, builder delays, and unfair trade practices.',
    'ShoppingBag',
    'practice',
    '["Defective products and refused warranty claims","Deficiency of service by banks, airlines, or hospitals","E-commerce cancellations and non-refund disputes","Real estate deficiency and compensation claims","District, State, and National Consumer Commission filings"]'::jsonb,
    '["Jurisdiction and compensation calculation under Consumer Protection Act","Drafting formal consumer grievance and advocate notices","Guidance on e-filing complaints and supporting evidence","Structured representation strategy for consumer commissions"]'::jsonb,
    'Consumer Protection Lawyers | VakilforYou',
    'Consult consumer protection advocates on VakilforYou for defective goods, service deficiency, e-commerce refunds, and consumer court filings.',
    12,
    true
  ),
  (
    'Environmental Law',
    'environmental-law',
    'Regulatory advisory and litigation guidance for environmental clearances, Pollution Control Board notices, NGT proceedings, and sustainability compliance.',
    'Scale',
    'practice',
    '["SPCB/CPCB show-cause notices and closure orders","Environmental Impact Assessment (EIA) and clearances","National Green Tribunal (NGT) representation","Industrial waste, air, and water compliance","Citizen environmental PIL and nuisance remedies"]'::jsonb,
    '["Compliance review under Environment Protection, Air, and Water Acts","Drafting responses to Pollution Control Board directives","Strategy for NGT appeals and stay applications","Risk mitigation advice for manufacturing and infrastructure projects"]'::jsonb,
    'Environmental Law & NGT Lawyers | VakilforYou',
    'Get legal consultation on VakilforYou for environmental clearances, Pollution Control Board notices, and National Green Tribunal matters.',
    13,
    true
  ),
  (
    'Immigration Law',
    'immigration-law',
    'Legal assistance for visa refusals, OCI and citizenship documentation, work permit compliance, FRRO matters, and cross-border movement regulations.',
    'FileText',
    'practice',
    '["Visa rejection reviews and re-application strategy","OCI card, PIO, and Indian citizenship applications","Employment visa and FRRO registration compliance","Overstay regularization and travel ban queries","Immigration documentation and affidavit attestation"]'::jsonb,
    '["Review of refusal grounds and supporting documentary gaps","Guidance on FRRO, MHA, and embassy procedural requirements","Drafting legal representations and statutory affidavits","Structured support for foreign nationals and returning Indians"]'::jsonb,
    'Immigration Law Consultation | VakilforYou',
    'Consult immigration legal professionals on VakilforYou for visa refusals, OCI applications, FRRO compliance, and citizenship queries.',
    14,
    true
  ),
  (
    'Insurance Law',
    'insurance-law',
    'Legal recourse for wrongful insurance claim rejections, delayed settlements, health and motor claims, policy exclusions, and Ombudsman proceedings.',
    'ShieldAlert',
    'practice',
    '["Health, life, and term insurance claim repudiation","Motor vehicle accident and third-party claim disputes","Fire, marine, and commercial policy claim delays","Mis-selling and unfair policy exclusion clauses","Insurance Ombudsman and Consumer Forum remedies"]'::jsonb,
    '["Detailed review of policy wording and repudiation letters","Drafting formal escalation notices to insurers and grievance cells","Filing strategy before Insurance Ombudsman or Consumer Commission","Guidance on medical and survey evidence presentation"]'::jsonb,
    'Insurance Claim Dispute Lawyers | VakilforYou',
    'Speak with insurance law advocates on VakilforYou for rejected health, life, motor, or commercial insurance claims and Ombudsman filings.',
    15,
    true
  ),
  (
    'Startup Law',
    'startup-law',
    'Practical legal infrastructure for founders covering incorporation, co-founder equity agreements, ESOPs, fundraising term sheets, and DPIIT compliance.',
    'Briefcase',
    'practice',
    '["Private Limited, LLP, and OPC entity structuring","Co-founder agreements, vesting, and equity splits","ESOP policy drafting and talent agreements","Angel/VC term sheets, SHA, and SSA review","DPIIT Startup India recognition and IP protection"]'::jsonb,
    '["Founder-friendly review of investment and equity terms","Drafting clean founder, advisor, and vendor agreements","Regulatory checklist for early-stage Indian startups","Scalable legal guidance from incorporation to fundraising"]'::jsonb,
    'Startup Law & Founder Legal Advisory | VakilforYou',
    'Get startup legal consultation on VakilforYou for company incorporation, founder agreements, ESOPs, term sheets, and DPIIT compliance.',
    16,
    true
  ),
  (
    'Business Law',
    'business-law',
    'Day-to-day commercial legal support for MSMEs and enterprises including vendor contracts, MSME payment recovery, partnerships, and dispute resolution.',
    'Briefcase',
    'practice',
    '["Commercial vendor, SaaS, and service contracts","MSME Samadhaan delayed payment recovery","Partnership deeds, LLPs, and joint MoUs","Cheque bounce and commercial debt recovery","Arbitration and pre-litigation commercial notices"]'::jsonb,
    '["Drafting and vetting commercial contracts to limit liability","Recovery strategy for unpaid B2B invoices and dishonoured cheques","Pre-litigation legal notices and arbitration clause enforcement","Practical compliance advice for growing Indian businesses"]'::jsonb,
    'Business & Commercial Law Lawyers | VakilforYou',
    'Access business law guidance on VakilforYou for commercial contracts, MSME recovery, partnership deeds, and dispute resolution.',
    17,
    true
  ),
  (
    'NRI Legal Services',
    'nri-legal-services',
    'Dedicated India-focused legal assistance for Non-Resident Indians handling ancestral property, illegal possession, Power of Attorney, succession, and family matters.',
    'Building2',
    'practice',
    '["NRI property disputes and illegal encroachment","Drafting and adjudication of Power of Attorney (PoA)","Succession certificates, wills, and probate in India","NRI divorce, custody, and matrimonial proceedings","FEMA and repatriation compliance for property sales"]'::jsonb,
    '["Remote online consultations across international time zones","Clear roadmap to manage Indian legal matters without frequent travel","Guidance on embassy attestation and PoA registration in India","Coordinated property, succession, and family legal representation"]'::jsonb,
    'NRI Legal Services & Property Lawyers | VakilforYou',
    'Dedicated NRI legal consultations on VakilforYou for Indian property disputes, Power of Attorney, succession, and family law matters.',
    18,
    true
  ),
  -- 7 Specialist Lawyer Categories
  (
    'High Court Lawyers',
    'high-court-lawyers',
    'Specialized appellate, writ, bail, and revision consultations for matters before State High Courts across India.',
    'Gavel',
    'specialist',
    '["High Court writ petitions and stay applications","Criminal appeals, revisions, and FIR quashing","Regular and anticipatory bail before High Courts","First and second civil appeals"]'::jsonb,
    '["Case record evaluation for High Court maintainability","Drafting strategy for petitions, affidavits, and stay prayers","Guidance on procedural timelines across High Court benches"]'::jsonb,
    'High Court Lawyers Consultation | VakilforYou',
    'Consult experienced High Court advocates on VakilforYou for writ petitions, bail matters, FIR quashing, and civil or criminal appeals.',
    19,
    true
  ),
  (
    'Supreme Court Lawyers',
    'supreme-court-lawyers',
    'Expert assessment and consultation for Supreme Court appeals, Special Leave Petitions, transfer petitions, and constitutional matters.',
    'Scale',
    'specialist',
    '["Special Leave Petitions (Article 136)","Transfer petitions across state courts","Constitutional writ petitions (Article 32)","Supreme Court civil and criminal appeals"]'::jsonb,
    '["Review of impugned High Court or Tribunal orders","Assessment of substantial questions of law for Supreme Court filing","Guidance on limitation periods and Advocate-on-Record requirements"]'::jsonb,
    'Supreme Court Lawyers Consultation | VakilforYou',
    'Connect with Supreme Court legal professionals on VakilforYou for SLPs, transfer petitions, constitutional writs, and appellate advice.',
    20,
    true
  ),
  (
    'NCLT Lawyers',
    'nclt-lawyers',
    'Specialized legal counsel for National Company Law Tribunal proceedings under the IBC and Companies Act.',
    'Briefcase',
    'specialist',
    '["CIRP and IBC creditor/corporate debtor petitions","Shareholder oppression and mismanagement cases","Company revival, mergers, and demergers","NCLAT appellate strategy"]'::jsonb,
    '["Review of statutory demand notices under Section 8 IBC","Evaluation of financial/operational creditor claims","Guidance on NCLT and NCLAT procedural compliance"]'::jsonb,
    'NCLT & IBC Lawyers Consultation | VakilforYou',
    'Consult NCLT legal specialists on VakilforYou for insolvency proceedings, shareholder disputes, and corporate tribunal filings.',
    21,
    true
  ),
  (
    'Female Lawyers',
    'female-lawyers',
    'Connect with experienced female legal professionals for sensitive family, matrimonial, workplace, criminal, and civil consultations.',
    'Users',
    'specialist',
    '["Matrimonial, divorce, and domestic violence support","Child custody and maintenance matters","Workplace harassment and POSH advisory","Property, civil, and criminal consultations"]'::jsonb,
    '["Supportive, confidential, and judgment-free consultation space","Clear guidance on protective legal remedies and court procedures","Options in multiple regional languages"]'::jsonb,
    'Female Lawyers Consultation | VakilforYou',
    'Book a confidential consultation with experienced female lawyers on VakilforYou across family, workplace, civil, and criminal law.',
    22,
    true
  ),
  (
    'Special Leave Petition',
    'special-leave-petition',
    'Dedicated legal evaluation and drafting guidance for Special Leave Petitions (SLP) before the Supreme Court of India under Article 136.',
    'FileText',
    'specialist',
    '["Challenging High Court final or interim orders","Challenging specialized Tribunal orders","Condonation of delay in SLP filings","Urgent stay applications before Supreme Court"]'::jsonb,
    '["Detailed scrutiny of lower court judgments for legal errors","Assessment of SLP maintainability and limitation deadlines","Guidance on compilation of annexures and synopsis"]'::jsonb,
    'Special Leave Petition (SLP) Lawyers | VakilforYou',
    'Get expert assessment for Special Leave Petitions (Article 136) before the Supreme Court of India on VakilforYou.',
    23,
    true
  ),
  (
    'POCSO Lawyers',
    'pocso-lawyers',
    'Sensitive, legally rigorous consultation and representation for proceedings under the Protection of Children from Sexual Offences (POCSO) Act.',
    'ShieldAlert',
    'specialist',
    '["POCSO Special Court procedures and bail hearings","Victim support, compensation, and witness protection","Defense and false implication evaluation","High Court appeals and revision in POCSO matters"]'::jsonb,
    '["Strict confidentiality and sensitive handling of case facts","Clear explanation of Special Court timelines and statutory safeguards","Guidance on evidence preservation and bail or trial strategy"]'::jsonb,
    'POCSO Act Legal Consultation | VakilforYou',
    'Consult experienced POCSO Act advocates on VakilforYou for confidential Special Court representation, victim assistance, and legal defense.',
    24,
    true
  ),
  (
    'Writ Petition Lawyers',
    'writ-petition-lawyers',
    'Constitutional remedy consultations for Habeas Corpus, Mandamus, Certiorari, Prohibition, and Quo Warranto writs under Articles 226 and 32.',
    'MailWarning',
    'specialist',
    '["Challenges against illegal detention or inaction","Mandamus against government or statutory authorities","Quashing arbitrary administrative or regulatory orders","Enforcement of fundamental and legal rights"]'::jsonb,
    '["Evaluation of alternative remedies vs. writ maintainability","Identification of appropriate writ remedy and interim relief","Structured preparation of facts, dates, and constitutional grounds"]'::jsonb,
    'Writ Petition (Article 226 & 32) Lawyers | VakilforYou',
    'Consult writ petition specialists on VakilforYou for High Court (Article 226) and Supreme Court (Article 32) constitutional remedies.',
    25,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category_type = EXCLUDED.category_type,
  description = COALESCE(NULLIF(public.service_categories.description, ''), EXCLUDED.description),
  common_issues = CASE
    WHEN public.service_categories.common_issues = '[]'::jsonb THEN EXCLUDED.common_issues
    ELSE public.service_categories.common_issues
  END,
  how_we_help = CASE
    WHEN public.service_categories.how_we_help = '[]'::jsonb THEN EXCLUDED.how_we_help
    ELSE public.service_categories.how_we_help
  END,
  seo_title = COALESCE(NULLIF(public.service_categories.seo_title, ''), EXCLUDED.seo_title),
  seo_description = COALESCE(NULLIF(public.service_categories.seo_description, ''), EXCLUDED.seo_description);


-- VakilforYou Legal Services Platform
-- Migration 006: Idempotent Seed for Subcategories (Services) across all 18+7 Categories & Category/General FAQs
-- Does NOT delete existing records and does NOT insert fake lawyers, payments, customers, or testimonials.

-- =========================================================================
-- PART 1: SUBCATEGORIES (STORED IN public.services LINKED TO category_id)
-- =========================================================================

INSERT INTO public.services (
  category_id, title, slug, short_description, description,
  common_issues, how_we_help, consultation_fee, original_fee,
  duration_minutes, is_featured, is_active, display_order,
  seo_title, seo_description
)
SELECT
  c.id,
  v.title,
  v.slug,
  v.short_description,
  v.description,
  v.common_issues,
  v.how_we_help,
  v.consultation_fee,
  v.original_fee,
  30,
  v.is_featured,
  true,
  v.display_order,
  v.title || ' Consultation | VakilforYou',
  v.short_description
FROM (
  VALUES
    -- 1. PROPERTY LAW (9 Subcategories)
    ('property-law', 'Property Ownership Disputes', 'property-ownership-disputes',
     'Legal guidance to establish clear ownership, defend against adverse possession, and resolve co-owner conflicts.',
     'Property ownership disputes require careful scrutiny of chain of title, mutation records, and possession history. Consult an experienced property lawyer to evaluate declaratory suits, injunctions, and documentary remedies.',
     '["Conflicting title claims","Co-owner and partition disputes","Illegal transfer or forged deeds","Adverse possession claims"]'::jsonb,
     '["Review of registered deeds and revenue extracts","Legal notice and pre-litigation strategy","Guidance on declaratory and injunction suits"]'::jsonb,
     1299, 1799, true, 10),
    ('property-law', 'Land Disputes', 'land-disputes',
     'Resolution strategies for agricultural, residential, and commercial land boundary, encroachment, and mutation disputes.',
     'Boundary encroachments, revenue record errors, and ancestral land conflicts can stall development or sale. Get structured legal advice covering civil courts, revenue authorities, and demarcation procedures.',
     '["Boundary and demarcation conflicts","Encroachment and illegal occupation","Revenue record and mutation corrections","Ancestral land partition"]'::jsonb,
     '["Assessment of revenue records and survey maps","Advice on status-quo injunctions","Roadmap across Civil and Revenue Courts"]'::jsonb,
     1299, 1799, false, 11),
    ('property-law', 'RERA Complaints', 'rera-complaints',
     'Hold builders accountable for delayed possession, altered layouts, and refund claims under RERA.',
     'Homebuyers facing project delays or unfulfilled builder promises have statutory remedies under the Real Estate (Regulation and Development) Act. Consult an advocate to calculate interest compensation and prepare RERA filings.',
     '["Delayed handover of flat or plot","Builder refund with statutory interest","Deviation from sanctioned building plan","Unfair cancellation or hidden charges"]'::jsonb,
     '["Review of Builder-Buyer Agreement and payment receipts","Drafting legal notice and RERA complaint outline","Compensation and refund calculation guidance"]'::jsonb,
     1199, 1699, true, 12),
    ('property-law', 'Property Registration', 'property-registration',
     'Legal support for smooth sub-registrar property registration, stamp duty checks, and execution formalities.',
     'Ensure your property purchase or transfer is legally compliant before execution at the Sub-Registrar Office. Our legal professionals check document readiness, stamp duty compliance, and execution requirements.',
     '["Sale deed registration formalities","Stamp duty and registration fee checks","Power of Attorney execution for registration","Rectification deeds"]'::jsonb,
     '["Pre-registration document checklist","Verification of execution and witness requirements","Guidance on avoiding registration objections"]'::jsonb,
     999, 1399, false, 13),
    ('property-law', 'Title Verification', 'title-verification',
     'Independent legal due diligence on property title chains, encumbrances, and litigation history before purchase.',
     'Before paying a token or executing a sale deed, verify whether the seller holds a clean, marketable title free from mortgages or pending suits. Consult a property lawyer to inspect your title chain.',
     '["30-year title chain verification","Encumbrance and bank lien checks","Pending litigation risk check","Approved layout and occupancy review"]'::jsonb,
     '["Structured review of parent deeds and EC records","Identification of title gaps or missing links","Clear legal opinion before transaction commitment"]'::jsonb,
     1499, 1999, true, 14),
    ('property-law', 'Builder-Buyer Disputes', 'builder-buyer-disputes',
     'Resolve one-sided builder clauses, possession delays, quality defects, and maintenance disputes.',
     'Disputes with developers often involve overlapping remedies under RERA, Consumer Commissions, and Civil Courts. Speak with an advocate to pick the most effective forum for your claim.',
     '["One-sided agreement clauses","Structural defects after possession","Illegal escalation of super area or cost","Delay compensation claims"]'::jsonb,
     '["Forum selection analysis (RERA vs. NCDRC/Consumer)","Review of allotment letter and demand notices","Strategy for refund, interest, or possession"]'::jsonb,
     1199, 1599, false, 15),
    ('property-law', 'Landlord-Tenant Disputes', 'landlord-tenant-disputes',
     'Legal remedies for eviction of defaulting tenants, rent recovery, security deposit refunds, and lease breaches.',
     'Whether you are a landlord seeking possession from an overstaying tenant or a tenant facing wrongful eviction or withheld deposit, understand your rights under applicable Rent Control and Transfer of Property laws.',
     '["Tenant eviction and overstaying","Unpaid rent and utility recovery","Withheld security deposit claims","Commercial and residential lease breaches"]'::jsonb,
     '["Review of registered or unregistered lease deeds","Drafting statutory eviction or demand notices","Roadmap for Rent Controller or Civil Court action"]'::jsonb,
     999, 1399, false, 16),
    ('property-law', 'Sale Deed Drafting', 'sale-deed-drafting',
     'Custom drafting and vetting of sale deeds, agreements to sell, and conveyance documents to protect buyers and sellers.',
     'A properly drafted sale deed prevents future title litigation. Consult a property drafting specialist to verify payment schedules, indemnity clauses, possession handover terms, and default remedies.',
     '["Agreement to Sell drafting","Final Sale Deed vetting","Indemnity and defect protection clauses","Joint ownership share specification"]'::jsonb,
     '["Clause-by-clause drafting and risk audit","Protection against undisclosed encumbrances","Guidance on TDS and payment terms"]'::jsonb,
     1099, 1499, false, 17),
    ('property-law', 'NRI Property Disputes', 'nri-property-disputes',
     'Remote legal remedies for NRIs facing illegal occupation, disputed ancestral shares, or fraudulent property transfers.',
     'Non-Resident Indians frequently face property encroachment or uncooperative co-owners in India. Connect online with property advocates to protect, manage, or litigate Indian property without unnecessary travel.',
     '["Encroachment on vacant NRI property","Fraudulent sale or forged PoA","Ancestral partition for overseas heirs","Tenant eviction for NRI landlords"]'::jsonb,
     '["Power of Attorney structuring for remote representation","Urgent injunction and police complaint strategy","Guidance on FEMA-compliant property sale"]'::jsonb,
     1499, 1999, true, 18),

    -- 2. CRIMINAL LAW (10 Subcategories)
    ('criminal-law', 'FIR and Police Complaints', 'fir-and-police-complaints',
     'Legal assistance for lodging FIRs, handling non-registration via Section 175(3) BNSS, and responding to police calls.',
     'Understand the procedural steps for registering a cognizable complaint, submitting written representations to senior police officers, or approaching a Magistrate when an FIR is not registered.',
     '["Drafting factual police complaints","Magistrate application for FIR registration","Zero FIR and jurisdiction guidance","Responding to Section 35 BNSS / 41A notices"]'::jsonb,
     '["Review of facts and supporting evidence","Structured complaint drafting guidance","Protection against procedural missteps"]'::jsonb,
     999, 1499, false, 20),
    ('criminal-law', 'Bail Applications', 'bail-applications',
     'Urgent legal guidance for regular bail petitions before Magistrate, Sessions, and High Courts.',
     'Securing timely regular bail requires strong factual grounds, parity analysis, and clear surety compliance. Speak with a criminal defense advocate to prepare an effective bail strategy.',
     '["Magistrate and Sessions regular bail","High Court bail after rejection","Default/statutory bail assessment","Bail condition modification"]'::jsonb,
     '["Assessment of FIR sections and custody status","Identification of strong bail grounds","Guidance on surety and bond documentation"]'::jsonb,
     1499, 1999, true, 21),
    ('criminal-law', 'Anticipatory Bail', 'anticipatory-bail',
     'Pre-arrest legal protection when you apprehend arrest in a false, exaggerated, or disputed criminal complaint.',
     'Anticipatory bail protects personal liberty before arrest occurs. Consult a criminal law practitioner immediately to evaluate threat of arrest, court jurisdiction, and interim protection.',
     '["Apprehension of arrest in FIR or complaint","Matrimonial or business dispute FIRs","Interim protection pending hearing","Transit anticipatory bail queries"]'::jsonb,
     '["Immediate evaluation of arrest risk and sections","Checklist of exculpatory documents and chats","Strategy for Sessions and High Court filing"]'::jsonb,
     1499, 1999, true, 22),
    ('criminal-law', 'Criminal Defence', 'criminal-defence',
     'Comprehensive trial defense strategy covering chargesheet scrutiny, discharge applications, and cross-examination.',
     'Defending criminal charges demands meticulous examination of the prosecution chargesheet, witness statements, and forensic records. Consult an advocate to plan your defense at every stage of trial.',
     '["Discharge applications before charge framing","Trial defense and evidence strategy","False implication defense","Summons and warrant recall"]'::jsonb,
     '["Detailed review of FIR and chargesheet","Identification of procedural and evidentiary gaps","Step-by-step trial roadmap"]'::jsonb,
     1499, 1999, false, 23),
    ('criminal-law', 'Police Investigation', 'police-investigation',
     'Legal advisory during ongoing police inquiries, notice compliance, statement recording, and document seizure.',
     'Cooperating with an investigation while safeguarding constitutional rights requires careful legal guidance. Consult a lawyer before appearing for questioning or submitting records.',
     '["Police notice compliance","Custodial rights and interrogation rules","Seized property/vehicle release (Superdari)","Closure or protest petition guidance"]'::jsonb,
     '["Preparation before police station appearance","Guidance on lawful document submission","Remedies against coercive or biased inquiry"]'::jsonb,
     999, 1499, false, 24),
    ('criminal-law', 'Fraud Cases', 'fraud-cases',
     'Legal counsel for cheating, criminal breach of trust, financial misrepresentation, and economic offences.',
     'Commercial disputes frequently escalate into cheating or breach of trust FIRs. Get clear advice whether you are prosecuting financial fraud or defending against a business allegation.',
     '["Cheating and criminal breach of trust","Investment and loan fraud complaints","EOW / Economic Offences Wing inquiries","Defending civil disputes framed as crime"]'::jsonb,
     '["Distinguishing civil liability vs. criminal intent","Documenting financial trail and agreements","Bail, quashing, or recovery strategy"]'::jsonb,
     1299, 1799, false, 25),
    ('criminal-law', 'Criminal Cybercrime Defense', 'criminal-cybercrime-defense',
     'Criminal defense and complainant advisory for IT Act prosecutions, digital device seizures, and cyber FIRs.',
     'When criminal charges involve electronic devices, IP logs, or IT Act provisions, technical and procedural accuracy is critical. Consult a lawyer experienced in criminal cyber proceedings.',
     '["IT Act and BNS cyber offences","Electronic device seizure and release","Cyber cell notice responses","Electronic evidence admissibility"]'::jsonb,
     '["Review of cyber notice and alleged digital trail","Bail and device release guidance","Procedural defense strategy"]'::jsonb,
     1299, 1799, false, 26),
    ('criminal-law', 'Criminal Appeals', 'criminal-appeals',
     'Appellate and revision petitions challenging convictions, acquittals, or adverse orders in Sessions and High Courts.',
     'Challenging a trial court verdict requires strict adherence to limitation periods and careful analysis of trial transcripts. Speak with an appellate criminal advocate.',
     '["Appeal against conviction and sentence","Suspension of sentence applications","Criminal revision petitions","High Court and Supreme Court appeals"]'::jsonb,
     '["Review of impugned judgment and trial record","Assessment of suspension of sentence prospects","Appellate limitation and grounds checklist"]'::jsonb,
     1499, 1999, false, 27),
    ('criminal-law', 'NDPS Matters', 'ndps-matters',
     'Specialized legal guidance for cases under the Narcotic Drugs and Psychotropic Substances Act.',
     'NDPS prosecutions carry stringent bail standards and mandatory search-and-seizure safeguards. Consult an experienced criminal lawyer to examine compliance with statutory procedures.',
     '["Small, intermediate, and commercial quantity rules","Search and seizure compliance scrutiny","Bail under Section 37 NDPS","FSL report and trial defense"]'::jsonb,
     '["Verification of statutory search safeguards","Bail eligibility assessment","Trial and appellate strategy"]'::jsonb,
     1999, 2499, false, 28),
    ('criminal-law', 'FIR Quashing', 'fir-quashing',
     'High Court petitions to quash baseless, malicious, or settled FIRs under inherent judicial powers.',
     'Where an FIR is purely civil in nature, malicious, or amicably settled between parties, the High Court can quash proceedings to prevent abuse of process.',
     '["Quashing of civil-nature FIRs","Compromise / settlement-based quashing","Matrimonial FIR quashing after settlement","Stay on coercive proceedings"]'::jsonb,
     '["Evaluation of FIR contents against legal ingredients","Drafting strategy for settlement affidavits","Roadmap for High Court quashing petition"]'::jsonb,
     1499, 1999, true, 29),

    -- 3. CIVIL LAW (5 Subcategories)
    ('civil-law', 'Money Recovery Suits', 'money-recovery-suits',
     'Legal remedies to recover unpaid loans, business dues, and contractual debts through summary and civil suits.',
     'Recovering unpaid money requires timely legal notices, preservation of bank/invoice proof, and choosing between Order XXXVII summary suits or ordinary recovery actions.',
     '["Personal and business loan recovery","Unpaid invoice and service dues","Summary suits under Order XXXVII CPC","Limitation period calculation"]'::jsonb,
     '["Audit of promissory notes, chats, and bank transfers","Drafting formal legal demand notice","Filing strategy for fast recovery"]'::jsonb,
     999, 1499, true, 30),
    ('civil-law', 'Civil Injunctions', 'civil-injunctions',
     'Urgent temporary and permanent stay orders to prevent unlawful interference, demolition, or asset disposal.',
     'When immediate harm threatens property, contractual rights, or reputation, civil injunctions provide timely court protection. Consult a civil advocate to assess prima facie case and urgency.',
     '["Temporary injunction (Order XXXIX CPC)","Permanent prohibitory injunctions","Mandatory injunctions","Appeals against injunction refusal"]'::jsonb,
     '["Assessment of balance of convenience and irreparable loss","Evidence checklist for urgent interim relief","Court jurisdiction guidance"]'::jsonb,
     1099, 1499, false, 31),
    ('civil-law', 'Breach of Contract Claims', 'breach-of-contract-claims',
     'Legal recourse for non-performance, specific performance of contracts, and damages assessment.',
     'Address contractual defaults systematically through legal notices, mediation, specific performance suits, or compensation claims.',
     '["Specific performance of agreements","Liquidated and unliquidated damages","Wrongful termination of contracts","Force majeure and frustration disputes"]'::jsonb,
     '["Detailed contract clause and breach review","Notice of termination or cure drafting","Litigation vs. settlement evaluation"]'::jsonb,
     1199, 1599, false, 32),
    ('civil-law', 'Civil Defamation Remedies', 'civil-defamation-remedies',
     'Legal protection against false statements harming personal reputation, profession, or business goodwill.',
     'Evaluate civil defamation injunctions, takedown notices, and damages claims against false print, verbal, or online publications.',
     '["Online and social media defamation","Workplace and business reputation harm","Takedown and retraction notices","Damages and restraint suits"]'::jsonb,
     '["Assessment of defamatory publication and proof","Drafting cease-and-desist legal notices","Civil vs. criminal defamation comparison"]'::jsonb,
     1199, 1599, false, 33),
    ('civil-law', 'Execution and Civil Appeals', 'execution-and-civil-appeals',
     'Enforcing court decrees or appealing adverse civil judgments before District and High Courts.',
     'Winning a decree is only complete when it is executed. Get guidance on execution petitions, attachment of assets, or filing first/second appeals against adverse decrees.',
     '["Decree execution and asset attachment","First appeal (Section 96 CPC)","Second appeal on substantial law questions","Stay of decree execution"]'::jsonb,
     '["Limitation and certified copy review","Asset discovery and execution strategy","Appellate grounds framing"]'::jsonb,
     1199, 1599, false, 34),

    -- 4. FAMILY LAW (9 Subcategories)
    ('family-law', 'Family Divorce Consultation', 'family-divorce-consultation',
     'Compassionate legal consultation covering separation rights, jurisdiction, and matrimonial settlement options.',
     'Understand your legal rights, financial security, and custody considerations before initiating or responding to divorce proceedings.',
     '["Separation and reconciliation options","Jurisdiction and filing requirements","Financial and residence protection","Pre-filing settlement guidance"]'::jsonb,
     '["Private consultation with family law advocate","Clear checklist of essential documents","Mediation and litigation roadmap"]'::jsonb,
     999, 1499, false, 40),
    ('family-law', 'Child Custody', 'child-custody',
     'Dedicated legal guidance for sole custody, joint parenting plans, visitation rights, and child welfare protection.',
     'Courts prioritize the best interests and welfare of the child. Consult a family lawyer to frame balanced custody, interim visitation, or guardianship petitions.',
     '["Physical and legal custody claims","Interim visitation and weekend access","Relocation and passport consent disputes","Parental alienation remedies"]'::jsonb,
     '["Child welfare-focused petition strategy","Guidance on interim visitation applications","Preparation of schooling and care records"]'::jsonb,
     1199, 1599, true, 41),
    ('family-law', 'Maintenance and Alimony', 'maintenance-and-alimony',
     'Legal representation for interim maintenance, Section 144 BNSS / 125 CrPC claims, and permanent alimony.',
     'Ensure fair financial support during and after matrimonial proceedings, or defend against disproportionate maintenance demands with proper income disclosure.',
     '["Interim maintenance pending trial","Section 144 BNSS / 125 CrPC petitions","Permanent alimony structuring","Modification or enforcement of maintenance"]'::jsonb,
     '["Review of income-expenditure affidavits","Calculation of fair maintenance benchmarks","Execution remedies for unpaid arrears"]'::jsonb,
     1099, 1499, false, 42),
    ('family-law', 'Domestic Violence Remedies', 'domestic-violence-remedies',
     'Urgent legal protection under the PWDVA for residence orders, protection orders, and monetary relief.',
     'Seek immediate legal protection against physical, emotional, verbal, or economic abuse, or understand defense procedures in contested domestic violence complaints.',
     '["Protection and restraint orders","Right to reside in shared household","Monetary and medical relief claims","Defending contested DV complaints"]'::jsonb,
     '["Confidential guidance on urgent interim orders","Documenting incidents and medical/call records","Family Court and Magistrate coordination"]'::jsonb,
     1099, 1499, true, 43),
    ('family-law', 'Adoption', 'adoption',
     'Legal guidance for CARA adoption procedures, Hindu Adoption and Maintenance Act deeds, and court orders.',
     'Navigate domestic, relative, or step-parent adoption smoothly with complete statutory compliance under CARA guidelines and personal laws.',
     '["CARA registration and home study guidance","Relative and step-parent adoption","Hindu Adoption Act registered deeds","Post-adoption birth certificate updates"]'::jsonb,
     '["Eligibility and documentation verification","Drafting adoption deeds and court petitions","Compliance guidance to avoid delays"]'::jsonb,
     1199, 1599, false, 44),
    ('family-law', 'Guardianship', 'guardianship',
     'Court petitions for legal guardianship of minors, minor property transactions, and special-needs adults.',
     'Appointing a legal guardian or obtaining court permission to sell or manage a minor’s share in property requires formal petitions under the Guardians and Wards Act.',
     '["Minor person and property guardianship","Court permission for minor property sale","Natural vs. testamentary guardianship","Custody under Guardians and Wards Act"]'::jsonb,
     '["Assessment of jurisdiction and minor welfare grounds","Drafting guardianship petition checklist","Representation strategy before Family/District Court"]'::jsonb,
     1199, 1599, false, 45),
    ('family-law', 'Family Property Disputes', 'family-property-disputes',
     'Resolve ancestral inheritance, coparcenary shares, wills, and partition disputes amicably or in court.',
     'Disputes over ancestral homes, joint family business assets, or contested wills require clear analysis of succession laws and partition remedies.',
     '["Ancestral property partition suits","Daughter’s equal coparcenary rights","Probate and contested wills","Succession certificates for bank/shares"]'::jsonb,
     '["Analysis of Hindu/Indian Succession Act rights","Mediation and registered family settlement options","Partition suit strategy to prevent illegal sale"]'::jsonb,
     1299, 1799, false, 46),
    ('family-law', 'Marriage Registration', 'marriage-registration',
     'Legal assistance for Hindu Marriage Act, Special Marriage Act, and court marriage registration procedures.',
     'Ensure valid legal recognition of your marriage for visas, passports, and spousal benefits with proper notice, witness, and certificate compliance.',
     '["Special Marriage Act 30-day notice process","Hindu Marriage Act post-ceremony registration","Inter-faith and NRI marriage registration","Lost marriage certificate re-issuance"]'::jsonb,
     '["Document and affidavit verification checklist","Jurisdiction guidance at SDM / Registrar office","Resolving name or address mismatch issues"]'::jsonb,
     799, 1199, false, 47),
    ('family-law', 'Family Settlements', 'family-settlements',
     'Drafting legally binding family settlement deeds and partition MoUs to resolve disputes outside court.',
     'A carefully structured Memorandum of Family Settlement preserves family relationships while preventing future litigation over shared assets.',
     '["Oral family arrangement documentation","Partition and relinquishment deeds","Gift deeds among family members","Registration and stamp duty guidance"]'::jsonb,
     '["Neutral structuring of fair asset division terms","Drafting enforceable settlement agreements","Advice on registration vs. exemption rules"]'::jsonb,
     999, 1499, false, 48),

    -- 5. DIVORCE LAW (4 Subcategories)
    ('divorce-law', 'Mutual Consent Divorce', 'mutual-consent-divorce',
     'Streamlined legal assistance for mutual divorce petitions, MoU drafting, and cooling-off period waivers.',
     'When both spouses agree to part amicably, a well-drafted Mutual Consent Divorce petition and settlement MoU ensure closure with minimal court appearances.',
     '["First and second motion petitions","Waiver of 6-month cooling-off period","Alimony and custody settlement MoU","Video conferencing appearance queries"]'::jsonb,
     '["Comprehensive settlement agreement drafting","Checklist for joint petition and affidavits","Timeline planning for expeditious decree"]'::jsonb,
     1199, 1599, true, 50),
    ('divorce-law', 'Contested Divorce Proceedings', 'contested-divorce-proceedings',
     'Strategic representation for contested divorce petitions, cruelty/desertion grounds, and defense.',
     'Contested matrimonial litigation involves overlapping divorce, maintenance, and custody proceedings. Get structured advice to protect your legal and financial position.',
     '["Filing contested divorce on statutory grounds","Defending against false divorce allegations","Cross-examination and evidence strategy","Transfer petitions between cities"]'::jsonb,
     '["Evaluation of admissible evidence and witnesses","Coordinated strategy across linked cases","Clear guidance on court stages and timelines"]'::jsonb,
     1299, 1799, false, 51),
    ('divorce-law', 'Alimony and Streedhan Settlement', 'alimony-and-streedhan-settlement',
     'Negotiate and protect one-time permanent alimony, monthly maintenance, and recovery of streedhan.',
     'Ensure transparent financial settlements covering streedhan, joint investments, and permanent alimony without lingering future claims.',
     '["One-time lump-sum alimony structuring","Streedhan list and recovery claims","Joint home loan and property division","Taxation and enforcement clauses"]'::jsonb,
     '["Asset and liability mapping","Drafting airtight full-and-final settlement terms","Advice on court recording of settlement"]'::jsonb,
     1199, 1599, false, 52),
    ('divorce-law', 'NRI Divorce Advisory', 'nri-divorce-advisory',
     'Cross-border matrimonial advice on foreign divorce decree validity in India, jurisdiction, and PoA filings.',
     'Foreign divorce decrees face strict scrutiny under Section 13 CPC in Indian courts. Consult a matrimonial lawyer before filing abroad or defending parallel proceedings in India.',
     '["Validity of foreign divorce decrees in India","Lookout circulars and passport issues","Representing overseas spouses via PoA","International child custody disputes"]'::jsonb,
     '["Jurisdiction and conflict-of-laws assessment","Strategy for mutual consent via video/PoA","Coordination with Indian Family Courts"]'::jsonb,
     1499, 1999, false, 53),

    -- 6. CORPORATE LAW (5 Subcategories)
    ('corporate-law', 'Corporate Governance Advisory', 'corporate-governance-advisory',
     'Board compliance, director liabilities, ROC filings, and Companies Act statutory advisory.',
     'Support directors and compliance teams in meeting Companies Act obligations, managing related-party transactions, and preventing regulatory penalties.',
     '["Director duties and disqualification defense","ROC notices and compounding of offences","Board and shareholder resolution drafting","Related-party transaction compliance"]'::jsonb,
     '["Statutory compliance audit under Companies Act","Drafting board resolutions and replies to ROC","Risk advisory for independent and executive directors"]'::jsonb,
     1499, 1999, false, 60),
    ('corporate-law', 'Shareholder Agreements', 'shareholder-agreements',
     'Drafting and negotiating Shareholder Agreements (SHA), AoA alignment, and resolving shareholder disputes.',
     'Protect promoter control, investor rights, exit mechanisms, and anti-dilution terms with clear shareholder governance documentation.',
     '["Shareholder Agreement drafting and vetting","Oppression and mismanagement (Sec 241-242)","Share transfer restrictions and RoFR","Deadlock resolution mechanisms"]'::jsonb,
     '["Clause-by-clause commercial risk review","Alignment with Articles of Association","NCLT dispute strategy if deadlock arises"]'::jsonb,
     1499, 1999, true, 61),
    ('corporate-law', 'Commercial Contract Vetting', 'commercial-contract-vetting',
     'Precision review of B2B, SaaS, distribution, franchise, and service agreements before signing.',
     'Avoid costly commercial litigation by identifying hidden indemnity, IP ownership, auto-renewal, and jurisdiction risks in your business contracts.',
     '["Master Service Agreements (MSA) and SOWs","Distribution, franchise, and agency contracts","Limitation of liability and indemnity terms","Arbitration and governing law clauses"]'::jsonb,
     '["Redline review highlighting high-risk clauses","Balanced commercial negotiation wording","Fast turnaround consultation"]'::jsonb,
     1299, 1799, false, 62),
    ('corporate-law', 'Corporate Restructuring & M&A', 'corporate-restructuring-ma',
     'Legal due diligence and transaction structuring for mergers, demergers, business transfers, and JVs.',
     'Navigate business acquisitions, slump sales, and joint ventures with structured legal due diligence and watertight definitive agreements.',
     '["Legal due diligence for acquisitions","Business transfer and asset purchase agreements","Joint venture structuring","NCLT scheme approvals"]'::jsonb,
     '["Risk checklist across contracts, IP, and litigation","Definitive agreement review","Regulatory and statutory approval roadmap"]'::jsonb,
     1999, 2499, false, 63),
    ('corporate-law', 'Corporate Compliance & Risk', 'corporate-compliance-risk',
     'Regulatory risk assessments, internal inquiry governance, and corporate policy frameworks.',
     'Establish strong internal legal controls, whistleblower policies, and statutory compliance trackers across business operations.',
     '["Whistleblower and ethics policies","Internal corporate investigations","Regulatory show-cause responses","Vendor compliance frameworks"]'::jsonb,
     '["Gap analysis against Indian corporate statutes","Policy drafting tailored to company size","Crisis response legal advisory"]'::jsonb,
     1499, 1999, false, 64),

    -- 7. CYBER CRIME (9 Subcategories)
    ('cyber-crime', 'Online Fraud Complaints', 'online-fraud-complaints',
     'Immediate legal action for e-commerce, job, crypto, trading, and online investment scams.',
     'Act quickly after falling victim to online financial scams. Get guided support for cyber portal complaints, bank freeze requests, and tracing digital money trails.',
     '["Fake trading and task-scam apps","Online shopping and marketplace fraud","Phishing and OTP scams","Recovery and police follow-up"]'::jsonb,
     '["Rapid complaint drafting for 1930 / cybercrime.gov.in","Bank escalation and lien request guidance","Magistrate court follow-up roadmap"]'::jsonb,
     1199, 1599, true, 70),
    ('cyber-crime', 'UPI Fraud', 'upi-fraud',
     'Targeted legal steps to report unauthorized UPI debits, trace beneficiary accounts, and pursue bank refunds.',
     'Time is critical in UPI fraud. Consult a cyber law professional to report promptly within RBI zero-liability timelines and seek court orders for fund release.',
     '["Unauthorized UPI collect/QR scams","Wrong beneficiary transfer recovery","RBI Ombudsman escalation","Court orders for frozen scam funds"]'::jsonb,
     '["Checklist for bank dispute and NPCI escalation","Drafting cyber complaint and court application","Guidance on reclaiming traced funds"]'::jsonb,
     999, 1499, true, 71),
    ('cyber-crime', 'Banking Fraud & Account Unfreezing', 'banking-fraud-unfreezing',
     'Legal assistance for frozen bank accounts, cyber cell lien holds, and unauthorized net-banking debits.',
     'If your bank account was frozen due to a P2P, crypto, or disputed transaction cyber lien, consult a lawyer on obtaining Cyber Cell NOC or Magistrate orders to unfreeze funds.',
     '["Bank account freeze / debit freeze removal","Cyber cell lien / hold amount release","Unauthorized credit card or loan fraud","Notice responses to investigating officers"]'::jsonb,
     '["Identifying originating cyber police station and FIR","Drafting representation and NOC requests","Court petition strategy for account unfreezing"]'::jsonb,
     1299, 1799, true, 72),
    ('cyber-crime', 'Hacking & Unauthorized Access', 'hacking-unauthorized-access',
     'Legal recourse for compromised websites, email accounts, servers, and corporate system intrusions.',
     'Respond effectively to unauthorized digital intrusions under Section 66 of the IT Act while preserving forensic server logs and limiting business exposure.',
     '["Website, cloud, or email hacking","Ransomware and extortion threats","Former employee unauthorized access","Forensic evidence preservation"]'::jsonb,
     '["Legal roadmap for police and CERT-In reporting","Section 63 BSA electronic evidence guidance","Civil damages and injunction options"]'::jsonb,
     1299, 1799, false, 73),
    ('cyber-crime', 'Identity Theft', 'identity-theft',
     'Protect yourself from fake loan apps, forged KYC, SIM swaps, and fraudulent impersonation accounts.',
     'When fraudsters misuse your PAN, Aadhaar, or likeness to take loans or defraud others, immediate legal documentation protects your credit and criminal record.',
     '["Fake loans taken on stolen PAN/Aadhaar","SIM swap fraud","Impersonation profiles on social media","Credit bureau dispute escalation"]'::jsonb,
     '["Drafting identity theft police complaints","Formal notices to lenders and credit bureaus","Preventive legal affidavit preparation"]'::jsonb,
     999, 1499, false, 74),
    ('cyber-crime', 'Social Media Harassment', 'social-media-harassment',
     'Legal action against cyberstalking, morphing, blackmail, doxxing, and online defamation.',
     'Address online abuse, non-consensual content, and extortion discreetly through platform takedown requests, cyber cell complaints, and urgent court injunctions.',
     '["Cyberstalking and sextortion blackmail","Non-consensual image sharing","Online abuse and defamation campaigns","Platform grievance officer escalation"]'::jsonb,
     '["Confidential case assessment and takedown steps","Drafting IT Rules grievance and police complaints","Court restraint and John Doe order guidance"]'::jsonb,
     1199, 1599, false, 75),
    ('cyber-crime', 'Data Privacy Breaches', 'data-privacy-breaches',
     'Advisory on personal data leaks, DPDP Act obligations, and unauthorized commercial data sharing.',
     'Understand individual remedies and organizational compliance duties when sensitive personal or customer data is leaked or unlawfully processed.',
     '["Customer database leaks","DPDP Act compliance readiness","Unauthorized marketing data scraping","Privacy policy and consent audits"]'::jsonb,
     '["Breach impact and statutory reporting review","Legal notices against unlawful data brokers","Privacy governance checklist"]'::jsonb,
     1499, 1999, false, 76),
    ('cyber-crime', 'IT Act Matters', 'it-act-matters',
     'Comprehensive legal counsel covering intermediary liability, digital signatures, and Section 69/79 IT Act rules.',
     'Get specialized advice on Information Technology Act compliance, safe-harbour protections for platforms, and adjudicating officer proceedings.',
     '["Intermediary safe-harbour compliance","Takedown notice responses","Adjudicating Officer compensation claims","Electronic contract validity"]'::jsonb,
     '["Statutory interpretation of IT Act & Rules","Compliance guidance for digital platforms","Defense or claim preparation before Adjudicating Officer"]'::jsonb,
     1299, 1799, false, 77),
    ('cyber-crime', 'Cybercrime Complaints', 'cybercrime-complaints',
     'Structured drafting and escalation support for formal complaints on cybercrime.gov.in and Cyber Cells.',
     'Ensure your cybercrime complaint contains clear timelines, transaction UTR numbers, URLs, and legal provisions so investigators can act without delay.',
     '["Structuring complaint annexures and UTRs","Escalation when complaints remain pending","Section 175(3) BNSS court assistance","Cross-state cyber complaint coordination"]'::jsonb,
     '["Evidence and timeline compilation","Drafting clear legal complaint narrative","Follow-up strategy with nodal cyber cells"]'::jsonb,
     899, 1299, false, 78),

    -- 8. INTELLECTUAL PROPERTY (5 Subcategories)
    ('intellectual-property', 'Trademark Registration & Objections', 'trademark-registration-objections',
     'Brand name clearance, trademark filing strategy, examination reply, and opposition defense.',
     'Protect your brand name and logo from copycats and clear Registry objections or third-party oppositions with structured IP counsel.',
     '["Trademark class selection and availability","Section 9 & 11 objection replies","Trademark opposition and rectification","Brand infringement notices"]'::jsonb,
     '["Comprehensive conflict and similarity assessment","Legal drafting for examination replies and counter-statements","Portfolio enforcement roadmap"]'::jsonb,
     999, 1499, true, 80),
    ('intellectual-property', 'Copyright Protection', 'copyright-protection',
     'Safeguard software code, literary works, films, music, courses, and digital content against piracy.',
     'Establish clear ownership of creative and technical works and enforce DMCA or Copyright Act remedies against unauthorized copying.',
     '["Software, SaaS, and content copyright","DMCA and online piracy takedowns","Work-for-hire IP ownership clauses","Copyright infringement remedies"]'::jsonb,
     '["Registration and authorship documentation review","Takedown and cease-and-desist drafting","Licensing and assignment agreement vetting"]'::jsonb,
     999, 1499, false, 81),
    ('intellectual-property', 'Patent Advisory', 'patent-advisory',
     'Legal guidance on patentability, prior-art risk, NDA protection, and patent licensing agreements.',
     'Consult IP professionals before public disclosure of inventions to protect patent eligibility and structure commercialization agreements.',
     '["Pre-filing confidentiality and NDAs","Provisional vs. complete specification timing","Patent infringement freedom-to-operate","Technology transfer licensing"]'::jsonb,
     '["Strategic timeline and disclosure protection","Review of R&D and inventor assignment contracts","Enforcement and defense options"]'::jsonb,
     1499, 1999, false, 82),
    ('intellectual-property', 'Design Registration', 'design-registration',
     'Protect unique product aesthetics, packaging shapes, and industrial designs under the Designs Act.',
     'Register and enforce ornamental product designs for consumer goods, hardware, apparel, and packaging before market launch.',
     '["Novelty and prior-publication checks","Product and packaging design filings","Design piracy injunctions","Design vs. copyright overlap"]'::jsonb,
     '["Pre-launch protection strategy","Objection response guidance","Enforcement notices against lookalike products"]'::jsonb,
     999, 1499, false, 83),
    ('intellectual-property', 'IP Infringement Notices', 'ip-infringement-notices',
     'Assertive cease-and-desist notices and marketplace takedowns against brand and content misuse.',
     'Stop counterfeiters, domain squatters, and copycat sellers early with legally sound enforcement notices and marketplace IP filings.',
     '["Counterfeit listings on e-commerce","Domain name and trademark passing off","Defending unjustified IP notices","Commercial IP litigation readiness"]'::jsonb,
     '["Evaluation of prior use and registration strength","Drafting targeted cease-and-desist notices","Marketplace and civil court action roadmap"]'::jsonb,
     1099, 1499, false, 84),

    -- 9. LABOUR & EMPLOYMENT (5 Subcategories)
    ('labour-employment', 'Wrongful Termination Disputes', 'wrongful-termination-disputes',
     'Legal remedies against arbitrary dismissal, forced resignation, and breach of notice-period terms.',
     'Evaluate whether your termination violated contractual terms, natural justice, or Industrial Disputes Act protections, and plan recovery or reinstatement claims.',
     '["Forced resignation and abrupt layoff","Breach of notice pay and severance","Disciplinary inquiry challenges","Executive exit negotiation"]'::jsonb,
     '["Review of appointment letter, HR policy, and exit email","Drafting formal legal notice for reinstatement or dues","Forum guidance (Labour Commissioner vs. Civil Court)"]'::jsonb,
     999, 1399, true, 90),
    ('labour-employment', 'Unpaid Salary & Gratuity Claims', 'unpaid-salary-gratuity-claims',
     'Recover withheld salaries, bonuses, PF, and statutory gratuity from defaulting employers.',
     'Employees are entitled to earned wages and statutory gratuity upon meeting eligibility criteria. Consult a labour law advocate to issue recovery notices and file statutory claims.',
     '["Pending full-and-final settlement","Withheld salary and incentive dues","Gratuity calculation and denial","PF and ESI compliance complaints"]'::jsonb,
     '["Statutory dues calculation","Drafting demand notice to employer","Controlling Authority / Labour Court filing roadmap"]'::jsonb,
     899, 1299, false, 91),
    ('labour-employment', 'Employment Contract Review', 'employment-contract-review',
     'Clear review of offer letters, non-compete clauses, training bonds, IP assignment, and severance agreements.',
     'Understand enforceability of employment bonds, garden leave, confidentiality obligations, and post-termination restrictions under Indian Contract Act Section 27.',
     '["Enforceability of non-compete clauses","Employment bond and notice buyouts","ESOP and bonus clawback terms","Employer HR handbook drafting"]'::jsonb,
     '["Clause-by-clause explanation of employee/employer rights","Identification of unenforceable restrictions","Suggested negotiation edits"]'::jsonb,
     899, 1299, false, 92),
    ('labour-employment', 'Workplace Harassment & POSH', 'workplace-harassment-posh',
     'Confidential advisory for POSH Act complaints, Internal Committee (IC) inquiries, and organizational compliance.',
     'Guide complainants, respondents, or HR Internal Committees through statutory POSH timelines, inquiry fairness, and workplace compliance.',
     '["Filing or defending POSH IC complaints","IC inquiry procedure and natural justice","Annual POSH compliance for companies","Retaliation and workplace safety remedies"]'::jsonb,
     '["Confidential guidance on POSH Act procedures","Review of IC inquiry notices and evidence","Employer policy and compliance checklist"]'::jsonb,
     1199, 1599, false, 93),
    ('labour-employment', 'Industrial Dispute Advisory', 'industrial-dispute-advisory',
     'Legal support for collective labour issues, retrenchment compliance, standing orders, and conciliation.',
     'Navigate statutory conciliation, retrenchment compensation, and Labour Court proceedings cleanly for employers and workforce representatives.',
     '["Retrenchment and closure compliance","Conciliation before Labour Officer","Certified standing orders","Contract labour regulation"]'::jsonb,
     '["Statutory notice and compensation verification","Conciliation representation strategy","Labour Court / Industrial Tribunal roadmap"]'::jsonb,
     1299, 1799, false, 94),

    -- 10. ADMINISTRATIVE LAW (4 Subcategories)
    ('administrative-law', 'Government Service & CAT Matters', 'government-service-cat-matters',
     'Legal representation for public servants in transfer, promotion, seniority, suspension, and pension disputes.',
     'Central and State government employees facing arbitrary service actions can challenge orders before CAT, SAT, or High Courts.',
     '["Suspension and disciplinary penalties","Promotion, MACP, and seniority disputes","Arbitrary transfer challenges","Pension and retiral benefit delays"]'::jsonb,
     '["Review of service rules and impugned orders","Drafting statutory appeals and CAT Original Applications","Limitation and interim stay strategy"]'::jsonb,
     1299, 1799, false, 100),
    ('administrative-law', 'Departmental Inquiries', 'departmental-inquiries',
     'Structured defense representation in departmental charge memos, inquiry hearings, and penalty appeals.',
     'Respond strategically to departmental charge sheets and ensure fair inquiry procedure, cross-examination rights, and proportionality of penalties.',
     '["Reply to departmental charge memo","Inquiry officer hearing strategy","Show-cause reply against penalty","Statutory departmental appeals"]'::jsonb,
     '["Examination of rule violations and evidence","Drafting detailed written statements of defense","Judicial review readiness if principles are violated"]'::jsonb,
     1199, 1599, false, 101),
    ('administrative-law', 'Licensing & Regulatory Appeals', 'licensing-regulatory-appeals',
     'Challenge wrongful suspension, cancellation, or refusal of statutory business and professional licenses.',
     'Protect business continuity when regulatory authorities deny, suspend, or revoke operational permits without proper hearing.',
     '["License suspension or cancellation","Show-cause replies to regulators","Statutory appellate tribunal filings","Stay on arbitrary closure orders"]'::jsonb,
     '["Review of statutory powers and natural justice compliance","Drafting appeal and stay applications","High Court writ evaluation"]'::jsonb,
     1299, 1799, false, 102),
    ('administrative-law', 'Public Tender Disputes', 'public-tender-disputes',
     'Legal remedies for unfair tender disqualification, blacklisting orders, and PSU contract disputes.',
     'Challenge arbitrary tender rejections, debarment orders, or unlawful forfeiture of EMD/performance guarantees before appropriate authorities and High Courts.',
     '["Unfair technical bid disqualification","Debarment and blacklisting challenges","EMD and bank guarantee encashment stays","PSU contract arbitration"]'::jsonb,
     '["Rapid review of RFP/tender conditions","Urgent representation and writ petition assessment","Protection against blacklisting"]'::jsonb,
     1499, 1999, false, 103),

    -- 11. TAX LAW (4 Subcategories)
    ('tax-law', 'Income Tax Notices & Appeals', 'income-tax-notices-appeals',
     'Legal evaluation and reply strategy for Section 148 reassessment, scrutiny, and penalty notices.',
     'Income tax notices carry strict response deadlines and jurisdictional prerequisites. Consult a tax law specialist to prepare legally sound replies and appeals.',
     '["Section 148 / 148A reassessment notices","Faceless assessment and scrutiny replies","CIT(A) and ITAT appeals","High-value cash/property transaction notices"]'::jsonb,
     '["Limitation and jurisdictional validity check","Drafting legal objections and submissions","Appellate and stay-of-demand roadmap"]'::jsonb,
     1299, 1799, true, 110),
    ('tax-law', 'GST Compliance & Disputes', 'gst-compliance-disputes',
     'Legal counsel for GST show-cause notices, ITC mismatches, registration cancellation, and detention.',
     'Respond effectively to GST DRC-01 notices, blocked input tax credit, and e-way bill penalties with statutory and High Court precedent.',
     '["GST show-cause notices (Sec 73/74)","Input Tax Credit (ITC) disallowance","GST registration suspension/revocation","E-way bill seizure and penalty appeals"]'::jsonb,
     '["Review of GST audit/notice grounds","Drafting structured legal replies and appeals","Writ remedy assessment for natural justice breaches"]'::jsonb,
     1199, 1699, false, 111),
    ('tax-law', 'Tax Tribunal Representation', 'tax-tribunal-representation',
     'Structured legal strategy for Income Tax Appellate Tribunal (ITAT), CESTAT, and High Court tax appeals.',
     'Prepare strong factual records, paper books, and legal precedents for appellate hearings beyond the first appellate authority.',
     '["ITAT and GST Tribunal appeals","Substantial question of law framing","Stay of tax recovery demands","Rectification and remand proceedings"]'::jsonb,
     '["Analysis of lower appellate orders","Grounds of appeal and paper-book checklist","Precedent research strategy"]'::jsonb,
     1499, 1999, false, 112),
    ('tax-law', 'Cross-Border Tax Advisory', 'cross-border-tax-advisory',
     'Legal guidance on NRI residential status, DTAA relief, Form 15CA/15CB disputes, and foreign asset notices.',
     'Non-Residents and global professionals face complex tax residency and repatriation rules. Get clear legal guidance on DTAA applicability and compliance.',
     '["NRI property sale TDS (Sec 195) & lower deduction","DTAA double taxation relief","Foreign asset reporting queries","Repatriation documentation"]'::jsonb,
     '["Review of residency days and DTAA eligibility","Checklist for TDS optimization on property sales","Notice response strategy"]'::jsonb,
     1499, 1999, false, 113),

    -- 12. CONSUMER PROTECTION (5 Subcategories)
    ('consumer-protection', 'Defective Goods Claims', 'defective-goods-claims',
     'Consumer remedies for faulty electronics, vehicles, appliances, and refused warranty replacements.',
     'Assert your statutory right to repair, replacement, refund, and compensation when manufacturers or sellers deliver defective products.',
     '["Manufacturing defects in vehicles/gadgets","Warranty and guarantee refusals","False product specifications","Compensation for consequential loss"]'::jsonb,
     '["Review of invoice, warranty, and service job sheets","Drafting consumer legal notice","E-Jagriti / District Commission filing roadmap"]'::jsonb,
     799, 1199, false, 120),
    ('consumer-protection', 'Service Deficiency Complaints', 'service-deficiency-complaints',
     'Hold service providers accountable for negligent banking, travel, telecom, education, or medical services.',
     'Under the Consumer Protection Act, deficiency in paid services entitles consumers to refunds and mental agony compensation.',
     '["Airline cancellations and baggage loss","Bank unauthorized charges or locker issues","Medical and hospitality negligence","Ed-tech and coaching fee refund refusals"]'::jsonb,
     '["Evaluation of pecuniary and territorial jurisdiction","Evidence compilation and legal notice drafting","Consumer Commission complaint structure"]'::jsonb,
     799, 1199, true, 121),
    ('consumer-protection', 'Real Estate Consumer Disputes', 'real-estate-consumer-disputes',
     'Consumer Commission claims against builders for delayed handover, amenities shortfall, and refunds.',
     'Homebuyers can pursue parallel or alternative remedies before Consumer Commissions for substantial compensation and refund orders.',
     '["Delayed possession refund claims","Missing promised project amenities","Excess area or hidden demand charges","NCDRC / SCDRC high-value claims"]'::jsonb,
     '["Comparison of RERA vs. Consumer Commission relief","Calculation of interest and compensation","Complete filing checklist"]'::jsonb,
     1099, 1499, false, 122),
    ('consumer-protection', 'E-Commerce Refund Disputes', 'e-commerce-refund-disputes',
     'Legal recourse for cancelled online orders, wrong deliveries, and stalled marketplace refunds.',
     'Escalate unresolved e-commerce grievances from customer support loops to formal legal notices and Consumer Commission filings.',
     '["Non-refund of cancelled orders","Counterfeit or wrong item delivered","Locked marketplace wallet balances","Unfair return policy rejections"]'::jsonb,
     '["Compilation of order logs and support tickets","Drafting notice to e-commerce grievance officer","E-filing steps under Consumer Protection Rules"]'::jsonb,
     699, 999, false, 123),
    ('consumer-protection', 'Insurance Claim Consumer Filings', 'insurance-claim-consumer-filings',
     'Challenge wrongful insurance repudiations as deficiency of service before Consumer Commissions.',
     'Consumer forums routinely grant policy payouts with interest and litigation costs where insurers reject valid claims on hyper-technical grounds.',
     '["Unfair pre-existing disease rejections","Delayed claim settlement","Arbitrary partial claim deductions","Deficiency by TPA or insurer"]'::jsonb,
     '["Review of policy terms and rejection letter","Consumer Commission vs. Ombudsman comparison","Compensation and interest framing"]'::jsonb,
     899, 1299, false, 124),

    -- 13. ENVIRONMENTAL LAW (4 Subcategories)
    ('environmental-law', 'Pollution Control Board Compliance', 'pollution-control-board-compliance',
     'Legal responses to CPCB/SPCB show-cause notices, Consent to Establish/Operate, and closure directions.',
     'Assist industries, hospitals, and commercial units in complying with Air, Water, and Hazardous Waste regulations and contesting arbitrary closure notices.',
     '["CTE and CTO approval delays","SPCB environmental compensation notices","Closure notice stay and revocation","Biomedical and e-waste compliance"]'::jsonb,
     '["Compliance audit and reply drafting","Representation strategy before SPCB/CPCB","Appellate remedies against penalty orders"]'::jsonb,
     1499, 1999, false, 130),
    ('environmental-law', 'Environmental Clearance Advisory', 'environmental-clearance-advisory',
     'Regulatory guidance on EIA notifications, forest/CRZ clearances, and project compliance conditions.',
     'Ensure infrastructure, real estate, and industrial projects satisfy mandatory environmental clearance conditions and avoid stay litigation.',
     '["EIA notification applicability","CRZ and forest clearance compliance","Six-monthly compliance conditions","EC transfer and amendment queries"]'::jsonb,
     '["Project regulatory checklist","Identification of clearance risks","Drafting compliance submissions"]'::jsonb,
     1499, 1999, false, 131),
    ('environmental-law', 'NGT Representation Guidance', 'ngt-representation-guidance',
     'Advisory for National Green Tribunal applications, appeals against environmental penalties, and PILs.',
     'Navigate NGT jurisdiction, limitation bars, and expert committee reports whether defending an industrial unit or filing an environmental protection plea.',
     '["Original Applications before NGT","Appeals against EC or SPCB orders","Joint committee report objections","Noise and air nuisance remedies"]'::jsonb,
     '["Jurisdiction and limitation verification","Evidence and expert report strategy","Drafting structure for NGT petitions"]'::jsonb,
     1499, 1999, false, 132),
    ('environmental-law', 'Industrial Waste Regulation', 'industrial-waste-regulation',
     'Legal compliance for Extended Producer Responsibility (EPR), plastic, e-waste, and hazardous waste rules.',
     'Help manufacturers, importers, and brand owners meet EPR registration and reporting rules without regulatory penalties.',
     '["Plastic and e-waste EPR compliance","Hazardous waste authorization","Environmental audit notices","Supply-chain compliance clauses"]'::jsonb,
     '["Statutory obligation mapping","Notice reply and penalty mitigation","Vendor compliance contract review"]'::jsonb,
     1299, 1799, false, 133),

    -- 14. IMMIGRATION LAW (4 Subcategories)
    ('immigration-law', 'Visa Refusal Advisory', 'visa-refusal-advisory',
     'Analyze visa rejection reasons, address documentation gaps, and prepare stronger re-applications or appeals.',
     'Understand refusal clauses for tourist, student, work, or business visas and organize verifiable supporting affidavits and financial ties.',
     '["Section 214(b) and purpose-of-travel refusals","Documentation and sponsorship gaps","Misrepresentation allegation guidance","Administrative review options"]'::jsonb,
     '["Detailed refusal letter evaluation","Checklist of corrective legal affidavits","Structured cover-letter strategy"]'::jsonb,
     1199, 1599, false, 140),
    ('immigration-law', 'OCI & Citizenship Guidance', 'oci-citizenship-guidance',
     'Legal assistance for OCI card applications, renunciation, Indian citizenship, and eligibility disputes.',
     'Resolve complex OCI eligibility issues, spouse verification queries, lost passport documentation, or Indian citizenship restoration steps.',
     '["OCI application and renewal complications","Foreign spouse OCI eligibility","Citizenship renunciation compliance","Name or birth certificate discrepancies"]'::jsonb,
     '["Eligibility audit under Citizenship Act","Affidavit and apostille guidance","Representation for pending MHA/FRRO queries"]'::jsonb,
     1199, 1599, false, 141),
    ('immigration-law', 'Work Permit Documentation', 'work-permit-documentation',
     'Legal review of employment visa contracts, Indian employer sponsorship, and immigration compliance.',
     'Ensure cross-border employment offers and Indian Employment Visa (E-Visa) sponsorships comply with minimum salary and statutory rules.',
     '["Indian Employment Visa eligibility","Business vs. Employment visa scope","Dependent X-visa documentation","Employer compliance checklists"]'::jsonb,
     '["Employment contract alignment with visa rules","Document attestation and apostille checklist","FRRO onboarding guidance"]'::jsonb,
     1199, 1599, false, 142),
    ('immigration-law', 'Deportation & FRRO Assistance', 'deportation-frro-assistance',
     'Urgent legal advice for overstay regularization, FRRO exit permits, lookout notices, and entry restrictions.',
     'Foreign nationals facing overstay penalties, visa conversion issues, or travel restrictions require prompt FRRO and legal representation.',
     '["Visa overstay penalty and exit permit","FRRO registration and extension delays","Lookout Circular (LOC) challenges","Blacklisting review petitions"]'::jsonb,
     '["Review of FRRO portal notices and orders","Drafting statutory representations to MHA/FRRO","High Court writ evaluation for LOC removal"]'::jsonb,
     1499, 1999, false, 143),

    -- 15. INSURANCE LAW (4 Subcategories)
    ('insurance-law', 'Health & Life Claim Rejections', 'health-life-claim-rejections',
     'Contest wrongful health, hospitalization, and term life insurance claim repudiations effectively.',
     'Insurers frequently cite non-disclosure or exclusion clauses to reject genuine claims. Consult an insurance law advocate to examine policy terms and medical records.',
     '["Pre-existing disease repudiations","Cashless hospitalization denials","Term life non-disclosure disputes","Partial reimbursement deductions"]'::jsonb,
     '["Audit of proposal form vs. repudiation grounds","Drafting escalation to GRO and Ombudsman","Consumer Commission claim roadmap"]'::jsonb,
     999, 1399, true, 150),
    ('insurance-law', 'Motor Accident Insurance Claims', 'motor-accident-insurance-claims',
     'Legal guidance for MACT accident compensation, own-damage rejections, and third-party liability.',
     'Handle motor accident claim petitions before MACT or contest own-damage rejections arising from driver license or delay technicalities.',
     '["MACT injury and fatal accident claims","Own-damage car/bike claim rejection","Theft claim documentation disputes","Third-party insurer defense"]'::jsonb,
     '["Compensation assessment and document checklist","Drafting response to surveyor/insurer queries","MACT vs. Consumer Forum forum guidance"]'::jsonb,
     999, 1399, false, 151),
    ('insurance-law', 'Commercial Policy Disputes', 'commercial-policy-disputes',
     'Resolve high-value fire, marine, transit, cyber, and business-interruption insurance claim disputes.',
     'Businesses facing under-assessed surveyor reports or delayed commercial payouts need structured legal analysis of policy warranties and arbitration clauses.',
     '["Fire and stock loss surveyor disputes","Marine cargo transit damage claims","Business interruption calculation","Arbitration on quantum of loss"]'::jsonb,
     '["Survey report and policy warranty review","Legal notice for delayed settlement interest","Arbitration and commercial court strategy"]'::jsonb,
     1499, 1999, false, 152),
    ('insurance-law', 'Insurance Ombudsman Filings', 'insurance-ombudsman-filings',
     'Fast, cost-effective complaint preparation for the Insurance Ombudsman against insurer grievance refusals.',
     'For personal lines insurance disputes up to statutory limits, the Insurance Ombudsman offers a streamlined forum without heavy court fees.',
     '["Complaint eligibility and 1-year limitation","Mandatory GRO cooling-off proof","Drafting concise Ombudsman submission","Enforcing Ombudsman awards"]'::jsonb,
     '["Eligibility and evidence audit","Drafting formal complaint statement","Guidance for Ombudsman hearing"]'::jsonb,
     799, 1199, false, 153),

    -- 16. STARTUP LAW (5 Subcategories)
    ('startup-law', 'Company & LLP Incorporation', 'company-llp-incorporation',
     'Legal structuring advice to choose between Private Limited, LLP, or OPC based on fundraising and liability.',
     'Start with the right corporate entity, clean shareholding structure, and compliant MoA/AoA or LLP Agreement tailored to your growth plan.',
     '["Private Limited vs. LLP selection","Authorized capital and share split","MoA, AoA, and LLP Agreement drafting","Foreign subsidiary setup guidance"]'::jsonb,
     '["Entity structure comparison","Founder equity and liability planning","Compliance roadmap post-incorporation"]'::jsonb,
     999, 1499, false, 160),
    ('startup-law', 'Founders Agreement Drafting', 'founders-agreement-drafting',
     'Prevent co-founder disputes with clear equity vesting, cliff schedules, IP assignment, and exit terms.',
     'Early alignment between co-founders protects the company from dead equity and IP disputes later during due diligence.',
     '["4-year vesting and 1-year cliff terms","Good leaver vs. bad leaver buyouts","Founder IP assignment to company","Decision-making and deadlock rules"]'::jsonb,
     '["Tailored founder vesting structuring","Drafting watertight IP and non-compete terms","Review of existing founder MoUs"]'::jsonb,
     1299, 1799, true, 161),
    ('startup-law', 'ESOP Structuring', 'esop-structuring',
     'Design compliant Employee Stock Option Plans to attract and retain key startup talent.',
     'Structure ESOP pools, vesting schedules, exercise windows, and grant letters in compliance with the Companies Act.',
     '["ESOP pool sizing and policy rules","Grant letter and vesting schedules","Exit and buyback provisions","Board and shareholder approvals"]'::jsonb,
     '["End-to-end ESOP policy outline","Protection against leaver equity disputes","Statutory filing checklist"]'::jsonb,
     1499, 1999, false, 162),
    ('startup-law', 'Fundraising & Term Sheets', 'fundraising-term-sheets',
     'Negotiate angel and VC term sheets, SAFE/iSAFE notes, SHA, and SSA without hidden founder traps.',
     'Understand liquidation preferences, anti-dilution, board veto rights, and founder lock-in clauses before signing investment term sheets.',
     '["Term sheet red-flag review","iSAFE / CCD / equity round structuring","Shareholders Agreement negotiation","Due diligence readiness audit"]'::jsonb,
     '["Investor term sheet line-by-line review","Explanation of dilution and control impacts","Preparation checklist for investor legal DD"]'::jsonb,
     1999, 2499, true, 163),
    ('startup-law', 'DPIIT Startup Compliance', 'dpiit-startup-compliance',
     'Guidance on Startup India recognition, website terms/privacy policies, and regulatory readiness.',
     'Ensure your startup has clean customer terms of service, privacy policies, vendor agreements, and DPIIT eligibility documentation.',
     '["DPIIT Startup India eligibility","Website Terms & Privacy Policy review","B2B SaaS and app compliance","FEMA / RBI FDI reporting basics"]'::jsonb,
     '["Legal readiness audit for early-stage startups","Customer and vendor contract templates","Compliance calendar guidance"]'::jsonb,
     999, 1399, false, 164),

    -- 17. BUSINESS LAW (5 Subcategories)
    ('business-law', 'Vendor & Client Agreements', 'vendor-client-agreements',
     'Protect revenue and limit operational risk with clear commercial service, supply, and vendor contracts.',
     'Ensure every client engagement and vendor tie-up clearly defines deliverables, payment milestones, IP ownership, and termination rights.',
     '["Service, supply, and SaaS agreements","Payment milestone and late-fee terms","Subcontractor confidentiality and IP","Indemnity and dispute jurisdiction"]'::jsonb,
     '["Contract drafting and redlining","Limiting uncapped business liability","Enforceable termination and exit terms"]'::jsonb,
     999, 1499, false, 170),
    ('business-law', 'MSME Payment Recovery', 'msme-payment-recovery',
     'Recover overdue B2B invoices with statutory compound interest under the MSMED Act and Samadhaan.',
     'Registered micro and small enterprises enjoy strong statutory rights to recover delayed payments beyond 45 days along with compound interest.',
     '["Delayed buyer payments beyond 45 days","MSME Samadhaan portal filings","Section 18 MSEFC conciliation","Defending disputed MSME quality claims"]'::jsonb,
     '["Udyam registration and invoice audit","Drafting MSME statutory demand notice","MSEFC filing and recovery strategy"]'::jsonb,
     999, 1499, true, 171),
    ('business-law', 'Partnership & MoU Drafting', 'partnership-mou-drafting',
     'Draft clear partnership deeds, joint-venture MoUs, and profit-sharing agreements to avoid business fallout.',
     'Define capital contribution, partner authority, profit-loss sharing, retirement, and dissolution rules upfront.',
     '["Registered partnership deed drafting","Reconstitution on partner entry/exit","Binding vs. non-binding MoUs","Partner dispute and account rendition"]'::jsonb,
     '["Drafting balanced partner rights and duties","Dispute resolution and arbitration clauses","Dissolution and goodwill settlement terms"]'::jsonb,
     999, 1499, false, 172),
    ('business-law', 'Commercial Debt Recovery', 'commercial-debt-recovery',
     'Multi-channel legal recovery for unpaid corporate invoices, bounced cheques, and defaulted trade credit.',
     'Combine demand notices, Section 138 NI Act actions, summary suits, and commercial court mediation for effective B2B recovery.',
     '["B2B invoice and ledger reconciliation","Pre-institution commercial mediation","Section 138 NI Act cheque recovery","IBC Section 8 demand notice evaluation"]'::jsonb,
     '["Evaluating strongest legal recovery lever","Drafting formal legal demand notice","Recovery cost-benefit roadmap"]'::jsonb,
     999, 1499, false, 173),
    ('business-law', 'Regulatory Licensing', 'regulatory-licensing',
     'Legal guidance on commercial registrations, Shop & Establishment, FSSAI, and statutory trade licenses.',
     'Understand mandatory municipal, state, and sector-specific approvals before launching retail, food, logistics, or service operations.',
     '["Trade, FSSAI, and Shop Act rules","Show-cause notice compliance","Multi-state branch licensing","Lease commercial-use verification"]'::jsonb,
     '["Business licensing checklist","Notice response strategy","Lease and zoning compliance check"]'::jsonb,
     899, 1299, false, 174),

    -- 18. NRI LEGAL SERVICES (5 Subcategories)
    ('nri-legal-services', 'NRI Property Management & Eviction', 'nri-property-management-eviction',
     'Protect vacant Indian flats, plots, and inherited land from encroachment or overstaying tenants.',
     'NRIs often discover illegal occupation or unpaid rents years after leasing property. Consult an NRI legal specialist to initiate eviction, injunctions, and asset protection remotely.',
     '["Illegal possession and trespasser eviction","Overstaying tenant recovery","Boundary and title protection","Local court status verification"]'::jsonb,
     '["Online consultation across international time zones","Strategy via Special/General Power of Attorney","Coordinated civil and police remedies"]'::jsonb,
     1499, 1999, true, 180),
    ('nri-legal-services', 'NRI Succession & Probate', 'nri-succession-probate',
     'Obtain succession certificates, letters of administration, and will probate for inherited Indian assets.',
     'Transferring inherited bank accounts, shares, and real estate in India requires formal probate, succession certificates, or legal heir verification.',
     '["Probate of Indian or foreign wills","Succession certificate for bank/shares","Legal heir disputes among overseas siblings","Mutation of inherited property"]'::jsonb,
     '["Verification of will validity in India","Court petition checklist via PoA","Seamless asset transfer guidance"]'::jsonb,
     1499, 1999, false, 181),
    ('nri-legal-services', 'Power of Attorney for India', 'power-of-attorney-india',
     'Drafting and embassy attestation guidance for General and Special Power of Attorney executed abroad.',
     'Execute an enforceable Indian Power of Attorney from abroad with correct embassy/consulate attestation, apostille, and Indian adjudication steps.',
     '["Special PoA for property sale/purchase","PoA for court litigation and divorce","Embassy attestation vs. Apostille rules","Adjudication at Indian Sub-Registrar within 90 days"]'::jsonb,
     '["Custom PoA drafting tailored to transaction","Step-by-step attestation and Indian adjudication guide","Safeguards against PoA misuse"]'::jsonb,
     1099, 1499, false, 182),
    ('nri-legal-services', 'Cross-Border Matrimonial Matters', 'cross-border-matrimonial-matters',
     'Legal assistance for NRIs dealing with Indian divorce, custody, maintenance, or Look Out Circulars.',
     'Coordinate Indian matrimonial petitions, mutual settlements, and travel protection cleanly while residing overseas.',
     '["Mutual divorce without repeated travel","Contesting ex-parte orders in India","Lookout Circular / passport impounding defense","Hague vs. Indian child custody norms"]'::jsonb,
     '["Conflict-of-laws and jurisdiction clarity","Video-conferencing and PoA representation steps","Settlement structuring"]'::jsonb,
     1499, 1999, false, 183),
    ('nri-legal-services', 'NRI Investment & FEMA Compliance', 'nri-investment-fema-compliance',
     'FEMA, NRO/NRE repatriation, and RBI compliance guidance for Indian property sales and business investments.',
     'Ensure property sale proceeds, gifts, and business investments comply with FEMA rules and USD 1 million annual repatriation procedures.',
     '["NRO to NRE repatriation compliance","FEMA restrictions on agricultural land","15CA/15CB and TDS planning on sale","Repatriation of inherited funds"]'::jsonb,
     '["FEMA eligibility and documentation review","Coordination checklist for bank repatriation","Tax and legal alignment"]'::jsonb,
     1499, 1999, false, 184),

    -- SPECIALIST CATEGORIES (7 Services mapped 1-to-1)
    ('high-court-lawyers', 'High Court Litigation Advisory', 'high-court-litigation-advisory',
     'Consultation on High Court writs, criminal appeals, bail petitions, FIR quashing, and civil revisions.',
     'Evaluate maintainability, jurisdiction, and urgent interim relief prospects before State High Courts across India.',
     '["Article 226 writ petitions","High Court bail and quashing","First and second appeals","Contempt petitions"]'::jsonb,
     '["Lower court order scrutiny","Grounds and urgency evaluation","Filing checklist for High Court benches"]'::jsonb,
     1499, 1999, true, 190),
    ('supreme-court-lawyers', 'Supreme Court Appellate Advisory', 'supreme-court-appellate-advisory',
     'Expert case assessment for Supreme Court appeals, SLPs, transfer petitions, and Article 32 writs.',
     'Obtain a candid legal assessment on whether your High Court or Tribunal order raises substantial questions of law fit for Supreme Court intervention.',
     '["SLP evaluation against High Court orders","Matrimonial & civil transfer petitions","Article 32 constitutional petitions","Bail appeals before Supreme Court"]'::jsonb,
     '["Merit and limitation audit of impugned order","Substantial question of law framing","Guidance on AoR filing process"]'::jsonb,
     1999, 2499, true, 191),
    ('nclt-lawyers', 'NCLT Insolvency & Company Disputes', 'nclt-insolvency-company-disputes',
     'Dedicated counsel for IBC Section 7/9/10 petitions, Section 241 shareholder disputes, and NCLAT appeals.',
     'Navigate strict IBC timelines, statutory demand notices, and corporate tribunal filings before NCLT benches.',
     '["Operational/Financial creditor IBC filings","Defending Section 8 demand notices","Shareholder oppression & mismanagement","NCLT restoration of struck-off companies"]'::jsonb,
     '["Threshold and default documentation audit","Drafting Section 8 notice or reply","Strategy before NCLT & NCLAT"]'::jsonb,
     1999, 2499, false, 192),
    ('female-lawyers', 'Female Advocate Consultation', 'female-advocate-consultation',
     'Speak confidentially with experienced female legal professionals for family, workplace, civil, or criminal matters.',
     'Request a consultation with a female advocate for sensitive personal, matrimonial, POSH, domestic violence, or general legal concerns.',
     '["Matrimonial, divorce, and maintenance","Domestic violence and custody support","Workplace POSH complaints","Property, civil, and criminal guidance"]'::jsonb,
     '["Empathetic, confidential consultation","Practical explanation of protective laws","Clear next steps and documentation checklist"]'::jsonb,
     999, 1499, true, 193),
    ('special-leave-petition', 'Special Leave Petition (SLP) Assessment', 'slp-assessment',
     'Detailed legal scrutiny of High Court or Tribunal orders for filing an SLP under Article 136.',
     'Assess limitation (90 days), condonation grounds, and legal errors before investing in a Supreme Court Special Leave Petition.',
     '["Civil and criminal SLP evaluation","Tribunal order challenges","Condonation of delay assessment","Interim stay prospects"]'::jsonb,
     '["Detailed review of impugned judgment","Identification of legal perversity or conflict of law","Synopsis and annexure preparation guide"]'::jsonb,
     1999, 2499, false, 194),
    ('pocso-lawyers', 'POCSO Act Legal Representation', 'pocso-act-representation',
     'Confidential legal counsel for Special Court proceedings, bail, victim support, and trial defense under POCSO.',
     'Receive sensitive, legally rigorous guidance on POCSO Special Court procedures, statutory safeguards, bail standards, and appellate remedies.',
     '["Special Court bail and trial procedure","Victim compensation and protection","Age determination and medical evidence","High Court appeals and suspension"]'::jsonb,
     '["Strictly confidential case evaluation","Procedural and evidentiary safeguard review","Focused Special Court strategy"]'::jsonb,
     1499, 1999, false, 195),
    ('writ-petition-lawyers', 'Writ Petition (Article 226 & 32) Guidance', 'writ-petition-guidance',
     'Constitutional writ advice against unlawful state action, detention, or arbitrary administrative orders.',
     'Determine whether your grievance qualifies for urgent High Court (Article 226) or Supreme Court (Article 32) writ relief.',
     '["Mandamus to compel statutory duty","Certiorari to quash illegal orders","Habeas Corpus for unlawful detention","Quo Warranto & Prohibition writs"]'::jsonb,
     '["Evaluation of alternative remedy bar","Drafting chronology and constitutional grounds","Urgent interim stay assessment"]'::jsonb,
     1499, 1999, false, 196)
) AS v(
  cat_slug, title, slug, short_description, description,
  common_issues, how_we_help, consultation_fee, original_fee,
  is_featured, display_order
)
JOIN public.service_categories c ON c.slug = v.cat_slug
ON CONFLICT (slug) DO NOTHING;

-- Also align the original 12 seeded services with the new category taxonomy where helpful (non-destructive)
UPDATE public.services s
SET category_id = c.id
FROM public.service_categories c
WHERE s.slug = 'property-disputes' AND c.slug = 'property-law' AND s.category_id IS NULL;

-- =========================================================================
-- PART 2: GENERAL HOMEPAGE FAQS (ALL 9 CORE TOPICS)
-- =========================================================================
INSERT INTO public.faqs (category_id, service_id, question, answer, display_order, is_active)
SELECT NULL, NULL, v.question, v.answer, v.display_order, true
FROM (
  VALUES
    (
      'What is an online lawyer consultation on VakilforYou?',
      'An online lawyer consultation connects you directly with an experienced legal professional via phone or video call to discuss your legal problem, evaluate documents, understand your rights, and plan clear next steps without visiting a physical office.',
      1
    ),
    (
      'How do I book a lawyer consultation on VakilforYou?',
      'Select your legal category and specific legal problem, enter your contact details, location, and preferred language, optionally choose an available lawyer, review the consultation fee, and complete secure payment via Razorpay to receive your instant Booking ID.',
      2
    ),
    (
      'What kind of online legal assistance is available?',
      'VakilforYou covers 18 major legal areas—including Property, Criminal, Civil, Family, Divorce, Corporate, Cyber Crime, Intellectual Property, Labour & Employment, Administrative, Tax, Consumer Protection, Environmental, Immigration, Insurance, Startup, Business, and NRI Legal Services—alongside High Court, Supreme Court, NCLT, SLP, POCSO, and Writ specialists.',
      3
    ),
    (
      'Can I choose a specific lawyer or let VakilforYou assign one?',
      'Both options are available. During booking you can select a specific published lawyer profile based on specialization, experience, languages, and consultation fee, or choose automatic assignment so our team matches you with an available legal professional suited to your matter.',
      4
    ),
    (
      'What happens during the consultation process?',
      'At your scheduled time, the assigned legal professional reviews the facts you submitted, answers your questions, explains applicable Indian laws and timelines, and recommends practical remedies—whether pre-litigation notices, negotiation, or court filings.',
      5
    ),
    (
      'How do payments work and is pricing transparent?',
      'Consultation fees are displayed transparently before checkout. Payments are processed securely through Razorpay (supporting UPI, Credit/Debit Cards, and Net Banking), and a booking is confirmed only after server-side signature verification.',
      6
    ),
    (
      'Are my personal details and legal issue kept confidential?',
      'Yes. Client phone numbers, emails, and legal problem descriptions are stored privately with strict access controls and are never exposed publicly. Only authorized coordinators and your assigned legal professional review your case details.',
      7
    ),
    (
      'Can I consult a lawyer in my preferred regional language?',
      'Yes. During booking you can specify your preferred language—such as English, Hindi, Marathi, Tamil, Telugu, Kannada, Bengali, Gujarati, Punjabi, or Malayalam—so you can discuss your legal issue comfortably.',
      8
    )
) AS v(question, answer, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.faqs WHERE category_id IS NULL AND service_id IS NULL AND question = v.question
);

-- =========================================================================
-- PART 3: CATEGORY FAQS FOR ALL 18 MAIN CATEGORIES + KEY SPECIALIST CATEGORIES
-- =========================================================================
INSERT INTO public.faqs (category_id, service_id, question, answer, display_order, is_active)
SELECT c.id, NULL, v.question, v.answer, v.display_order, true
FROM (
  VALUES
    ('property-law', 'What documents should I keep ready for a property law consultation?', 'Keep copies of your sale deed, allotment letter or Builder-Buyer Agreement, encumbrance certificate, mutation extract, tax receipts, and any legal notices or builder emails ready for review.', 1),
    ('property-law', 'Can I consult a property lawyer before buying a flat or plot?', 'Yes. A pre-purchase title verification consultation helps identify pending litigation, bank mortgages, or missing title links before you commit substantial funds.', 2),

    ('criminal-law', 'Can I seek anticipatory bail consultation before an FIR is registered?', 'Yes. If you receive a police call or apprehend arrest in a disputed complaint, a criminal lawyer can advise on pre-arrest protections and notice compliance.', 1),
    ('criminal-law', 'Can a settled or civil-nature FIR be quashed?', 'In appropriate cases where the dispute is predominantly civil or amicably settled between parties, a petition may be filed before the High Court for quashing.', 2),

    ('civil-law', 'What is the difference between a summary suit and an ordinary money recovery suit?', 'Summary suits under Order XXXVII CPC apply to written contracts, bills, or cheques and follow a faster procedure where the defendant must seek leave to defend.', 1),
    ('civil-law', 'How quickly can a temporary civil injunction be sought?', 'In urgent matters involving imminent dispossession or asset transfer, an injunction application can be moved alongside the civil suit with supporting documentary proof.', 2),

    ('family-law', 'How do Indian courts decide child custody?', 'Courts focus primarily on the welfare and best interests of the child, evaluating stability, schooling, emotional bond, and caregiving capacity.', 1),
    ('family-law', 'Can family property disputes be resolved without prolonged court trials?', 'Yes. Mediation and registered Family Settlement Deeds often resolve inheritance and partition conflicts faster and with lower legal cost.', 2),

    ('divorce-law', 'How long does a mutual consent divorce take in India?', 'Mutual consent divorce involves a first and second motion; in qualifying cases where reconciliation is impossible, courts may consider waiving the 6-month cooling-off period.', 1),
    ('divorce-law', 'Can an NRI pursue mutual divorce without frequent travel to India?', 'Yes, subject to court approval, spouses residing abroad may be represented through a valid Power of Attorney and appear via video conferencing where permitted.', 2),

    ('corporate-law', 'When should a company consult a corporate lawyer for shareholder disputes?', 'Early legal advice is vital at the first sign of board deadlock, share transfer conflict, or minority oppression under Sections 241–242 of the Companies Act.', 1),
    ('corporate-law', 'Why is commercial contract vetting important before signing?', 'Contract vetting spots uncapped indemnities, unfavourable jurisdiction, IP ownership transfer, and auto-renewal traps before your company assumes liability.', 2),

    ('cyber-crime', 'What should I do immediately after UPI or online banking fraud?', 'Report the transaction immediately on 1930 or cybercrime.gov.in, notify your bank in writing with UTR details, and consult a cyber crime lawyer for lien and recovery steps.', 1),
    ('cyber-crime', 'Can a frozen bank account due to a cyber lien be unfrozen?', 'Yes. By identifying the originating cyber complaint, submitting legitimate transaction proof, and seeking a Cyber Cell NOC or Magistrate release order, accounts can be unfrozen.', 2),

    ('intellectual-property', 'What happens if the Trademark Registry raises an objection?', 'An examination report under Section 9 or 11 requires a timely legal reply within 30 days citing distinctiveness, prior adoption, or dissimilarities to prevent abandonment.', 1),
    ('intellectual-property', 'Do I need registration before sending an IP infringement notice?', 'While registered trademarks provide stronger statutory rights, prior users of a brand or original copyright owners can also enforce rights through passing-off and infringement notices.', 2),

    ('labour-employment', 'Are non-compete clauses after leaving a job enforceable in India?', 'Under Section 27 of the Indian Contract Act, post-termination restraints on livelihood are generally restricted, though confidentiality and non-solicitation obligations are evaluated closely.', 1),
    ('labour-employment', 'What can I do if my employer withholds salary or full-and-final settlement?', 'You can issue an advocate demand notice and pursue statutory remedies before the Labour Commissioner, Controlling Authority (for gratuity), or Civil Court.', 2),

    ('administrative-law', 'Where are Central Government employee service disputes filed?', 'Most Central Government service matters fall under the jurisdiction of the Central Administrative Tribunal (CAT), followed by writ review before the High Court.', 1),
    ('administrative-law', 'Can an arbitrary public tender rejection or blacklisting be challenged?', 'Yes. Arbitrary disqualification or blacklisting without a proper show-cause notice and hearing can be challenged through High Court writ petitions.', 2),

    ('tax-law', 'What should I check first upon receiving an Income Tax or GST notice?', 'Verify the section invoked, statutory limitation period, DIN/portal authenticity, and exact response due date before filing any factual reply.', 1),
    ('tax-law', 'Can I appeal a GST or Income Tax assessment order?', 'Yes. Statutory appeals lie before CIT(A)/ITAT for income tax and the Appellate Authority/Tribunal for GST within prescribed limitation timelines.', 2),

    ('consumer-protection', 'Do I need a lawyer to file a consumer complaint?', 'While consumers can file on E-Jagriti themselves, consulting a consumer lawyer ensures accurate jurisdiction, legal notice compliance, and stronger compensation pleadings.', 1),
    ('consumer-protection', 'What relief can a Consumer Commission grant?', 'Consumer Commissions can order replacement, full refund with interest, removal of service defects, and compensation for harassment and litigation costs.', 2),

    ('environmental-law', 'How should a business respond to a Pollution Control Board show-cause notice?', 'Audit the alleged violation immediately, compile compliance certificates and monitoring reports, and file a timely legal reply to prevent closure or heavy compensation.', 1),
    ('environmental-law', 'What matters can be taken to the National Green Tribunal (NGT)?', 'The NGT handles substantial environmental questions and statutory appeals under the Water, Air, Environment Protection, and Forest Conservation Acts.', 2),

    ('immigration-law', 'Can a visa refusal be challenged or re-applied?', 'Depending on the destination country and refusal ground, you can submit a stronger re-application addressing specific evidentiary gaps or pursue administrative review where available.', 1),
    ('immigration-law', 'How can foreign nationals resolve FRRO overstay or exit permit delays?', 'Prompt representation before the FRRO with valid medical, flight, or legal explanations helps regularize status and obtain an exit permit.', 2),

    ('insurance-law', 'What options exist if my health or life insurance claim is rejected?', 'You can escalate to the insurer’s Grievance Redressal Officer and then approach the Insurance Ombudsman or Consumer Commission with medical and policy records.', 1),
    ('insurance-law', 'Can claim rejection for an undisclosed pre-existing condition be contested?', 'Yes, particularly when the alleged condition is unrelated to the hospitalization or beyond statutory look-back and moratorium periods.', 2),

    ('startup-law', 'When should founders sign a Founders Agreement?', 'Ideally before incorporation or fundraising, clearly defining equity vesting, cliff periods, roles, IP assignment, and exit buyout terms.', 1),
    ('startup-law', 'Why should startups review investor term sheets with a lawyer?', 'Term sheets set key economic and control terms—including liquidation preference, anti-dilution, and veto rights—that govern the final investment agreements.', 2),

    ('business-law', 'How does the MSMED Act help small businesses recover unpaid invoices?', 'Registered micro and small enterprises can claim delayed payment recovery plus statutory compound interest through MSEFC conciliation and arbitration.', 1),
    ('business-law', 'What is the advantage of a customized vendor or client contract?', 'Tailored contracts eliminate vague payment terms, cap liability exposure, safeguard intellectual property, and specify fast dispute resolution.', 2),

    ('nri-legal-services', 'Can an NRI pursue property or succession cases in India without travelling?', 'Yes. By executing a properly attested Power of Attorney and coordinating via online consultations, NRIs can manage most civil, property, and succession steps remotely.', 1),
    ('nri-legal-services', 'How is an overseas Power of Attorney made valid in India?', 'A PoA signed abroad must be notarized and attested by the Indian Embassy/Consulate (or apostilled where applicable) and adjudicated in India within the statutory timeframe.', 2),

    ('high-court-lawyers', 'When should I approach a High Court lawyer?', 'Approach a High Court advocate for Article 226 writ petitions, anticipatory/regular bail after Sessions rejection, FIR quashing, and civil or criminal appeals.', 1),
    ('supreme-court-lawyers', 'What is the usual time limit for filing a Special Leave Petition (SLP)?', 'The standard limitation period for filing an SLP under Article 136 is generally 90 days from the date of the High Court judgment, subject to exclusions and condonation rules.', 1),
    ('nclt-lawyers', 'What is a Section 8 demand notice under the IBC?', 'Before an operational creditor files an insolvency petition at NCLT, a statutory 10-day demand notice under Section 8 IBC must be served on the corporate debtor.', 1),
    ('female-lawyers', 'Can I specifically request a female lawyer during booking?', 'Yes. You can browse Female Lawyers or select a female advocate profile directly during Step 4 of the consultation booking process.', 1),
    ('special-leave-petition', 'Does the Supreme Court admit every Special Leave Petition?', 'No. Article 136 relief is discretionary and typically entertained where a substantial question of law or grave miscarriage of justice is shown.', 1),
    ('pocso-lawyers', 'Are POCSO proceedings kept confidential?', 'Yes. The POCSO Act mandates strict identity protection and child-friendly Special Court procedures throughout investigation and trial.', 1),
    ('writ-petition-lawyers', 'What is the difference between Article 226 and Article 32 writ petitions?', 'Article 226 empowers High Courts to issue writs for fundamental as well as other legal rights, whereas Article 32 allows direct approach to the Supreme Court for fundamental rights.', 1)
) AS v(cat_slug, question, answer, display_order)
JOIN public.service_categories c ON c.slug = v.cat_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.faqs f WHERE f.category_id = c.id AND f.question = v.question
);


-- VakilforYou Legal Services Platform
-- Migration 007: Grant PostgreSQL Schema & Table Privileges for Supabase Roles
-- Note: Row Level Security (RLS) policies on every table still strictly enforce row-level privacy.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

-- Public catalog & site settings (RLS filters to active/published rows)
GRANT SELECT ON
  public.service_categories,
  public.services,
  public.lawyers,
  public.testimonials,
  public.faqs,
  public.website_settings
TO anon, authenticated;

-- Authenticated user own-row access (RLS filters to auth.uid() = id / user_id)
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.bookings, public.payments TO authenticated;

-- Public & authenticated enquiry submission (RLS allows INSERT, restricts SELECT/UPDATE/DELETE to admin)
GRANT INSERT ON public.enquiries TO anon, authenticated;

-- Admin-authenticated mutations through Supabase Auth JWT (RLS enforces public.is_admin())
GRANT INSERT, UPDATE, DELETE ON
  public.service_categories,
  public.services,
  public.lawyers,
  public.bookings,
  public.payments,
  public.enquiries,
  public.testimonials,
  public.faqs,
  public.website_settings
TO authenticated;
