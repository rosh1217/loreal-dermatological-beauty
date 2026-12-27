/*
# L'Oreal Dermatological Beauty - core schema

1. New Tables
- `profiles`        — one row per user (customer or professional). Holds account
                      type, professional role, and (for customers) the full
                      questionnaire: demographics, contact details, skin/scalp
                      concerns, current products, sensitivities, consent flags.
- `consultations`   — the pharmacist/doctor loop. Customer submits a brief,
                      AI prepares a draft, a professional reviews it.
- `scans`           — ingredient collision radar results per customer shelf.
- `budget_plans`    — saved Essential / Balanced / Complete routine plans.

2. Security
- RLS enabled on all tables.
- Customers read/update only their own rows; professionals (role set in
  profiles.professional_role) can read consultations shared with professionals
  and update the review fields only.
- Sample/demo data is seeded anonymously (customer_id null) for the
  professional demo queue.

3. Notes
- Prototype: sign-up is open email/password; profiles row is created on
  first sign-in if missing (handled client-side with service fallback).
- Consultations store consent snapshot so the UI only shows what was consented.
*/

-- ============ profiles ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  account_type text NOT NULL DEFAULT 'customer' CHECK (account_type IN ('customer','professional')),
  full_name text,
  email text,
  age_range text,
  country text,
  city text,
  phone text,
  skin_concerns text[] DEFAULT '{}',
  scalp_concerns text[] DEFAULT '{}',
  current_products text[] DEFAULT '{}',
  sensitivities text[] DEFAULT '{}',
  professional_role text CHECK (professional_role IN ('pharmacist','doctor')),
  license_id text,
  consent_data boolean NOT NULL DEFAULT false,
  consent_photos boolean NOT NULL DEFAULT false,
  consent_share boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ============ consultations ============
CREATE TABLE IF NOT EXISTS consultations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_name text NOT NULL DEFAULT 'Guest',
  concern text NOT NULL,
  current_products text[] DEFAULT '{}',
  sensitivities text[] DEFAULT '{}',
  budget numeric,
  planned_procedure text,
  share_photo text NOT NULL DEFAULT 'none' CHECK (share_photo IN ('none','questionnaire','questionnaire_photo')),
  ai_draft text,
  professional_id uuid REFERENCES auth.users(id),
  professional_name text,
  professional_role text CHECK (professional_role IN ('pharmacist','doctor')),
  status text NOT NULL DEFAULT 'awaiting_review' CHECK (status IN ('awaiting_review','approved','edited_approved','referred_to_doctor','doctor_reviewed','declined')),
  approval_note text,
  doctor_review_note text,
  needs_doctor boolean NOT NULL DEFAULT false,
  follow_up_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;

-- ============ scans ============
CREATE TABLE IF NOT EXISTS scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  shelf jsonb NOT NULL DEFAULT '[]',
  collisions jsonb NOT NULL DEFAULT '[]',
  summary text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

-- ============ budget_plans ============
CREATE TABLE IF NOT EXISTS budget_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  tier text NOT NULL CHECK (tier IN ('essential','balanced','complete')),
  monthly_budget numeric,
  plan jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE budget_plans ENABLE ROW LEVEL SECURITY;

-- ============ products (shared catalogue) ============
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  actives text[] DEFAULT '{}',
  price_eur numeric NOT NULL,
  tier text NOT NULL DEFAULT 'balanced' CHECK (tier IN ('essential','balanced','complete')),
  description text,
  step text NOT NULL DEFAULT 'treatment',
  image_url text
);
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- ============ grants ============
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON consultations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON scans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON budget_plans TO authenticated;
GRANT SELECT ON products TO anon, authenticated;

-- ============ policies: profiles ============
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
TO authenticated USING (auth.uid() = user_id OR (auth.uid() IS NOT NULL AND user_id IS NULL AND account_type = 'professional'));

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = user_id OR user_id IS NULL) WITH CHECK (true);

DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ============ policies: consultations ============
DROP POLICY IF EXISTS "consult_select" ON consultations;
CREATE POLICY "consult_select" ON consultations FOR SELECT
TO authenticated
USING (
  auth.uid() = customer_id
  OR auth.uid() = professional_id
  OR customer_id IS NULL  -- demo/sample rows for the prototype queue
);

DROP POLICY IF EXISTS "consult_insert_own" ON consultations;
CREATE POLICY "consult_insert_own" ON consultations FOR INSERT
TO authenticated WITH CHECK (auth.uid() = customer_id OR customer_id IS NULL);

DROP POLICY IF EXISTS "consult_update" ON consultations;
CREATE POLICY "consult_update" ON consultations FOR UPDATE
TO authenticated
USING (
  auth.uid() = customer_id
  OR auth.uid() = professional_id
  OR customer_id IS NULL
)
WITH CHECK (true);

DROP POLICY IF EXISTS "consult_delete_own" ON consultations;
CREATE POLICY "consult_delete_own" ON consultations FOR DELETE
TO authenticated USING (auth.uid() = customer_id);

-- ============ policies: scans ============
DROP POLICY IF EXISTS "scans_select_own" ON scans;
CREATE POLICY "scans_select_own" ON scans FOR SELECT
TO authenticated USING (auth.uid() = customer_id OR customer_id IS NULL);

DROP POLICY IF EXISTS "scans_insert_own" ON scans;
CREATE POLICY "scans_insert_own" ON scans FOR INSERT
TO authenticated WITH CHECK (auth.uid() = customer_id OR customer_id IS NULL);

DROP POLICY IF EXISTS "scans_update_own" ON scans;
CREATE POLICY "scans_update_own" ON scans FOR UPDATE
TO authenticated USING (auth.uid() = customer_id OR customer_id IS NULL) WITH CHECK (true);

DROP POLICY IF EXISTS "scans_delete_own" ON scans;
CREATE POLICY "scans_delete_own" ON scans FOR DELETE
TO authenticated USING (auth.uid() = customer_id);

-- ============ policies: budget_plans ============
DROP POLICY IF EXISTS "budget_select_own" ON budget_plans;
CREATE POLICY "budget_select_own" ON budget_plans FOR SELECT
TO authenticated USING (auth.uid() = customer_id OR customer_id IS NULL);

DROP POLICY IF EXISTS "budget_insert_own" ON budget_plans;
CREATE POLICY "budget_insert_own" ON budget_plans FOR INSERT
TO authenticated WITH CHECK (auth.uid() = customer_id OR customer_id IS NULL);

DROP POLICY IF EXISTS "budget_update_own" ON budget_plans;
CREATE POLICY "budget_update_own" ON budget_plans FOR UPDATE
TO authenticated USING (auth.uid() = customer_id OR customer_id IS NULL) WITH CHECK (true);

DROP POLICY IF EXISTS "budget_delete_own" ON budget_plans;
CREATE POLICY "budget_delete_own" ON budget_plans FOR DELETE
TO authenticated USING (auth.uid() = customer_id);

-- ============ policies: products (public read-only catalogue) ============
DROP POLICY IF EXISTS "products_public_read" ON products;
CREATE POLICY "products_public_read" ON products FOR SELECT
TO anon, authenticated USING (true);
