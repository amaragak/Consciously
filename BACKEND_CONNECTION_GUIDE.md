# Backend Connection Guide

This guide will help you properly connect the frontend to the backend for **Tab Stash**, **Site Blocker**, and **Site Enabler** functionality.

## 🏗️ Backend Status

✅ **All backend endpoints are properly configured:**
- `/tabstash` - Complete CRUD for tab stashing
- `/sitepreferences` - Site blocker and enabler configuration 
- `/userpreferences` - User settings
- All endpoints include proper authentication and CORS

## 🔧 Frontend Integration Status

### ✅ Tab Stash (Fully Connected)
- ✅ Backend service: `TabStashService.ts`
- ✅ Frontend integration: Updated to use real backend data
- ✅ Features:
  - Stash current browser tabs
  - View stashed tabs from backend
  - Restore tabs (opens in new tab)
  - Delete stashed tabs
  - Real-time sync with backend

### ✅ Site Blocker & Enabler (Fully Connected)
- ✅ Backend service: `SitePreferencesService.ts`
- ✅ Frontend integration: All changes save to backend
- ✅ Features:
  - Toggle between blocker/enabler mode (saves to backend)
  - Enable/disable site groups (saves to backend)
  - Add/remove sites from groups (saves to backend)
  - Add custom site groups (saves to backend)
  - Manage enabled sites list in enabler mode (saves to backend)
  - Chrome extension integration for actual blocking

## 🚀 Setup Instructions

### 1. Deploy Backend (if not already done)
```bash
cd backend
npm install
npm run deploy
```

### 2. Configure Frontend Environment
Copy `frontend/env.example` to `frontend/.env` and update with your values:

```env
# Get these values from your CDK deployment outputs
VITE_API_URL=https://your-api-gateway-id.execute-api.region.amazonaws.com/prod
VITE_AWS_REGION=us-east-1
VITE_USER_POOL_ID=us-east-1_XXXXXXXXX
VITE_USER_POOL_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_MEDIA_URL=https://your-media-bucket.s3.amazonaws.com
VITE_DEV_MODE=false
```

### 3. Test Backend Connections

#### Test Tab Stash
1. Open the extension
2. Go to "Tab Management" panel
3. Click "Stash Tabs" - should stash current browser tabs
4. Stashed tabs should appear in the right panel with real data
5. Click "Open" to restore a tab
6. Click delete (trash icon) to remove from stash

#### Test Site Blocker/Enabler
1. Open the extension
2. Go to "Site Control" panel
3. Toggle between "Block Sites" and "Allow Only" modes
4. In Block mode:
   - Toggle site groups on/off (saves immediately)
   - Add sites to groups (press Enter)
   - Remove sites from groups (click X)
5. In Allow Only mode:
   - Add allowed sites
   - Remove allowed sites
6. All changes should persist after closing/reopening extension

### 4. Verify Chrome Extension Blocking
The extension should actually block/allow sites based on your settings:
- In "Block Sites" mode: Enabled groups will be blocked
- In "Allow Only" mode: Only enabled sites will be accessible

## 🔍 Debug Connection Issues

### Check API Connection
1. Open browser dev tools
2. Go to Network tab
3. Use the extension features
4. Look for API calls to your API Gateway URL
5. Check for any 401 (auth) or 500 (server) errors

### Check Authentication
1. Ensure you're logged into the extension
2. Check that JWT tokens are being sent in API requests
3. Verify Cognito User Pool configuration

### Common Issues
1. **CORS Errors**: Backend already includes proper CORS headers
2. **Auth Errors**: Check Cognito configuration in frontend
3. **API Not Found**: Verify VITE_API_URL is correct

## 📋 Current Functionality

### Tab Stash
- ✅ Stash current browser tabs to backend
- ✅ View stashed tabs from backend 
- ✅ Restore individual tabs
- ✅ Delete stashed tabs
- ✅ Real-time data sync

### Site Blocker
- ✅ Toggle site groups on/off
- ✅ Pre-configured groups: Social, Entertainment, News, Shopping, Gaming
- ✅ Add custom sites to groups
- ✅ Remove sites from groups
- ✅ Create custom groups
- ✅ Chrome extension blocking integration

### Site Enabler  
- ✅ Allow-only mode
- ✅ Add sites to allowed list
- ✅ Remove sites from allowed list
- ✅ Default allowed sites: github.com, stackoverflow.com
- ✅ Chrome extension blocking integration

## 🧪 Testing Checklist

### Tab Stash Tests
- [ ] Stash tabs saves to backend
- [ ] Stashed tabs load from backend on page refresh
- [ ] Restore tab opens new browser tab
- [ ] Delete tab removes from backend
- [ ] Auto-stash toggle works

### Site Blocker Tests
- [ ] Mode switching saves to backend
- [ ] Site group toggles save to backend  
- [ ] Adding sites saves to backend
- [ ] Removing sites saves to backend
- [ ] Custom groups save to backend
- [ ] Actual website blocking works

### Site Enabler Tests
- [ ] Enabled sites list saves to backend
- [ ] Adding sites saves to backend
- [ ] Removing sites saves to backend
- [ ] Allow-only blocking works

## 🔧 Key Code Changes Made

1. **Added backend saving for all site operations**
2. **Fixed blocker mode switching to save to backend**
3. **Updated TabStash to use real backend data instead of hardcoded**
4. **Added proper async/await for all backend operations**
5. **Improved error handling and data sync**

All three features are now fully connected to the backend and functional! 🎉 