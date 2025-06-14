-- Migration script to add missing columns to existing breaks table
-- Run this if you already have the database schema created

-- Add missing columns to breaks table if they don't exist
DO $$ 
BEGIN
    -- Add status column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'breaks' AND column_name = 'status') THEN
        ALTER TABLE breaks ADD COLUMN status TEXT;
    END IF;
    
    -- Add recording column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'breaks' AND column_name = 'recording') THEN
        ALTER TABLE breaks ADD COLUMN recording TEXT;
    END IF;
    
    -- Add beatrice_edit column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'breaks' AND column_name = 'beatrice_edit') THEN
        ALTER TABLE breaks ADD COLUMN beatrice_edit TEXT;
    END IF;
    
    -- Add new_script column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'breaks' AND column_name = 'new_script') THEN
        ALTER TABLE breaks ADD COLUMN new_script TEXT;
    END IF;
    
    -- Add is_public column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'breaks' AND column_name = 'is_public') THEN
        ALTER TABLE breaks ADD COLUMN is_public BOOLEAN DEFAULT true;
    END IF;
    
    -- Add admin_created column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'breaks' AND column_name = 'admin_created') THEN
        ALTER TABLE breaks ADD COLUMN admin_created BOOLEAN DEFAULT false;
    END IF;
    
    -- Add video_source column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'breaks' AND column_name = 'video_source') THEN
        ALTER TABLE breaks ADD COLUMN video_source TEXT;
    END IF;
END $$; 