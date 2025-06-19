-- CORRECTED Fix for Admin-Only Table Access in Supabase
-- This script fixes the RLS policies with proper PostgreSQL syntax

-- =====================================================
-- CORRECTED RLS POLICIES FOR ADMIN ACCESS
-- =====================================================

-- Upload logs - only admin email can access (all operations)
DROP POLICY IF EXISTS "Admin access upload_logs" ON upload_logs;
CREATE POLICY "Admin access upload_logs" ON upload_logs
    FOR ALL USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Admin actions log - only admin email can access (all operations)
DROP POLICY IF EXISTS "Admin access admin_actions_log" ON admin_actions_log;
CREATE POLICY "Admin access admin_actions_log" ON admin_actions_log
    FOR ALL USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Breaks - separate policies for read and write
-- Public can read breaks
DROP POLICY IF EXISTS "Public read breaks" ON breaks;
CREATE POLICY "Public read breaks" ON breaks
    FOR SELECT USING (true);

-- Only admin can insert breaks
DROP POLICY IF EXISTS "Admin insert breaks" ON breaks;
CREATE POLICY "Admin insert breaks" ON breaks
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can update breaks
DROP POLICY IF EXISTS "Admin update breaks" ON breaks;
CREATE POLICY "Admin update breaks" ON breaks
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can delete breaks
DROP POLICY IF EXISTS "Admin delete breaks" ON breaks;
CREATE POLICY "Admin delete breaks" ON breaks
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skill up levels - separate policies for read and write
-- Public can read skill up levels
DROP POLICY IF EXISTS "Public read skill_up_levels" ON skill_up_levels;
CREATE POLICY "Public read skill_up_levels" ON skill_up_levels
    FOR SELECT USING (true);

-- Only admin can insert skill up levels
DROP POLICY IF EXISTS "Admin insert skill_up_levels" ON skill_up_levels;
CREATE POLICY "Admin insert skill_up_levels" ON skill_up_levels
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can update skill up levels
DROP POLICY IF EXISTS "Admin update skill_up_levels" ON skill_up_levels;
CREATE POLICY "Admin update skill_up_levels" ON skill_up_levels
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can delete skill up levels
DROP POLICY IF EXISTS "Admin delete skill_up_levels" ON skill_up_levels;
CREATE POLICY "Admin delete skill_up_levels" ON skill_up_levels
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skillup pillars - separate policies for read and write
-- Public can read skillup pillars
DROP POLICY IF EXISTS "Public read skillup_pillars" ON skillup_pillars;
CREATE POLICY "Public read skillup_pillars" ON skillup_pillars
    FOR SELECT USING (true);

-- Only admin can insert skillup pillars
DROP POLICY IF EXISTS "Admin insert skillup_pillars" ON skillup_pillars;
CREATE POLICY "Admin insert skillup_pillars" ON skillup_pillars
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can update skillup pillars
DROP POLICY IF EXISTS "Admin update skillup_pillars" ON skillup_pillars;
CREATE POLICY "Admin update skillup_pillars" ON skillup_pillars
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can delete skillup pillars
DROP POLICY IF EXISTS "Admin delete skillup_pillars" ON skillup_pillars;
CREATE POLICY "Admin delete skillup_pillars" ON skillup_pillars
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skillup sub pillars - separate policies for read and write
-- Public can read skillup sub pillars
DROP POLICY IF EXISTS "Public read skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Public read skillup_sub_pillars" ON skillup_sub_pillars
    FOR SELECT USING (true);

-- Only admin can insert skillup sub pillars
DROP POLICY IF EXISTS "Admin insert skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Admin insert skillup_sub_pillars" ON skillup_sub_pillars
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can update skillup sub pillars
DROP POLICY IF EXISTS "Admin update skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Admin update skillup_sub_pillars" ON skillup_sub_pillars
    FOR UPDATE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Only admin can delete skillup sub pillars
DROP POLICY IF EXISTS "Admin delete skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Admin delete skillup_sub_pillars" ON skillup_sub_pillars
    FOR DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- =====================================================
-- VERIFY ADMIN SETUP
-- =====================================================

-- Check if admin user exists and has correct role
SELECT 
    u.email,
    p.role,
    p.created_at
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
WHERE u.email = 'mark@markxquadros.com';

-- =====================================================
-- INSTRUCTIONS
-- =====================================================

/*
CORRECTED ADMIN SETUP:

1. Make sure you've created the admin user in Supabase:
   - Email: mark@markxquadros.com
   - Password: Kn0wledge@289!!

2. Run this corrected script in Supabase SQL Editor

3. Test admin access:
   - Login to your app as admin
   - Try uploading a CSV file
   - Check admin tables in Supabase dashboard

ADMIN-ONLY TABLES (Full access):
- upload_logs
- admin_actions_log

ADMIN-WRITE TABLES (Admin write, public read):
- breaks
- skillup_pillars
- skillup_sub_pillars
- skill_up_levels

The syntax error has been fixed by using separate policies for each operation type.
*/ 