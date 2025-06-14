/**
 * Session synchronization utilities for the extension
 */

import { User } from '@supabase/supabase-js';

export interface SessionData {
  access_token: string
  refresh_token: string
  expires_at: number
  user_id: string
  user_email: string
}

export interface ExtensionSession {
  access_token: string;
  refresh_token: string;
  user_email: string;
  expires_at: number;
}

export interface MainAppSession {
  user: User;
  access_token: string;
  refresh_token: string;
}

// Cache for session requests to prevent too many API calls
let sessionCache: { data: MainAppSession | null; timestamp: number } | null = null;
const CACHE_DURATION = 10000; // 10 seconds
let isCheckingSession = false; // Prevent concurrent requests

/**
 * Get authentication from main app via cookies and localStorage
 */
export async function getAuthFromMainApp(): Promise<SessionData | null> {
  const ports = [3000, 3001, 3002]
  
  for (const port of ports) {
    try {
      console.log(`Extension - Checking main app on port ${port}...`)
      
      // Try to get auth cookie first
      const cookies = await chrome.cookies.getAll({
        url: `http://localhost:${port}`,
      })
      
      const authCookie = cookies.find(cookie => 
        cookie.name.includes('supabase') || 
        cookie.name.includes('auth') ||
        cookie.name === 'sb-access-token' ||
        cookie.name === 'sb-refresh-token'
      )
      
      if (authCookie) {
        console.log(`Extension - Found auth cookie on port ${port}`)
        try {
          const sessionData = JSON.parse(decodeURIComponent(authCookie.value))
          if (sessionData.access_token && sessionData.user_email) {
            return {
              access_token: sessionData.access_token,
              refresh_token: sessionData.refresh_token,
              expires_at: sessionData.expires_at || Date.now() + (24 * 60 * 60 * 1000),
              user_id: sessionData.user_id || '',
              user_email: sessionData.user_email
            }
          }
        } catch (e) {
          // Cookie might not be JSON
        }
      }
    } catch (error) {
      console.log(`Extension - Error checking port ${port}:`, error)
      continue
    }
  }

  return null
}

/**
 * Set session data in extension storage
 */
export async function setExtensionSession(sessionData: SessionData): Promise<void> {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    await chrome.storage.local.set({
      'consciously_session': JSON.stringify(sessionData),
      'consciously_auth_timestamp': Date.now()
    })
    console.log('Extension - Session data stored in extension storage')
  }
}

/**
 * Get session data from extension storage
 */
export async function getExtensionSession(): Promise<SessionData | null> {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    try {
      const result = await chrome.storage.local.get(['consciously_session'])
      if (result.consciously_session) {
        const sessionData = JSON.parse(result.consciously_session)
        
        // Check if session is expired
        if (sessionData.expires_at && Date.now() > sessionData.expires_at) {
          await chrome.storage.local.remove(['consciously_session', 'consciously_auth_timestamp'])
          return null
        }

        return sessionData
      }
    } catch (error) {
      console.error('Extension - Error getting session from storage:', error)
    }
  }
  return null
}

/**
 * Clear session data from extension storage
 */
export async function clearExtensionSession(): Promise<void> {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    await chrome.storage.local.remove(['consciously_session', 'consciously_auth_timestamp'])
    console.log('Extension - Session data cleared from extension storage')
  }
}

// Get session from main app with caching and throttling
export async function getSessionFromMainApp(): Promise<MainAppSession | null> {
  // Return cached data if still valid
  if (sessionCache && Date.now() - sessionCache.timestamp < CACHE_DURATION) {
    return sessionCache.data;
  }

  // Prevent concurrent requests
  if (isCheckingSession) {
    console.log('Session check already in progress, waiting...');
    // Wait for ongoing request to complete
    while (isCheckingSession) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    // Return cached result if available
    if (sessionCache && Date.now() - sessionCache.timestamp < CACHE_DURATION) {
      return sessionCache.data;
    }
  }

  isCheckingSession = true;
  
  try {
    const ports = [3000, 3001, 3002];
    
    for (const port of ports) {
      try {
        console.log(`Checking main app session on port ${port}...`);
        
        // Try to get session from the API endpoint with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
        
        const response = await fetch(`http://localhost:${port}/api/auth/session`, {
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          if (data.authenticated && data.user) {
            console.log(`Valid session found on port ${port} for user:`, data.user.email);
            const sessionData = {
              user: data.user,
              access_token: data.access_token,
              refresh_token: data.refresh_token
            };
            
            // Cache the result
            sessionCache = {
              data: sessionData,
              timestamp: Date.now()
            };
            
            return sessionData;
          }
        } else {
          console.log(`No session found on port ${port}, status:`, response.status);
        }
        
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log(`Request timeout for port ${port}`);
        } else {
          console.log(`Error checking port ${port}:`, error.message);
        }
        continue;
      }
    }
    
    console.log('No main app session found on any port');
    
    // Cache null result to prevent immediate retries
    sessionCache = {
      data: null,
      timestamp: Date.now()
    };
    
    return null;
  } finally {
    isCheckingSession = false;
  }
}

// Sync session from main app
export async function syncSessionFromMainApp(): Promise<boolean> {
  try {
    const mainAppSession = await getSessionFromMainApp();
    if (mainAppSession) {
      // Store in extension session
      await setExtensionSession({
        access_token: mainAppSession.access_token,
        refresh_token: mainAppSession.refresh_token,
        user_id: mainAppSession.user.id || '',
        user_email: mainAppSession.user.email || '',
        expires_at: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      });
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error syncing session from main app:', error);
    return false;
  }
}

// Check if user is authenticated in main app by making a simple request
export async function checkMainAppAuth(): Promise<boolean> {
  const session = await getSessionFromMainApp();
  return !!session?.user;
}

// Get the active development port
export async function getActiveDevelopmentPort(): Promise<number | null> {
  const ports = [3000, 3001, 3002];
  
  for (const port of ports) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);
      
      const response = await fetch(`http://localhost:${port}`, {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log(`Found active development server on port ${port}`);
        return port;
      }
    } catch (error) {
      continue;
    }
  }
  
  return null;
} 