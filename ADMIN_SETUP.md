# Admin System Setup Guide

This guide explains how to set up and use the admin system for the Consciously App, including database schema, API endpoints, and CSV upload functionality.

## Database Setup

### 1. Run the SQL Schema

Execute the SQL commands in `database-schema.sql` in your Supabase SQL editor to create all necessary tables:

```sql
-- Run the entire database-schema.sql file in Supabase SQL Editor
```

### 2. Enable Row Level Security (RLS)

The schema automatically enables RLS and creates policies. Make sure your Supabase project has RLS enabled.

### 3. Admin Role Setup

Currently, the system uses basic authentication. To implement proper admin roles:

1. Create a `profiles` table:
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy for users to read their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Policy for admins to view all profiles
CREATE POLICY "Admins can view all profiles" ON profiles
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
```

2. Update the RLS policies in the schema to use the profile role instead of JWT role.

## API Endpoints

### CSV Upload
- **POST** `/api/admin/upload-csv`
  - Upload CSV files for breaks or skillup data
  - Form data: `file` (CSV file), `type` ('breaks' or 'skillup')

### Breaks Management
- **GET** `/api/admin/breaks` - List breaks with pagination and filters
- **POST** `/api/admin/breaks` - Create new break
- **PUT** `/api/admin/breaks` - Update existing break
- **DELETE** `/api/admin/breaks?id={id}` - Delete break

### SkillUp Management
- **GET** `/api/admin/skillup?type={pillars|sub_pillars|levels}` - Get skillup data
- **POST** `/api/admin/skillup` - Create pillar/sub-pillar/level
- **PUT** `/api/admin/skillup` - Update pillar/sub-pillar/level
- **DELETE** `/api/admin/skillup?type={type}&id={id}` - Delete item

### User Management
- **GET** `/api/admin/users` - List users with statistics
- **PUT** `/api/admin/users` - Update user (ban/unban/reset password)
- **DELETE** `/api/admin/users?id={id}` - Delete user

### Analytics
- **GET** `/api/admin/analytics?type={overview|breaks|users|energy|focus_sessions}` - Get analytics data

### Upload Logs
- **GET** `/api/admin/upload-logs` - View upload history
- **DELETE** `/api/admin/upload-logs?id={id}` - Delete upload log

## CSV Format Requirements

### Breaks CSV Format

Required columns:
- `Break Name` or `title` - Name of the break
- `Duration` - Duration in minutes (numeric)
- `Category` - Break category (Mindfulness, Creative, Reset, Physical)

Optional columns:
- `Zone` - Break zone
- `Mental State` - Target mental state
- `Environment` - Recommended environment
- `Energy Goal` - Energy improvement goal
- `Sensory Preference` - Sensory preferences
- `Tags` - Comma-separated tags
- `Recording` or `Recorded By` - Who recorded the break
- `Script` - Break script/instructions
- `Video URL` - Video file URL
- `Audio URL` - Audio file URL
- `Mascot URL` - Mascot image URL
- `Can be used in SkillUps` - Boolean (true/false)
- `Description` - Detailed description
- `Short Description` - Brief summary

### SkillUp CSV Format

Required columns:
- `SkillUp Pillar` - Main pillar name
- `SkillUp Sub-Pillar` - Sub-pillar name

Optional columns:
- `Level` - Level number (1, 2, 3)
- `Reps Required` - Number of repetitions needed
- `Break ID` - Associated break ID

## Database Tables Overview

### Core Tables

1. **breaks** - Main breaks library
2. **skillup_pillars** - Top-level SkillUp categories
3. **skillup_sub_pillars** - SkillUp themes under each pillar
4. **skill_up_levels** - Tracks foundation, deepening, integration levels
5. **user_breaks** - Individual user break sessions
6. **user_skillup_progress** - User progress through SkillUp levels
7. **daytime** - User daily energy patterns
8. **daily_goals** - User daily focus and break goals

### Admin Tables

1. **upload_logs** - CSV upload history and status
2. **admin_actions_log** - Audit trail of admin actions

## Admin Panel Features

### Dashboard
- Overview statistics
- Recent activity
- Quick actions

### User Management
- View all users
- User statistics (break count, goals)
- Ban/unban users
- Reset passwords
- Delete accounts

### Break Manager
- View all breaks
- Search and filter breaks
- Create/edit/delete breaks
- Bulk operations

### SkillUp Manager
- Manage pillars and sub-pillars
- Configure skill levels
- Link breaks to skill levels
- Set requirements and rewards

### Upload Logs
- CSV upload interface
- Upload history with status
- Error logs and details
- File management

### Analytics
- User engagement metrics
- Break usage statistics
- Energy improvement trends
- Focus session data

## Security Considerations

1. **Authentication**: Ensure proper admin authentication
2. **File Upload**: Validate CSV files and limit file sizes
3. **Rate Limiting**: Implement rate limiting on upload endpoints
4. **Input Validation**: Sanitize all CSV data before database insertion
5. **Audit Trail**: All admin actions are logged in `admin_actions_log`

## Troubleshooting

### Common Issues

1. **CSV Upload Fails**
   - Check file format (must be .csv)
   - Verify required columns are present
   - Check file size (max 10MB)
   - Review error logs in upload history

2. **Database Connection Issues**
   - Verify Supabase environment variables
   - Check RLS policies
   - Ensure tables exist

3. **Permission Errors**
   - Verify admin role assignment
   - Check RLS policies
   - Review authentication status

### Error Logs

Check the browser console and server logs for detailed error messages. Upload logs are stored in the `upload_logs` table with detailed error information.

## Development

### Adding New Features

1. **New API Endpoint**: Create route in `/app/api/admin/`
2. **New Admin Component**: Add to `/app/admin-dashboard/src/components/`
3. **Database Changes**: Update `database-schema.sql`
4. **Update Navigation**: Modify `admin-layout.tsx`

### Testing

1. Test CSV uploads with sample data
2. Verify all CRUD operations
3. Check RLS policies
4. Test error handling
5. Validate audit logging

## Deployment

1. Run database schema in production Supabase
2. Set up proper admin roles
3. Configure environment variables
4. Test all functionality
5. Set up monitoring and logging

## Support

For issues or questions:
1. Check error logs in upload history
2. Review browser console for client-side errors
3. Check Supabase logs for database issues
4. Verify API endpoint responses 