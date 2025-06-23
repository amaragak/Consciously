import { Auth } from 'aws-amplify';

export interface AuthError {
  message: string
}

export interface AuthResponse {
  success: boolean
  error?: AuthError
}

/**
 * Sign in with email and password
 */
export async function signInWithPassword(email: string, password: string): Promise<AuthResponse> {
  try {
    console.log('Extension - Signing in with password:', email)
    
    const user = await Auth.signIn(email, password);
    
    console.log('Extension - Sign in successful')
    return { success: true }
  } catch (error: any) {
    console.error('Extension - Sign in error:', error)
    return { 
      success: false, 
      error: { message: error.message || 'Failed to sign in' } 
    }
  }
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<AuthResponse> {
  try {
    await Auth.signOut();
    return { success: true }
  } catch (error: any) {
    return { 
      success: false, 
      error: { message: error.message || 'Failed to sign out' } 
    }
  }
}

/**
 * Get current user
 */
export async function getCurrentUser() {
  try {
    const user = await Auth.currentAuthenticatedUser();
    return user;
  } catch (error) {
    return null;
  }
}

/**
 * Get current session
 */
export async function getCurrentSession() {
  try {
    const session = await Auth.currentSession();
    return session;
  } catch (error) {
    return null;
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    await Auth.currentSession();
    return true;
  } catch (error) {
    return false;
  }
} 