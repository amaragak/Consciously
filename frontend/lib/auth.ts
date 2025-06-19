import { supabase } from './supabase'

export interface AuthError {
  message: string
}

export interface AuthResponse {
  success: boolean
  error?: AuthError
}

/**
 * Send magic link to user's email
 */
export async function signInWithMagicLink(email: string): Promise<AuthResponse> {
  try {
    const redirectUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`
    console.log('Auth - Sending magic link with redirect URL:', redirectUrl)
    
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrl,
      },
    })

    if (error) {
      console.error('Auth - Magic link error:', error)
      return { success: false, error: { message: error.message } }
    }

    console.log('Auth - Magic link sent successfully')
    return { success: true }
  } catch (error) {
    console.error('Auth - Exception:', error)
    return { 
      success: false, 
      error: { message: 'An unexpected error occurred' } 
    }
  }
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      return { success: false, error: { message: error.message } }
    }

    return { success: true }
  } catch (error) {
    return { 
      success: false, 
      error: { message: 'An unexpected error occurred' } 
    }
  }
}

/**
 * Get current user session
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      return null
    }

    return user
  } catch (error) {
    return null
  }
}

/**
 * Get current session
 */
export async function getCurrentSession() {
  try {
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      return null
    }

    return session
  } catch (error) {
    return null
  }
} 