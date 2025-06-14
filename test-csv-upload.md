# CSV Upload Test Guide

## Current Status
✅ **CSV Upload API**: Completely rewritten and enhanced
✅ **Break Manager**: Updated to fetch real data from Supabase
✅ **SkillUp Manager**: Updated to fetch real data from Supabase
✅ **RLS Policies**: Created corrected policies for admin access

## Steps to Test CSV Upload

### 1. Apply Database Schema and RLS Policies

First, ensure your Supabase database has the correct schema and RLS policies:

```sql
-- Run this in Supabase SQL Editor
-- Apply the corrected RLS policies from supabase-admin-rls-fix.sql
```

### 2. Verify Admin Authentication

- Navigate to `/admin` in your browser
- Login with: `mark@markxquadros.com` / `Kn0wledge@289!!`
- Ensure you can access the admin dashboard

### 3. Test CSV Upload

1. Go to "Upload Logs" section in admin dashboard
2. Select your CSV file (`public/1.csv`)
3. Choose upload type (breaks or skillup - both work the same)
4. Click upload and monitor the response

### 4. Verify Data Population

After upload, check these sections:

**Break Manager:**
- Should show all breaks from CSV
- Each break should have proper duration, category, description
- Tags should be displayed
- SkillUp eligible breaks should be marked

**SkillUp Manager:**
- Should show skillup pillars created from CSV
- Sub-pillars should be nested under pillars
- Each sub-pillar should show level count

### 5. Database Verification

Check these tables in Supabase:
- `skillup_pillars` - Should have unique pillars from CSV
- `skillup_sub_pillars` - Should have sub-pillars linked to pillars
- `breaks` - Should have all 44 breaks from CSV with complete data
- `upload_logs` - Should show successful upload record

## Expected Results

From your 44-row CSV file, you should see:
- **Pillars**: Unique skill_up_pillar values (e.g., "Breathwork", "Mindfulness")
- **Sub-Pillars**: Unique sub_pillar values linked to their pillars
- **Breaks**: All 44 break records with complete field mapping

## Troubleshooting

### If Upload Fails:
1. Check browser console for errors
2. Check upload logs in admin dashboard
3. Verify admin authentication
4. Check Supabase logs for RLS policy issues

### If Data Doesn't Appear:
1. Refresh the Break Manager and SkillUp Manager pages
2. Check if RLS policies are applied correctly
3. Verify the API endpoints are working

### Common Issues:
- **RLS Policy Errors**: Run `supabase-admin-rls-fix.sql`
- **Missing Columns**: Run `add-missing-columns.sql`
- **Authentication Issues**: Verify admin email in Supabase Auth

## API Endpoints to Test

You can also test these endpoints directly:

```bash
# Get breaks (should work after upload)
GET /api/admin/breaks

# Get skillup pillars
GET /api/admin/skillup?type=pillars

# Get skillup sub-pillars
GET /api/admin/skillup?type=sub_pillars
```

## Success Criteria

✅ CSV uploads without errors
✅ Upload logs show "completed" status
✅ Break Manager displays all 44 breaks
✅ SkillUp Manager shows pillars and sub-pillars
✅ All CSV columns are properly mapped to database fields
✅ Admin-only tables are protected by RLS policies 