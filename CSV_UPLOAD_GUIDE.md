# CSV Upload Guide for Admin Dashboard

## Overview
The admin dashboard now supports uploading CSV files to populate the database with breaks, skillup pillars, and sub-pillars data. The system automatically processes the CSV and creates the appropriate database entries.

## Access Requirements
- **Admin Email**: `mark@markxquadros.com`
- **Admin Password**: `Kn0wledge@289!!`
- Only the admin email can upload CSV files and modify the related tables

## How to Upload CSV

### Step 1: Access Admin Dashboard
1. Navigate to `/admin` in your browser
2. Sign in with admin credentials
3. Go to "Upload CSV Data" section

### Step 2: Upload Your CSV File
1. Select upload type (breaks or skillup) - Note: This doesn't affect processing, all data types are handled automatically
2. Click "Browse CSV Files" 
3. Select your CSV file (must be .csv format, max 10MB)
4. The system will automatically process the file

### Step 3: Monitor Upload Progress
- Upload status is shown in real-time
- Success message displays processed counts (pillars, sub-pillars, breaks)
- Any errors or warnings are displayed
- Upload history shows all previous uploads with status

## CSV Format Requirements

### Expected Columns
Your CSV should include these columns (case-sensitive):

**Core Columns:**
- `skill_up_pillar` - The main skill category (e.g., "Breathwork Mastery")
- `sub_pillar` - Sub-category under the pillar (e.g., "Reset Your Nervous System")
- `break_name` - Name of the break/activity
- `duration` - Duration text (e.g., "5 Minutes: Short pause") or number
- `Category` - Break category
- `Status` - Status of the break

**Additional Columns:**
- `skill_up_level` - Level (Foundation, Deepening, etc.)
- `Script` - Break instructions/script
- `description` - Detailed description
- `mental_state` - Target mental state
- `environment` - Recommended environment
- `energy_goal` - Energy outcome goal
- `sensory_preference` - Sensory type
- `tags` - Comma-separated tags
- `videoUrl` - Video URL if available
- `videoSource` - Video source information
- `mascotUrl` - Mascot image URL
- `zone` - Time zone/period
- `Recording` - Recording information
- `Beatrice edit` - Edit status
- `New script` - New script status
- `is_public` - Public visibility (Yes/true or No/false)
- `admin_created` - Admin created flag (checked/Yes/true)

### Data Processing Logic

1. **Skillup Pillars**: Automatically extracted from `skill_up_pillar` column and created if they don't exist
2. **Skillup Sub-Pillars**: Extracted from `sub_pillar` column and linked to their parent pillars
3. **Breaks**: Created from rows with `break_name` values, linked to sub-pillars when available
4. **Duration Parsing**: Handles text like "5 Minutes: Short pause" or "1 Minute: Micro-break"
5. **Boolean Fields**: Converts "Yes", "true", "checked" to true; everything else to false

## Database Tables Affected

### Tables Only Admin Can Modify:
- `breaks` - Break activities data
- `skillup_pillars` - Main skill categories
- `skillup_sub_pillars` - Sub-categories under pillars
- `skill_up_levels` - Skill levels
- `upload_logs` - Upload history (admin only)
- `admin_actions_log` - Admin action tracking (admin only)

### Row Level Security (RLS)
- Admin has full access to all tables
- Public users can only read breaks, pillars, and sub-pillars
- Upload logs and admin actions are completely private to admin

## Upload Results

### Success Indicators:
- Green success message with processed counts
- Upload appears in history with "completed" status
- Data visible in Supabase database tables

### Error Handling:
- Red error messages for upload failures
- Detailed error logs in upload history
- Partial success possible (some records processed, others failed)

## Troubleshooting

### Common Issues:

1. **"Unauthorized" Error**
   - Ensure you're signed in with the correct admin email
   - Check that your session hasn't expired

2. **CSV Parsing Errors**
   - Verify CSV format is correct
   - Check for special characters in headers
   - Ensure file is saved as CSV, not Excel format

3. **Database Insertion Errors**
   - Check for missing required fields
   - Verify data types match expected formats
   - Look at upload logs for specific error details

4. **Partial Upload Success**
   - Some records may fail while others succeed
   - Check upload logs for specific error details
   - Failed records can be fixed and re-uploaded

### Checking Results:
1. Go to Supabase dashboard
2. Check the following tables for your data:
   - `skillup_pillars`
   - `skillup_sub_pillars` 
   - `breaks`
3. Verify record counts match upload results

## Example CSV Structure

```csv
skill_up_pillar,Status,skill_up_level,sub_pillar,break_name,duration,Category,Recording,Beatrice edit,New script,Script,description,mental_state,environment,energy_goal,sensory_preference,is_public,admin_created,tags,videoUrl,videoSource,mascotUrl,zone
Breathwork Mastery,Completed,Foundation,Reset Your Nervous System,No-Screen Gratitude Breath,5 Minutes: Short pause,Deep evening,Mark,Audio ready,New Scripts,"Turn off your screens...",Sit quietly and breathe,Stressed,Office Space,Calm,Visual,Yes,checked,"gratitude,breath",,Supabase Storage,/image.png,anytime
```

## Support
If you encounter issues:
1. Check the upload logs in the admin dashboard
2. Verify your CSV format matches the expected structure
3. Check browser console for detailed error messages
4. Ensure you're using the correct admin credentials 