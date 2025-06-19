'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { setAuthCookies, clearAuthCookies, setSessionInStorage, clearSessionFromStorage } from '@/lib/session-sync'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('Auth Provider - Initializing...')
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      console.log('Auth Provider - Initial session:', session, 'Error:', error)
      if (session) {
        console.log('Auth Provider - Session found, user:', session.user.email)
      }
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    }).catch((error) => {
      console.error('Auth Provider - Error getting session:', error)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth Provider - Auth state change:', event, session)
      if (event === 'SIGNED_IN' && session) {
        console.log('Auth Provider - User signed in:', session.user.email)
        
        // Set cookies and localStorage for extension access
        const sessionData = {
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_at: session.expires_at ? session.expires_at * 1000 : Date.now() + (3600 * 1000),
          user_id: session.user.id,
          user_email: session.user.email || ''
        }
        setAuthCookies(sessionData)
        setSessionInStorage(sessionData)
        
      } else if (event === 'SIGNED_OUT') {
        console.log('Auth Provider - User signed out')
        
        // Clear cookies and localStorage
        clearAuthCookies()
        clearSessionFromStorage()
        
      } else if (event === 'TOKEN_REFRESHED' && session) {
        console.log('Auth Provider - Token refreshed for user:', session.user.email)
        
        // Update cookies and localStorage with new tokens
        const sessionData = {
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_at: session.expires_at ? session.expires_at * 1000 : Date.now() + (3600 * 1000),
          user_id: session.user.id,
          user_email: session.user.email || ''
        }
        setAuthCookies(sessionData)
        setSessionInStorage(sessionData)
      }
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, session, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 