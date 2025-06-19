import { supabase } from './supabase'

export interface AuthError {
  message: string
}

export interface AuthResponse {
  success: boolean
  error?: AuthError
}

/**
 * Send magic link to user's email directly from extension
 */
export async function signInWithMagicLink(email: string): Promise<AuthResponse> {
  try {
    console.log('Extension - Sending magic link to:', email)
    
    // Send magic link directly from extension
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        // Redirect to the extension's auth success page
        emailRedirectTo: `chrome-extension://${chrome.runtime.id}/auth-success.html`
      }
    })
    
    if (error) {
      console.error('Extension - Magic link error:', error)
      return { 
        success: false, 
        error: { message: error.message } 
      }
    }

    console.log('Extension - Magic link sent successfully')
    return { success: true }
  } catch (error) {
    console.error('Extension - Failed to send magic link:', error)
    return { 
      success: false, 
      error: { message: 'Failed to send magic link' } 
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

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getCurrentSession()
  return !!session
} 