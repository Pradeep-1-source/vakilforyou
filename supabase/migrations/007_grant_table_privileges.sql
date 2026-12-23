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
