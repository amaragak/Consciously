# 🎯 Extension Feature Testing Guide

## ✅ All Panels Now Implemented

Your Conciously extension now has **ALL** the features from the original TSX file:

### 1. 🎵 Sounds Panel (Focus Tab)
- **4 Sound Categories**: Rain, Forest, Ocean, Coffee Shop
- **16 Sound Variants**: 4 variants per category (Light Rain, Heavy Rain, etc.)
- **Expandable Cards**: Click on sound cards to expand and see variants
- **Individual Controls**: Each variant has play/pause and volume controls
- **Sound Mixing**: Select multiple sounds and play them simultaneously
- **Active Sounds Display**: Shows currently playing sounds with controls
- **Sound Toggle**: Master enable/disable button

### 2. 🎯 Timer Panel
- **Circular Progress Indicator**: Visual timer with gradient colors
- **25-minute Focus Sessions**: Default Pomodoro timing
- **5-minute Break Sessions**: Automatic break timing
- **Play/Pause/Reset Controls**: Full timer control
- **Media Player Integration**: Audio/Video buttons for break activities

### 3. 📖 Break Library Panel (Break Tab)
- **13 Break Activities**: Comprehensive break library
- **4 Categories**: Mindful, Creative, Reset, Movement
- **Activity Filtering**: Filter by category (All, Mindful, Creative, Reset, Movement)
- **Activity Selection**: Click to select and load into timer
- **Duration Display**: Shows activity duration
- **Type Indicators**: Audio, Video, Guided, Reminder types
- **Media Player Launch**: Starts audio/video player for selected breaks

### 4. 📱 Media Player (Full Screen)
- **Audio/Video Modes**: Different UI themes for each type
- **Progress Bar**: Shows playback progress
- **Play/Pause/Skip Controls**: Full media controls
- **Volume Control**: Adjustable volume slider
- **Visual Indicators**: Animated progress bars and waveforms
- **Close Button**: Return to main extension

### 5. 📂 Tab Stash Panel
- **Active Tabs Display**: Shows currently open tabs (mock data)
- **Tab Stashing**: Move tabs to stash for later
- **Stashed Tabs Management**: View and restore stashed tabs
- **Auto-stash Toggle**: Automatic tab stashing option
- **Remove from Stash**: Delete tabs from stash

### 6. 🚫 Site Blocker Panel
- **Two Modes**: Block Sites vs Allow Only
- **5 Default Groups**: Social, Entertainment, News, Shopping, Gaming
- **Site Group Toggles**: Enable/disable entire groups
- **Individual Site Management**: Add/remove sites from groups
- **Group Expansion**: Show more/less sites per group
- **Custom Groups**: Create your own site groups
- **Real-time Status**: Shows "BLOCKING ACTIVE" when enabled
- **Allow Only Mode**: Whitelist-only browsing

## 🎨 Design Features
- **Blue-Purple Gradient Theme**: Consistent with original design
- **Smooth Animations**: Hover effects, transitions, and scaling
- **Responsive Layout**: All panels fit within 380x450px window
- **Custom Scrollbars**: Styled scrollbars for better UX
- **Visual Feedback**: Active states, loading indicators, and status badges

## 🧪 Test Each Panel

1. **Load the extension** in Chrome from `frontend/dist/`
2. **Sign in** using the dev bypass button
3. **Switch between Focus/Break tabs** in the header
4. **Test each panel** using the sub-navigation buttons:
   - Timer (both tabs)
   - Sounds (Focus tab only)
   - Break Library (Break tab only)  
   - Tab Stash (both tabs)
   - Site Control (both tabs)

## 🎯 All Original Functionality Preserved

✅ Expandable sound cards with volume controls  
✅ Break activity filtering and selection  
✅ Site blocking with group management  
✅ Tab stashing and restoration  
✅ Media player for break activities  
✅ Timer with circular progress  
✅ All animations and hover effects  
✅ Complete blue-purple gradient theme  
✅ All helper functions and state management  

The extension now has **complete feature parity** with the original TSX file! 

## 🧪 Testing Tab Stashing (Real Browser Tabs)

### ✅ Active Tabs Display
1. **Open Extension**: Click the extension icon in Chrome
2. **Navigate to Tab Stash**: Click "Tab Stash" in the bottom navigation
3. **Verify Active Tabs**: You should see:
   - **Real browser tabs** listed in the "Active Tabs" section (not mock data)
   - Tab count in header: "Active Tabs (X)"
   - Favicon and title for each tab
   - Individual "Stash" buttons for each tab

### ✅ Individual Tab Stashing
1. **Test Single Tab Stash**: Click "Stash" button on individual tabs
2. **Verify**: Tab should close immediately and appear in "Stashed" section
3. **Check Persistence**: Close/reopen extension - stashed tabs should remain

### ✅ Bulk Tab Stashing
1. **Test Stash All**: Click "Stash Tabs" button at bottom
2. **Verify**: All non-pinned tabs should close and appear in stashed section

### ✅ Tab Restoration
1. **Restore Individual Tab**: Click "Open" on stashed tab
2. **Verify**: New browser tab opens with correct URL
3. **Check Removal**: Tab should be removed from stashed list

## 🔒 Testing Site Blocking (Real Browser Protection)

### ✅ Enable Site Groups
1. **Open Extension**: Click extension icon
2. **Navigate to Site Control**: Click "Site Control" in bottom navigation
3. **Enable Groups**: Toggle ON any site group (Social, Entertainment, etc.)
4. **Verify Save**: Settings should persist after closing/reopening extension

### ✅ Test Site Blocking
1. **Navigate to Blocked Site**: Go to a site in an enabled group (e.g., facebook.com if Social is enabled)
2. **Verify Blocking Overlay**: You should see:
   - **Purple gradient overlay** covering entire page
   - **🔒 Lock icon** and "Site Blocked" message
   - **Current domain** displayed
   - **"Override (5 minutes)"** and **"Close Tab"** buttons

### ✅ Test Override Functionality
1. **Click Override**: On blocking overlay, click "Override (5 minutes)"
2. **Verify Access**: Overlay should disappear, site should be accessible
3. **Test Duration**: After 5 minutes, revisit site - should be blocked again

### ✅ Test Real-Time Updates
1. **Open Blocked Site**: Navigate to blocked site (overlay should show)
2. **Open Extension**: Click extension icon (keep blocked tab open)
3. **Disable Group**: Turn OFF the site group
4. **Return to Tab**: Blocking overlay should disappear immediately
5. **Re-enable Group**: Turn group back ON - overlay should reappear

### ✅ Test Blocker vs Enabler Mode
1. **Test Blocker Mode**: 
   - Groups enabled = those sites blocked
   - Other sites accessible
2. **Switch to Enabler Mode**: Change mode in extension
3. **Test Enabler Mode**:
   - Only sites in "Enabled Sites" list are accessible
   - All other sites show blocking overlay

## 🔄 Testing Real-Time Synchronization

### ✅ Tab Stash Sync
1. **Open Extension**: View active tabs count
2. **Open New Tab**: In browser, open new tab
3. **Refresh Extension**: Close/reopen extension popup
4. **Verify Update**: Active tabs count should increase

### ✅ Site Blocking Sync
1. **Keep Blocked Site Open**: Navigate to blocked site
2. **Change Settings**: Use extension to modify site groups
3. **Verify Immediate Effect**: Blocking should update without page refresh

## 🛠️ Debugging

### Console Logs
Open DevTools (F12) on any tab to see:
- Content script logs: "conciously Extension content script loaded"
- Blocking decisions: "Domain X blocked by group: Y"
- Override actions: "Override set for domain"

### Extension DevTools
1. **Chrome**: Go to chrome://extensions/
2. **Find Extension**: Click "Details" on your extension
3. **Inspect Views**: Click "background page" for background script logs

### Storage Inspection
1. **DevTools**: F12 → Application tab → Storage
2. **Chrome Storage**: Check chrome-extension://[id]/
3. **Verify Data**: Stashed tabs, site preferences should be stored

## 🎯 Expected Behavior Summary

### ✅ Working Correctly:
- **Active Tabs**: Shows real browser tabs (not mock data)
- **Tab Stashing**: Actually closes browser tabs and stores them
- **Site Blocking**: Shows blocking overlay on restricted sites
- **Real-time Updates**: Changes apply immediately without page refresh
- **Persistence**: Settings and stashed tabs survive extension restart

### ❌ Issues to Report:
- Active tabs showing "Use Stash Tabs button..." instead of real tabs
- Site blocking not showing overlays when groups are enabled
- Changes not applying without page refresh
- Stashed tabs or settings not persisting

## 📝 Testing Checklist

- [ ] Active tabs display real browser tabs
- [ ] Individual tab stashing works
- [ ] Bulk tab stashing works
- [ ] Tab restoration works
- [ ] Site groups can be enabled/disabled
- [ ] Blocking overlay appears on restricted sites
- [ ] Override functionality works (5-minute timer)
- [ ] Real-time blocking updates work
- [ ] Blocker vs Enabler mode switching works
- [ ] Settings persist after extension restart
- [ ] Stashed tabs persist after extension restart

Run through this checklist to ensure all functionality is working correctly! 