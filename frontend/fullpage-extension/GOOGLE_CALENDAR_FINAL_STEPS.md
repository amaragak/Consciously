# Google Calendar Integration - Final Steps

## 🎯 What You Need to Do Right Now

### 1. Configure Google Cloud Console OAuth Client

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to "APIs & Services" > "Credentials"
3. Find your OAuth 2.0 Client ID: `26207289980-i8766uni5ljou9u2l1rdrcvr2jengl1g.apps.googleusercontent.com`
4. Click on it to edit
5. **Add this authorized JavaScript origin:**
   ```
   chrome-extension://fejmbhnlokcjcjcgebliobjemcdpbffk
   ```
6. Save the changes

### 2. Enable Google Calendar API

1. In Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for "Google Calendar API"
3. Click on it and press "Enable"

### 3. Build and Test

1. Run: `npm run build`
2. Load the extension in Chrome (if not already loaded)
3. Open the extension and go to Calendar
4. Click the Google Calendar icon (top-right corner)
5. Sign in with your Google account

## ✅ What's Already Done

- ✅ OAuth2 configuration added to manifest.json
- ✅ Google Calendar service created
- ✅ Calendar component updated with integration
- ✅ Extension ID obtained: `fejmbhnlokcjcjcgebliobjemcdpbffk`

## 🚀 Expected Result

After completing the steps above:
- Click the Google Calendar icon → Google sign-in popup appears
- Sign in → Green dot appears on the Google icon
- Your Google Calendar events sync to the extension
- New tasks created in extension are added to Google Calendar

## 🛠️ If You Get Errors

1. **"Invalid client" error**: Make sure you added the exact extension ID to authorized origins
2. **"API not enabled" error**: Enable Google Calendar API in Google Cloud Console
3. **"Auth error"**: Check that the OAuth2 scopes in manifest.json are correct

Your Google Calendar integration is almost ready! Just complete the Google Cloud Console configuration and you'll be all set! 🎉 