# Get Correct Supabase Credentials

## The 401 Error Fix

The extension is getting a 401 "Invalid API key" error because the hardcoded Supabase anon key is incorrect or outdated.

## How to Fix:

### Option 1: Get from Supabase Dashboard
1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Navigate to Settings > API
3. Copy the "anon public" key
4. Replace the key in `extension/src/lib/supabase.ts`

### Option 2: Get from Main App Environment
1. Check your main app's `.env.local` file for:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. Copy these values to the extension config

### Option 3: Check Browser Network Tab
1. Open your main app in browser
2. Open Developer Tools > Network tab
3. Look for requests to `supabase.co`
4. Check the `apikey` parameter in the request headers

## Current Extension Config Location:
`extension/src/lib/supabase.ts`

## What to Replace:
```typescript
const supabaseAnonKey = 'YOUR_CORRECT_ANON_KEY_HERE'
```

## Test After Fix:
1. Rebuild extension: `npm run build`
2. Reload extension in Chrome
3. Check console for successful Supabase connection
4. Test break library functionality 