# Admin Authentication Setup Guide

## Overview
The admin system now uses proper Supabase authentication with email/password login instead of hardcoded credentials. The admin user is restricted to `mark@markxquadros.com` with the password `Kn0wledge@289!!`.

## Setup Steps

### 1. Create Admin User in Supabase

1. **Go to Supabase Dashboard**
   - Navigate to your Supabase project dashboard
   - Go to **Authentication** > **Users**

2. **Add Admin User**
   - Click **"Add user"** button
   - Enter the following details:
     - **Email**: `mark@markxquadros.com`
     - **Password**: `Kn0wledge@289!!`
     - **Auto Confirm User**: ✅ (check this box)
   - Click **"Create user"**

### 2. Run Database Setup Script

1. **Go to SQL Editor**
   - In your Supabase dashboard, go to **SQL Editor**

2. **Run the Setup Script**
   - Copy and paste the content from `setup-admin-user.sql`
   - Click **"Run"** to execute the script

   This script will:
   - Create a `profiles` table for role management
   - Set up Row Level Security (RLS) policies
   - Create a trigger to automatically assign admin role to the specified email
   - Update existing user to admin role if they exist

### 3. Add Missing Database Columns

1. **Run Migration Script**
   - In the SQL Editor, copy and paste the content from `add-missing-columns.sql`
   - Click **"Run"** to execute

   This will add all the missing columns to the `breaks` table to match your CSV structure.

### 4. Test Admin Authentication

1. **Access Admin Portal**
   - Navigate to `/admin` in your application
   - You should see the new login form (no more hardcoded credentials)

2. **Sign In**
   - Email: `mark@markxquadros.com`
   - Password: `Kn0wledge@289!!`
   - Click **"Sign In"**

3. **Verify Access**
   - You should be redirected to `/admin/dashboard`
   - The dashboard should load with all admin functionality
   - Try uploading your CSV file to test the complete flow

## Security Features

### ✅ **Implemented Security Measures**

1. **Supabase Authentication**
   - Uses proper email/password authentication
   - Session management handled by Supabase
   - Secure token-based authentication

2. **Role-Based Access Control**
   - Only `mark@markxquadros.com` can access admin functions
   - Email verification on both frontend and backend
   - Automatic sign-out for non-admin users

3. **API Protection**
   - All admin API routes check for proper authentication
   - Admin email verification on server-side
   - Proper error handling and access denial

4. **Session Management**
   - Real-time auth state monitoring
   - Automatic logout on session expiry
   - Proper cleanup of local storage

### 🔒 **Access Control Flow**

1. **Login Process**
   ```
   User enters credentials → Supabase auth → Email check → Admin dashboard
   ```

2. **API Requests**
   ```
   Request → Auth check → Admin email verification → Process request
   ```

3. **Session Monitoring**
   ```
   Auth state change → Email verification → Update UI state
   ```

## File Changes Made

### Frontend Changes
- `app/admin/page.tsx` - Updated to use Supabase authentication
- `app/admin/dashboard/page.tsx` - Added proper auth state monitoring
- `app/admin-dashboard/src/components/admin-layout.tsx` - Secure logout functionality

### Backend Changes
- `app/api/admin/upload-csv/route.ts` - Added admin email verification
- All admin API routes now check for proper authentication

### Database Changes
- `setup-admin-user.sql` - User and role management setup
- `add-missing-columns.sql` - CSV column compatibility
- `database-schema.sql` - Updated with new columns

## Troubleshooting

### Issue: "Invalid login credentials"
- **Solution**: Make sure you created the user in Supabase dashboard with the exact email and password

### Issue: "Access denied. Admin privileges required"
- **Solution**: Verify the email is exactly `mark@markxquadros.com` (case-sensitive)

### Issue: CSV upload fails
- **Solution**: Run the `add-missing-columns.sql` script to add required database columns

### Issue: Dashboard doesn't load
- **Solution**: Check browser console for errors, ensure Supabase environment variables are set

## Environment Variables Required

Make sure these are set in your `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Next Steps

1. ✅ Create admin user in Supabase
2. ✅ Run database setup scripts
3. ✅ Test admin login
4. ✅ Upload your CSV file
5. 🔄 Monitor and maintain admin access

The admin system is now secure and ready for production use! 