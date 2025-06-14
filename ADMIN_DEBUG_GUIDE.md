# 🔧 Admin Authentication Debug Guide

## Issue: Admin dashboard not opening after sign-in

### Quick Debugging Steps:

#### 1. **Check Browser Console**
1. Open `/admin` page
2. Open browser console (F12)
3. Try to sign in with `mark@markxquadros.com` / `Kn0wledge@289!!`
4. Look for console messages starting with:
   - "Attempting to sign in with:"
   - "Sign in response:"
   - "User signed in:"
   - "Admin user confirmed, setting session and redirecting"

#### 2. **Check Environment Variables**
Open browser console and run:
```javascript
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
console.log('Supabase Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Present' : 'Missing')
```

#### 3. **Test Direct Authentication**
Copy and paste the content of `test-supabase-connection.js` into browser console to test authentication directly.

#### 4. **Check Network Tab**
1. Open Network tab in browser dev tools
2. Try to sign in
3. Look for requests to Supabase auth endpoints
4. Check if any requests are failing

### Common Issues & Solutions:

#### ❌ **Environment Variables Missing**
**Symptoms:** Console shows "Missing" for Supabase variables
**Solution:** Check your `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### ❌ **Admin User Doesn't Exist**
**Symptoms:** "Invalid login credentials" error
**Solution:** 
1. Go to Supabase Dashboard → Authentication → Users
2. Create user with email: `mark@markxquadros.com`
3. Set password: `Kn0wledge@289!!`

#### ❌ **Redirect Not Working**
**Symptoms:** Authentication succeeds but stays on login page
**Solution:** Check console for redirect messages. The page now uses `window.location.href` for more reliable redirects.

#### ❌ **Session Issues**
**Symptoms:** Authentication works but dashboard shows "not authenticated"
**Solution:** Clear browser storage and try again:
```javascript
localStorage.clear()
sessionStorage.clear()
```

### Manual Testing Steps:

#### Test 1: Direct URL Access
1. Try accessing `/admin/dashboard` directly
2. Should redirect to `/admin` if not authenticated

#### Test 2: Authentication Flow
1. Go to `/admin`
2. Enter credentials
3. Should see console logs for each step
4. Should redirect to `/admin/dashboard`

#### Test 3: Session Persistence
1. Sign in successfully
2. Refresh the page
3. Should stay on dashboard (not redirect back to login)

### Expected Console Output:
```
Attempting to sign in with: mark@markxquadros.com
Sign in response: { data: { user: {...}, session: {...} }, authError: null }
User signed in: mark@markxquadros.com
Admin user confirmed, setting session and redirecting
```

### If Still Not Working:

#### Option 1: Restart Development Server
```bash
npm run dev
```

#### Option 2: Clear Next.js Cache
```bash
rm -rf .next
npm run dev
```

#### Option 3: Check Supabase Project Status
1. Go to Supabase Dashboard
2. Check if project is active
3. Verify Auth settings are enabled

#### Option 4: Test with Different Browser
Try in incognito/private mode to rule out browser cache issues.

### Contact Information:
If none of these steps work, please share:
1. Console error messages
2. Network tab screenshots
3. Environment variable status
4. Supabase project settings

The authentication system has been enhanced with better logging and more reliable redirects, so these debugging steps should help identify the exact issue. 