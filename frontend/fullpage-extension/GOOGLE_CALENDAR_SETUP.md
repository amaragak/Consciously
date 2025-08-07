# Google Calendar Integration Setup

This guide will help you set up Google Calendar integration for the Consciously extension.

## Prerequisites

1. A Google account
2. Access to Google Cloud Console

## Setup Steps

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Calendar API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click on it and press "Enable"

### 2. Create API Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the API key (you'll need this later)
4. Click "Create Credentials" > "OAuth 2.0 Client IDs"
5. Choose "Web application" as the application type
6. Add authorized JavaScript origins:
   - `chrome-extension://<your-extension-id>`
   - `http://localhost:3000` (for development)
7. Copy the Client ID (you'll need this later)

### 3. Configure Environment Variables

Create a `.env` file in the `frontend/fullpage-extension/` directory with the following content:

```env
# Google Calendar API Configuration
NEXT_PUBLIC_GOOGLE_API_KEY=your_google_api_key_here
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
```

Replace `your_google_api_key_here` and `your_google_client_id_here` with the actual values from step 2.

### 4. Update Extension Permissions

The extension already has the necessary permissions in `manifest.json`:
- `"storage"` - for storing authentication state
- `"activeTab"` - for accessing current tab
- `"<all_urls>"` - for making API calls to Google

### 5. Build and Test

1. Run `npm run build` to build the extension
2. Load the extension in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### 6. Using Google Calendar Integration

1. Open the extension and go to the Calendar
2. Click the Google Calendar icon in the top-right corner of the calendar popup
3. Sign in with your Google account when prompted
4. Once connected, you'll see a green dot on the Google icon
5. Your Google Calendar events will now sync with the extension
6. New tasks created in the extension will also be added to Google Calendar

## Features

- **Two-way sync**: Events from Google Calendar appear in the extension, and new tasks are added to Google Calendar
- **Real-time updates**: Changes are reflected immediately
- **Visual indicators**: Connected status is shown with a green dot
- **Loading states**: Spinner shows when syncing events

## Troubleshooting

### Common Issues

1. **"Failed to initialize Google Calendar API"**
   - Check that your API key and Client ID are correct
   - Ensure the Google Calendar API is enabled in Google Cloud Console

2. **"Failed to sign in to Google Calendar"**
   - Check that your OAuth client ID has the correct authorized origins
   - Make sure you're using the correct extension ID

3. **Events not syncing**
   - Check the browser console for error messages
   - Ensure you have events in your Google Calendar for the current month

### Getting Your Extension ID

1. Go to `chrome://extensions/`
2. Find your extension in the list
3. Copy the ID shown under the extension name
4. Add `chrome-extension://<your-extension-id>` to the authorized JavaScript origins in Google Cloud Console

## Security Notes

- API keys and client IDs are stored in environment variables
- OAuth tokens are stored securely in Chrome's storage
- The extension only requests necessary permissions
- All API calls are made over HTTPS

## API Scopes Used

- `https://www.googleapis.com/auth/calendar.readonly` - Read calendar events
- `https://www.googleapis.com/auth/calendar.events` - Create and manage events

These scopes allow the extension to read existing events and create new ones, but not modify or delete existing events. 