-- Fix for Admin-Only Table Access in Supabase
-- This script corrects the RLS policies to properly check admin access

-- =====================================================
-- CORRECTED RLS POLICIES FOR ADMIN ACCESS
-- =====================================================

-- Method 1: Using email-based admin check (simpler and more reliable)
-- This checks if the authenticated user's email matches the admin email

-- Upload logs - only admin email can access
DROP POLICY IF EXISTS "Admin access upload_logs" ON upload_logs;
CREATE POLICY "Admin access upload_logs" ON upload_logs
    FOR ALL USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Admin actions log - only admin email can access  
DROP POLICY IF EXISTS "Admin access admin_actions_log" ON admin_actions_log;
CREATE POLICY "Admin access admin_actions_log" ON admin_actions_log
    FOR ALL USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Breaks - public read, admin write (using email check)
DROP POLICY IF EXISTS "Admin write breaks" ON breaks;
CREATE POLICY "Admin write breaks" ON breaks
    FOR INSERT, UPDATE, DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skill up levels - public read, admin write
DROP POLICY IF EXISTS "Admin write skill_up_levels" ON skill_up_levels;
CREATE POLICY "Admin write skill_up_levels" ON skill_up_levels
    FOR INSERT, UPDATE, DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skillup pillars - public read, admin write
DROP POLICY IF EXISTS "Admin write skillup_pillars" ON skillup_pillars;
CREATE POLICY "Admin write skillup_pillars" ON skillup_pillars
    FOR INSERT, UPDATE, DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- Skillup sub pillars - public read, admin write
DROP POLICY IF EXISTS "Admin write skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Admin write skillup_sub_pillars" ON skillup_sub_pillars
    FOR INSERT, UPDATE, DELETE USING (
        auth.jwt() ->> 'email' = 'mark@markxquadros.com'
    );

-- =====================================================
-- ALTERNATIVE METHOD: Using profiles table role check
-- =====================================================

-- If you prefer to use the profiles table role system, use these instead:
-- (Comment out the email-based policies above and uncomment these)

/*
-- Upload logs - only users with admin role can access
DROP POLICY IF EXISTS "Admin access upload_logs" ON upload_logs;
CREATE POLICY "Admin access upload_logs" ON upload_logs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Admin actions log - only users with admin role can access
DROP POLICY IF EXISTS "Admin access admin_actions_log" ON admin_actions_log;
CREATE POLICY "Admin access admin_actions_log" ON admin_actions_log
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Breaks - public read, admin role write
DROP POLICY IF EXISTS "Admin write breaks" ON breaks;
CREATE POLICY "Admin write breaks" ON breaks
    FOR INSERT, UPDATE, DELETE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Skill up levels - public read, admin role write
DROP POLICY IF EXISTS "Admin write skill_up_levels" ON skill_up_levels;
CREATE POLICY "Admin write skill_up_levels" ON skill_up_levels
    FOR INSERT, UPDATE, DELETE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Skillup pillars - public read, admin role write
DROP POLICY IF EXISTS "Admin write skillup_pillars" ON skillup_pillars;
CREATE POLICY "Admin write skillup_pillars" ON skillup_pillars
    FOR INSERT, UPDATE, DELETE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Skillup sub pillars - public read, admin role write
DROP POLICY IF EXISTS "Admin write skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Admin write skillup_sub_pillars" ON skillup_sub_pillars
    FOR INSERT, UPDATE, DELETE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );
*/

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
-- TEST ADMIN ACCESS (Run these as admin user)
-- =====================================================

-- These queries should work when logged in as admin:
-- SELECT * FROM upload_logs;
-- SELECT * FROM admin_actions_log;
-- INSERT INTO breaks (title, duration, break_type) VALUES ('Test Break', 5, 'Mindfulness');

-- =====================================================
-- INSTRUCTIONS
-- =====================================================

/*
TO APPLY THIS FIX:

1. Make sure you've created the admin user in Supabase:
   - Email: mark@markxquadros.com
   - Password: Kn0wledge@289!!

2. Run this script in Supabase SQL Editor

3. Test admin access:
   - Login to your app as admin
   - Try uploading a CSV file
   - Check if you can see data in admin tables

4. Verify in Supabase Dashboard:
   - Go to Table Editor
   - You should see all tables
   - Admin-only tables will show data when you're authenticated as admin
   - Regular users won't see admin-only table data

ADMIN-ONLY TABLES:
- upload_logs (CSV upload history)
- admin_actions_log (Admin audit trail)

ADMIN-WRITE TABLES:
- breaks (Admin can add/edit, users can read)
- skillup_pillars (Admin can add/edit, users can read)
- skillup_sub_pillars (Admin can add/edit, users can read)
- skill_up_levels (Admin can add/edit, users can read)

USER-ONLY TABLES:
- user_breaks (Users can only see their own data)
- daytime (Users can only see their own data)
- daily_goals (Users can only see their own data)
- user_skillup_progress (Users can only see their own data)
*/ 