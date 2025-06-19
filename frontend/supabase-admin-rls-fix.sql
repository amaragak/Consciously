-- Fix RLS policies for admin-only access to CSV-related tables
-- This ensures only the admin can modify tables used by CSV uploads

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Admin full access to upload_logs" ON upload_logs;
DROP POLICY IF EXISTS "Admin full access to admin_actions_log" ON admin_actions_log;
DROP POLICY IF EXISTS "Admin write access to breaks" ON breaks;
DROP POLICY IF EXISTS "Admin write access to skillup_pillars" ON skillup_pillars;
DROP POLICY IF EXISTS "Admin write access to skillup_sub_pillars" ON skillup_sub_pillars;
DROP POLICY IF EXISTS "Admin write access to skill_up_levels" ON skill_up_levels;
DROP POLICY IF EXISTS "Public read access to breaks" ON breaks;
DROP POLICY IF EXISTS "Public read access to skillup_pillars" ON skillup_pillars;
DROP POLICY IF EXISTS "Public read access to skillup_sub_pillars" ON skillup_sub_pillars;
DROP POLICY IF EXISTS "Public read access to skill_up_levels" ON skill_up_levels;

-- Admin-only tables (upload_logs, admin_actions_log)
-- Only admin can SELECT, INSERT, UPDATE, DELETE

-- Upload logs - Admin only
CREATE POLICY "Admin only select upload_logs" ON upload_logs
    FOR SELECT USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only insert upload_logs" ON upload_logs
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only update upload_logs" ON upload_logs
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only delete upload_logs" ON upload_logs
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Admin actions log - Admin only
CREATE POLICY "Admin only select admin_actions_log" ON admin_actions_log
    FOR SELECT USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only insert admin_actions_log" ON admin_actions_log
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only update admin_actions_log" ON admin_actions_log
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only delete admin_actions_log" ON admin_actions_log
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- CSV-related tables (breaks, skillup_pillars, skillup_sub_pillars, skill_up_levels)
-- Public can read, only admin can write

-- Breaks table
CREATE POLICY "Public read breaks" ON breaks
    FOR SELECT USING (true);

CREATE POLICY "Admin only insert breaks" ON breaks
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only update breaks" ON breaks
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only delete breaks" ON breaks
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skillup pillars table
CREATE POLICY "Public read skillup_pillars" ON skillup_pillars
    FOR SELECT USING (true);

CREATE POLICY "Admin only insert skillup_pillars" ON skillup_pillars
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only update skillup_pillars" ON skillup_pillars
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only delete skillup_pillars" ON skillup_pillars
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skillup sub-pillars table
CREATE POLICY "Public read skillup_sub_pillars" ON skillup_sub_pillars
    FOR SELECT USING (true);

CREATE POLICY "Admin only insert skillup_sub_pillars" ON skillup_sub_pillars
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only update skillup_sub_pillars" ON skillup_sub_pillars
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only delete skillup_sub_pillars" ON skillup_sub_pillars
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skill up levels table
CREATE POLICY "Public read skill_up_levels" ON skill_up_levels
    FOR SELECT USING (true);

CREATE POLICY "Admin only insert skill_up_levels" ON skill_up_levels
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only update skill_up_levels" ON skill_up_levels
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

CREATE POLICY "Admin only delete skill_up_levels" ON skill_up_levels
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Ensure RLS is enabled on all these tables
ALTER TABLE upload_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_actions_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE breaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE skillup_pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE skillup_sub_pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_up_levels ENABLE ROW LEVEL SECURITY;

-- Grant necessary permissions to authenticated users for reading public tables
GRANT SELECT ON breaks TO authenticated;
GRANT SELECT ON skillup_pillars TO authenticated;
GRANT SELECT ON skillup_sub_pillars TO authenticated;
GRANT SELECT ON skill_up_levels TO authenticated;

-- Grant full permissions to service_role (for admin operations)
GRANT ALL ON upload_logs TO service_role;
GRANT ALL ON admin_actions_log TO service_role;
GRANT ALL ON breaks TO service_role;
GRANT ALL ON skillup_pillars TO service_role;
GRANT ALL ON skillup_sub_pillars TO service_role;
GRANT ALL ON skill_up_levels TO service_role; 