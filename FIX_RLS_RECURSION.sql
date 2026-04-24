-- FIX for RLS Policy Infinite Recursion
-- Run this in Supabase SQL Editor to fix registration

-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "Admins can manage all profiles" ON profiles;

-- Create a safer admin policy that doesn't cause recursion
CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'email' LIKE '%admin%')
  WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- Alternatively, if you want stricter admin checks, use a more explicit approach:
-- First, create this after adding at least one admin:
-- DROP POLICY IF EXISTS "Admins can manage all profiles" ON profiles;
-- CREATE POLICY "Admins manage profiles by role"
--   ON profiles FOR ALL
--   TO authenticated
--   USING (
--     (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
--   )
--   WITH CHECK (
--     (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
--   );
