# VakilforYou — All Problem One Solution

Production-ready legal services & consultation booking platform built with **Next.js 16 (App Router + TypeScript)**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage, RLS)**, and **Razorpay Checkout + Webhook Verification**.

## Environment Variables

Copy `.env.example` to `.env.local` and configure the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret

NEXT_PUBLIC_APP_URL=http://localhost:3000
BOOKING_TOKEN_SECRET=replace-with-a-long-random-32-char-secret
```

## Database Setup (Supabase)

Run the SQL files in `supabase/migrations/` in order in the Supabase SQL Editor:

1. `supabase/migrations/001_initial_schema.sql` — Creates all 10 tables (`profiles`, `service_categories`, `services`, `lawyers`, `bookings`, `payments`, `enquiries`, `testimonials`, `faqs`, `website_settings`), constraints, indexes, and auth triggers.
2. `supabase/migrations/002_rls_policies.sql` — Enables Row Level Security on all tables, prevents role self-escalation, protects confidential customer bookings/payments/enquiries, and provisions public-read/admin-write storage buckets (`service-images`, `lawyer-images`, `site-assets`).
3. `supabase/migrations/003_seed_data.sql` — Seeds initial website settings, starter categories/services, and general FAQs.
4. `supabase/migrations/004_extend_schema_and_categories.sql` — Extends `service_categories` (type, common issues, assistance info, image, SEO metadata), `services` (nullable consultation pricing), `faqs` (`category_id`), `bookings` (`country`), and creates the `category-images` storage bucket.
5. `supabase/migrations/005_seed_categories.sql` — Idempotently seeds all 18 main practice categories + 7 specialist categories.
6. `supabase/migrations/006_seed_subcategories_and_faqs.sql` — Idempotently seeds subcategories across all categories plus general and category-level FAQs (no fake lawyers, payments, customers, or testimonials).

## Creating the First Admin User

1. Sign up via `/login` (or create a user in Supabase Authentication).
2. Run this SQL in Supabase SQL Editor to grant admin access:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin@example.com';
```

3. Sign in at `/admin/login` to access `/admin`.

## Razorpay Webhook Setup

Configure a Razorpay Webhook pointing to:

```text
https://your-domain.com/api/webhooks/razorpay
```

Subscribe to events: `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`, and set the matching `RAZORPAY_WEBHOOK_SECRET`.

## Development & Production Commands

```bash
npm install
npm run dev
npm run build
npm run start
```
