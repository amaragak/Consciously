-- Complete Supabase Schema for Consciously App
-- This file contains all tables, functions, triggers, and policies needed for the application

-- =====================================================
-- 1. MAIN APPLICATION TABLES
-- =====================================================

-- Upload Logs Table
-- Purpose: Stores metadata about uploaded CSVs and tracks import history for break and skill up data
CREATE TABLE IF NOT EXISTS upload_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_name TEXT NOT NULL,
    uploaded_by UUID NOT NULL REFERENCES auth.users(id),
    upload_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
    log_details TEXT
);

-- Admin Actions Log Table  
-- Purpose: Tracks all manual actions taken by admins in the Admin panel, for audit or rollback purposes
CREATE TABLE IF NOT EXISTS admin_actions_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES auth.users(id),
    action_type TEXT NOT NULL,
    target_id UUID,
    target_table TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    details TEXT
);

-- Skill Up Pillars Table
-- Purpose: Main category or domain the user is mastering
CREATE TABLE IF NOT EXISTS skillup_pillars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT
);

-- Skill Up Sub Pillars Table
-- Purpose: Sub-categories or tracks under a pillar
CREATE TABLE IF NOT EXISTS skillup_sub_pillars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pillar_id UUID NOT NULL REFERENCES skillup_pillars(id),
    title TEXT NOT NULL,
    description TEXT,
    video_uri TEXT -- intro video link
);

-- Breaks Table
-- Purpose: Main breaks library with all break data from CSV
CREATE TABLE IF NOT EXISTS breaks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    duration INTEGER NOT NULL, -- Duration in minutes
    description TEXT,
    short_description TEXT,
    media_type TEXT CHECK (media_type IN ('audio', 'video')),
    media_uri TEXT,
    tags TEXT[], -- Array of tags for filtering
    skillup_sub_pillar_id UUID REFERENCES skillup_sub_pillars(id),
    level TEXT CHECK (level IN ('Foundation', 'Deepening', 'Integration')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    break_type TEXT NOT NULL CHECK (break_type IN ('Mindfulness', 'Creative', 'Reset', 'Physical')),
    audio_url TEXT, -- Supabase audio bucket
    video_url TEXT, -- Supabase video bucket  
    waveform_url TEXT, -- Optional, for visualizer
    category TEXT,
    zone TEXT,
    mental_state TEXT,
    environment TEXT,
    energy_goal TEXT,
    sensory_preference TEXT,
    recorded_by TEXT,
    script TEXT,
    mascot_image TEXT,
    skillup_eligible BOOLEAN DEFAULT false,
    -- New columns from CSV
    status TEXT, -- Completed, In Progress, etc.
    recording TEXT, -- Mark, Aneta, etc.
    beatrice_edit TEXT, -- Audio ready, etc.
    new_script TEXT, -- New Scripts, etc.
    is_public BOOLEAN DEFAULT true,
    admin_created BOOLEAN DEFAULT false,
    video_source TEXT -- Supabase Storage (Direct URL), etc.
);

-- Skill Up Levels Table
-- Purpose: Tracks break completion inside each sub-pillar
CREATE TABLE IF NOT EXISTS skill_up_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sub_pillar_id UUID NOT NULL REFERENCES skillup_sub_pillars(id),
    level_number INTEGER NOT NULL CHECK (level_number IN (1, 2, 3)), -- 1 (foundation), 2, 3
    break_id UUID NOT NULL REFERENCES breaks(id),
    reps_required INTEGER NOT NULL,
    locked BOOLEAN DEFAULT true,
    reward_cp INTEGER DEFAULT 0, -- Points awarded
    UNIQUE(sub_pillar_id, level_number)
);

-- Daytime Table
-- Purpose: Tracks user's daily energy patterns and break preferences
CREATE TABLE IF NOT EXISTS daytime (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    day_type TEXT NOT NULL CHECK (day_type IN ('light', 'heavy', 'calm')),
    energy_checkpoints JSONB, -- List of time, energy, break_id, break_type
    date DATE NOT NULL,
    day_name TEXT, -- e.g. "Monday"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Breaks Table
-- Purpose: Tracks individual user break sessions and completion data
CREATE TABLE IF NOT EXISTS user_breaks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    break_id UUID NOT NULL REFERENCES breaks(id),
    break_type TEXT NOT NULL CHECK (break_type IN ('audio', 'video', 'direct')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    paused_at TIMESTAMP WITH TIME ZONE,
    snoozed BOOLEAN DEFAULT false,
    snooze_time INTEGER, -- Minutes added due to snooze
    energy_before INTEGER CHECK (energy_before >= 1 AND energy_before <= 10),
    energy_after INTEGER CHECK (energy_after >= 1 AND energy_after <= 10),
    seek_events JSONB, -- Optional array of seek/skip logs
    duration_min INTEGER, -- Total break duration
    UNIQUE(user_id, break_id, started_at)
);

-- Daily Goals Table
-- Purpose: Tracks user's daily focus and break time goals
CREATE TABLE IF NOT EXISTS daily_goals (
    user_id UUID NOT NULL REFERENCES auth.users(id),
    type TEXT NOT NULL CHECK (type IN ('focus', 'break')),
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = Sunday, 6 = Saturday
    enabled BOOLEAN DEFAULT true,
    minutes_goal INTEGER NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, type, day_of_week)
);

-- User SkillUp Progress Table
-- Purpose: Tracks user progress through SkillUp levels
CREATE TABLE IF NOT EXISTS user_skillup_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    level_id UUID NOT NULL REFERENCES skill_up_levels(id),
    completed_reps INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT false,
    last_completed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, level_id)
);

-- =====================================================
-- 2. ADMIN USER MANAGEMENT
-- =====================================================

-- Profiles Table for Role Management
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT,
    role TEXT DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. INDEXES FOR PERFORMANCE
-- =====================================================

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_breaks_skillup_sub_pillar ON breaks(skillup_sub_pillar_id);
CREATE INDEX IF NOT EXISTS idx_breaks_break_type ON breaks(break_type);
CREATE INDEX IF NOT EXISTS idx_breaks_level ON breaks(level);
CREATE INDEX IF NOT EXISTS idx_user_breaks_user_id ON user_breaks(user_id);
CREATE INDEX IF NOT EXISTS idx_user_breaks_break_id ON user_breaks(break_id);
CREATE INDEX IF NOT EXISTS idx_user_breaks_started_at ON user_breaks(started_at);
CREATE INDEX IF NOT EXISTS idx_daytime_user_id_date ON daytime(user_id, date);
CREATE INDEX IF NOT EXISTS idx_daily_goals_user_id ON daily_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skillup_progress_user_id ON user_skillup_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_skill_up_levels_sub_pillar ON skill_up_levels(sub_pillar_id);
CREATE INDEX IF NOT EXISTS idx_upload_logs_uploaded_by ON upload_logs(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_admin_actions_log_admin_id ON admin_actions_log(admin_id);

-- =====================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable Row Level Security (RLS) for all tables
ALTER TABLE upload_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_actions_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE breaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daytime ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_breaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skillup_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_up_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE skillup_pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE skillup_sub_pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 5. RLS POLICIES
-- =====================================================

-- Upload logs - only admins can access
DROP POLICY IF EXISTS "Admin access upload_logs" ON upload_logs;
CREATE POLICY "Admin access upload_logs" ON upload_logs
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Admin actions log - only admins can access
DROP POLICY IF EXISTS "Admin access admin_actions_log" ON admin_actions_log;
CREATE POLICY "Admin access admin_actions_log" ON admin_actions_log
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Breaks - public read access, admin write access
DROP POLICY IF EXISTS "Public read breaks" ON breaks;
CREATE POLICY "Public read breaks" ON breaks
    FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write breaks" ON breaks;
CREATE POLICY "Admin write breaks" ON breaks
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Daytime - users can only access their own data
DROP POLICY IF EXISTS "Users access own daytime" ON daytime;
CREATE POLICY "Users access own daytime" ON daytime
    FOR ALL USING (auth.uid() = user_id);

-- User breaks - users can only access their own data
DROP POLICY IF EXISTS "Users access own user_breaks" ON user_breaks;
CREATE POLICY "Users access own user_breaks" ON user_breaks
    FOR ALL USING (auth.uid() = user_id);

-- Daily goals - users can only access their own data
DROP POLICY IF EXISTS "Users access own daily_goals" ON daily_goals;
CREATE POLICY "Users access own daily_goals" ON daily_goals
    FOR ALL USING (auth.uid() = user_id);

-- User skillup progress - users can only access their own data
DROP POLICY IF EXISTS "Users access own user_skillup_progress" ON user_skillup_progress;
CREATE POLICY "Users access own user_skillup_progress" ON user_skillup_progress
    FOR ALL USING (auth.uid() = user_id);

-- Skill up levels - public read access, admin write access
DROP POLICY IF EXISTS "Public read skill_up_levels" ON skill_up_levels;
CREATE POLICY "Public read skill_up_levels" ON skill_up_levels
    FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write skill_up_levels" ON skill_up_levels;
CREATE POLICY "Admin write skill_up_levels" ON skill_up_levels
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Skillup pillars - public read access, admin write access
DROP POLICY IF EXISTS "Public read skillup_pillars" ON skillup_pillars;
CREATE POLICY "Public read skillup_pillars" ON skillup_pillars
    FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write skillup_pillars" ON skillup_pillars;
CREATE POLICY "Admin write skillup_pillars" ON skillup_pillars
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Skillup sub pillars - public read access, admin write access
DROP POLICY IF EXISTS "Public read skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Public read skillup_sub_pillars" ON skillup_sub_pillars
    FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write skillup_sub_pillars" ON skillup_sub_pillars;
CREATE POLICY "Admin write skillup_sub_pillars" ON skillup_sub_pillars
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Admin can view all profiles
DROP POLICY IF EXISTS "Admin can view all profiles" ON profiles;
CREATE POLICY "Admin can view all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- =====================================================
-- 6. FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, role)
    VALUES (
        NEW.id, 
        NEW.email,
        CASE 
            WHEN NEW.email = 'mark@markxquadros.com' THEN 'admin'
            ELSE 'user'
        END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- 7. ADMIN USER SETUP
-- =====================================================

-- If the admin user already exists, update their role
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'mark@markxquadros.com';

-- Insert admin profile if it doesn't exist (in case user was created before trigger)
INSERT INTO profiles (id, email, role)
SELECT id, email, 'admin'
FROM auth.users 
WHERE email = 'mark@markxquadros.com'
AND NOT EXISTS (SELECT 1 FROM profiles WHERE email = 'mark@markxquadros.com')
ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- =====================================================
-- 8. INSTRUCTIONS
-- =====================================================

/*
SETUP INSTRUCTIONS:

1. CREATE ADMIN USER IN SUPABASE DASHBOARD:
   - Go to Authentication > Users
   - Click "Add user"
   - Email: mark@markxquadros.com
   - Password: Kn0wledge@289!!
   - Check "Auto Confirm User"
   - Click "Create user"

2. RUN THIS SCHEMA:
   - Copy this entire file
   - Go to SQL Editor in Supabase
   - Paste and run the script

3. VERIFY SETUP:
   - Check that all tables are created
   - Verify admin user has role 'admin' in profiles table
   - Test admin login at /admin

4. ENVIRONMENT VARIABLES:
   Make sure these are set in your .env.local:
   - NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   - NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

The schema is now complete and ready for production use!
*/ 