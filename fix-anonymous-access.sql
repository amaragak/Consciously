-- Fix RLS permissions to allow anonymous access to breaks table
-- This is needed for the Chrome extension to access breaks without authentication

-- Grant SELECT permissions to anonymous users (anon role) for public tables
GRANT SELECT ON breaks TO anon;
GRANT SELECT ON skillup_pillars TO anon;
GRANT SELECT ON skillup_sub_pillars TO anon;
GRANT SELECT ON skill_up_levels TO anon;

-- Also grant USAGE on the public schema to anon role
GRANT USAGE ON SCHEMA public TO anon;

-- Verify the policies are correct (they should already exist)
-- These policies allow public read access
-- CREATE POLICY "Public read breaks" ON breaks FOR SELECT USING (true);
-- CREATE POLICY "Public read skillup_pillars" ON skillup_pillars FOR SELECT USING (true);
-- CREATE POLICY "Public read skillup_sub_pillars" ON skillup_sub_pillars FOR SELECT USING (true);
-- CREATE POLICY "Public read skill_up_levels" ON skill_up_levels FOR SELECT USING (true); 