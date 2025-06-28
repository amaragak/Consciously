# Consciously Extension - Authentication Integration

## Overview

The Consciously extension now shares authentication with the main web application using Supabase. This means users only need to sign in once, and their authentication state will be synchronized between the app and extension.

## How It Works

### Authentication Flow

1. **Unauthenticated State**: When the extension is opened and the user is not authenticated, they see:
   - A blurred version of the focus screen in the background
   - A dark overlay with a magic link signin form in the center

2. **Sign In Process**: When the user enters their email and clicks "Sign in with magic link":
   - The extension opens the main app (`http://localhost:3002/signin`) in a new tab
   - The user completes the authentication process in the main app
   - Once authenticated, the extension automatically detects the authentication state

3. **Authentication Synchronization**: 
   - The extension monitors when users visit the main app
   - It checks for Supabase authentication tokens in localStorage
   - When authentication is detected, it updates the extension's auth state
   - The extension removes the overlay and shows the full focus screen

4. **Shared Session**: Both the app and extension use the same Supabase project and share authentication tokens through Chrome's storage API

### Technical Implementation

#### Files Created/Modified:

1. **`src/lib/supabase.ts`** - Supabase client configuration for the extension
2. **`src/lib/auth.ts`** - Authentication utilities (signIn, signOut, getCurrentUser, etc.)
3. **`src/context/auth-context.tsx`** - React context for managing auth state
4. **`src/components/auth/magic-link-signin.tsx`** - Magic link signin component
5. **`src/components/auth/auth-overlay.tsx`** - Authentication overlay wrapper
6. **`src/App.tsx`** - Updated to include AuthProvider and AuthOverlay
7. **`src/background.ts`** - Background script for auth synchronization
8. **`manifest.json`** - Updated with necessary permissions

#### Key Features:

- **Chrome Storage Integration**: Uses Chrome's storage API to persist auth tokens
- **Cross-Tab Communication**: Background script monitors main app tabs for auth changes
- **Automatic Sync**: Extension automatically updates when user signs in/out in main app
- **Seamless UX**: Blurred background with centered signin form when unauthenticated

## Environment Setup

1. Copy `.env.example` to `.env.local`
2. Update the environment variables to match your main app:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_MAIN_APP_URL=http://localhost:3002
   ```

## Building and Testing

1. **Build the extension**:
   ```bash
   npm run build
   ```

2. **Load in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the `dist` folder

3. **Test Authentication**:
   - Open the extension (should show signin overlay)
   - Enter email and click "Sign in with magic link"
   - Complete authentication in the opened main app tab
   - Return to extension - it should now show the focus screen

## Permissions Required

The extension requires these permissions:
- `activeTab` - To interact with the current tab
- `storage` - To store authentication tokens
- `tabs` - To open the main app for authentication
- `scripting` - To inject scripts for auth detection
- `host_permissions` - To access localhost and production domains

## Security Notes

- Authentication tokens are stored securely using Chrome's storage API
- The extension only opens the main app for authentication (no direct token handling)
- All authentication logic uses the same Supabase configuration as the main app
- Background script only monitors for auth state changes, doesn't access sensitive data

# Extension Authentication Setup

This extension uses AWS Cognito for authentication with email/password login only. Users must create accounts through the main webapp.

## Environment Variables

Create a `.env` file in the extension root directory with the following variables:

```bash
# AWS Cognito Configuration
VITE_AWS_REGION=us-west-2
VITE_USER_POOL_ID=us-west-2_XXXXXX
VITE_USER_POOL_WEB_CLIENT_ID=XXXXXXXXXXXXXXXXXXXXXXX
```

## How to Get These Values

1. **AWS Region**: The region where your Cognito User Pool is deployed
2. **User Pool ID**: Found in AWS Cognito Console → User Pools → Your Pool → General settings
3. **User Pool Web Client ID**: Found in AWS Cognito Console → User Pools → Your Pool → App clients

## Authentication Flow

The extension supports **email/password login only**:

1. **Sign In**: Traditional authentication using Cognito credentials
2. **Sign Up Redirect**: Clicking "Sign up in webapp" opens the main webapp signup page in a new tab

## Account Creation

Users must create accounts through the main webapp at `http://localhost:3000/signin` (update this URL to your actual webapp URL). The extension is designed for existing users only.

## File Structure

- `src/lib/aws-config.ts` - AWS Amplify configuration (simplified)
- `src/lib/auth.ts` - Authentication functions (login only)
- `src/context/auth-context.tsx` - React authentication context
- `src/components/auth/extension-login.tsx` - Login UI component

## Development Mode

Without environment variables, the extension will use default placeholder values and authentication will fail gracefully with error messages. Set up the real AWS credentials to enable full authentication functionality.

## Key Changes

- **No Magic Links**: Removed passwordless authentication
- **No Extension Signup**: Users must sign up through the webapp
- **Simplified Config**: No API Gateway endpoints needed
- **Login Only**: Extension focuses on existing user authentication 