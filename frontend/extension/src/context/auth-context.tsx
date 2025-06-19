import React, { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { getSessionFromMainApp } from '../lib/session-sync'

interface AuthContextType {
  user: User | null
  loading: boolean
  signInWithMagicLink: (email: string) => Promise<void>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const checkAuthStatus = async () => {
    try {
      console.log('Extension Auth Provider - Checking auth status...')
      
      // First, try to get session from main app (cookies/localStorage)
      const mainAppSession = await getSessionFromMainApp()
      if (mainAppSession?.user) {
        console.log('Extension Auth Provider - Found session from main app:', mainAppSession.user.email)
        setUser(mainAppSession.user)
        setLoading(false)
        return
      }

      // If no main app session, check Chrome storage for extension-specific auth
      const { data: { session }, error } = await supabase.auth.getSession()
      if (error) {
        console.log('Extension Auth Provider - Error getting session:', error.message)
        // Don't throw error, just continue without auth
        setUser(null)
        setLoading(false)
        return
      }

      if (session?.user) {
        console.log('Extension Auth Provider - Found extension session:', session.user.email)
        setUser(session.user)
      } else {
        console.log('Extension Auth Provider - No session found')
        setUser(null)
      }
    } catch (error) {
      console.log('Extension Auth Provider - Auth check failed:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const signInWithMagicLink = async (email: string) => {
    try {
      console.log('Extension - Sending magic link to:', email)
      
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `chrome-extension://${chrome.runtime.id}/auth-success.html`,
        },
      })

      if (error) {
        console.log('Extension - Magic link error:', error)
        throw error
      }

      console.log('Extension - Magic link sent successfully')
    } catch (error) {
      console.log('Extension - Magic link error:', error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut()
      
      // Clear Chrome storage
      await chrome.storage.local.clear()
      
      // Clear main app session by removing cookies
      const ports = [3000, 3001, 3002]
      for (const port of ports) {
        try {
          await chrome.cookies.remove({
            url: `http://localhost:${port}`,
            name: 'supabase-auth-token'
          })
        } catch (e) {
          // Ignore cookie removal errors
        }
      }
      
      setUser(null)
    } catch (error) {
      console.log('Extension - Sign out error:', error)
      throw error
    }
  }

  useEffect(() => {
    checkAuthStatus()

    // Listen for auth changes from Supabase
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Extension Auth Provider - Auth state changed:', event, session?.user?.email)
        
        if (session?.user) {
          setUser(session.user)
        } else {
          // If no Supabase session, check main app again
          const mainAppSession = await getSessionFromMainApp()
          setUser(mainAppSession?.user || null)
        }
        setLoading(false)
      }
    )

    // Set up periodic sync with main app (reduced frequency)
    const syncInterval = setInterval(async () => {
      // Only check if we don't have a user or if it's been a while
      if (!user) {
        const mainAppSession = await getSessionFromMainApp()
        if (mainAppSession?.user) {
          console.log('Extension Auth Provider - Syncing session from main app')
          setUser(mainAppSession.user)
        }
      }
    }, 30000) // Check every 30 seconds instead of 5

    // Listen for messages from background script and auth success page
    const messageListener = (message: any, sender: any, sendResponse: any) => {
      if (message.type === 'SESSION_UPDATED') {
        console.log('Extension Auth Provider - Received session update from background')
        checkAuthStatus()
      } else if (message.type === 'AUTH_SUCCESS') {
        console.log('Extension Auth Provider - Received auth success message')
        // Refresh auth status after successful magic link authentication
        setTimeout(() => {
          checkAuthStatus()
        }, 1000) // Small delay to ensure tokens are stored
      }
    }

    chrome.runtime.onMessage.addListener(messageListener)

    return () => {
      subscription.unsubscribe()
      clearInterval(syncInterval)
      chrome.runtime.onMessage.removeListener(messageListener)
    }
  }, []) // Remove user dependency to prevent excessive re-renders

  const value: AuthContextType = {
    user,
    loading,
    signInWithMagicLink,
    signOut,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 