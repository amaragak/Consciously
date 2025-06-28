import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { getStorage } from './web-storage'

// The Vite build process will replace these variables with the correct values.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

console.log('🔧 Web Supabase Config Debug:', { 
  url: supabaseUrl, 
  keyLength: supabaseAnonKey?.length,
  keyPreview: supabaseAnonKey?.substring(0, 20) + '...',
  envVars: import.meta.env,
  hasValidKey: supabaseAnonKey !== 'REPLACE_WITH_CORRECT_ANON_KEY'
})

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your-project')) {
  console.error('❌ Supabase environment variables not set correctly!')
  console.error('URL:', supabaseUrl)
  console.error('Key length:', supabaseAnonKey?.length)
}

// Get storage instance
const storage = getStorage()

// Create the main Supabase client for authentication
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true, // Web app can handle URL redirects
    storage: {
      getItem: (key: string) => {
        return storage.get(key)
      },
      setItem: (key: string, value: string) => {
        return storage.set(key, value)
      },
      removeItem: (key: string) => {
        return storage.remove(key)
      },
    },
  }
})

// Create an authenticated Supabase client using a JWT token
export function createAuthenticatedClient(accessToken: string): SupabaseClient {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false, // We'll handle token refresh manually
      persistSession: false,   // Don't persist since we're using external token
      detectSessionInUrl: false,
    }
  })
}

// Get authenticated client for current user
export async function getAuthenticatedClient(): Promise<SupabaseClient | null> {
  try {
    // First try to get session from Supabase auth
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (session?.access_token) {
      console.log('✅ Using Supabase session token for authenticated client')
      return createAuthenticatedClient(session.access_token)
    }

    // If no Supabase session, try to get from main app session
    const { getSessionFromMainApp } = await import('./session-sync')
    const mainAppSession = await getSessionFromMainApp()
    
    if (mainAppSession?.access_token) {
      console.log('✅ Using main app session token for authenticated client')
      return createAuthenticatedClient(mainAppSession.access_token)
    }

    console.log('❌ No authenticated session found')
    return null
  } catch (error) {
    console.error('❌ Error creating authenticated client:', error)
    return null
  }
}

// Test connection with authentication
export async function testAuthenticatedConnection(): Promise<boolean> {
  try {
    const authClient = await getAuthenticatedClient()
    
    if (!authClient) {
      console.log('❌ No authenticated client available')
      return false
    }

    const { data, error } = await authClient
      .from('breaks')
      .select('count', { count: 'exact', head: true })

    if (error) {
      console.error('❌ Authenticated connection test failed:', error.message)
      return false
    } else {
      console.log('✅ Authenticated connection successful! Found', data, 'breaks in database.')
      return true
    }
  } catch (error) {
    console.error('❌ Authenticated connection test error:', error)
    return false
  }
}

// Test basic connection on load (for debugging)
supabase.from('breaks').select('count', { count: 'exact', head: true }).then(({ error, count }) => {
  if (error) {
    console.error('❌ Basic Supabase connection test failed:', error.message)
    if (error.message.includes('Invalid API key')) {
      console.error('🔑 API Key is invalid! This is expected - we need authenticated sessions.')
      console.log('🔄 Testing authenticated connection...')
      testAuthenticatedConnection()
    }
  } else {
    console.log('✅ Basic Supabase connection successful! Found', count, 'breaks in database.')
  }
}) 