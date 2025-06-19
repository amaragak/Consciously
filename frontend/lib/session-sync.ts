/**
 * Session synchronization utilities for sharing auth state between main app and extension
 */

export interface SessionData {
  access_token: string
  refresh_token: string
  expires_at: number
  user_id: string
  user_email: string
}

/**
 * Set authentication cookies that can be read by the extension
 */
export function setAuthCookies(sessionData: SessionData) {
  if (typeof document === 'undefined') return

  const expires = new Date(sessionData.expires_at).toUTCString()
  
  // Set cookies with proper domain and path
  document.cookie = `consciously_auth_token=${sessionData.access_token}; expires=${expires}; path=/; SameSite=Lax`
  document.cookie = `consciously_refresh_token=${sessionData.refresh_token}; expires=${expires}; path=/; SameSite=Lax`
  document.cookie = `consciously_user_id=${sessionData.user_id}; expires=${expires}; path=/; SameSite=Lax`
  document.cookie = `consciously_user_email=${sessionData.user_email}; expires=${expires}; path=/; SameSite=Lax`
  document.cookie = `consciously_expires_at=${sessionData.expires_at}; expires=${expires}; path=/; SameSite=Lax`
  
  console.log('Session sync - Auth cookies set for extension access')
}

/**
 * Clear authentication cookies
 */
export function clearAuthCookies() {
  if (typeof document === 'undefined') return

  const pastDate = new Date(0).toUTCString()
  
  document.cookie = `consciously_auth_token=; expires=${pastDate}; path=/`
  document.cookie = `consciously_refresh_token=; expires=${pastDate}; path=/`
  document.cookie = `consciously_user_id=; expires=${pastDate}; path=/`
  document.cookie = `consciously_user_email=; expires=${pastDate}; path=/`
  document.cookie = `consciously_expires_at=; expires=${pastDate}; path=/`
  
  console.log('Session sync - Auth cookies cleared')
}

/**
 * Get authentication data from cookies (for extension use)
 */
export function getAuthFromCookies(): SessionData | null {
  if (typeof document === 'undefined') return null

  const cookies = document.cookie.split(';').reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split('=')
    acc[key] = value
    return acc
  }, {} as Record<string, string>)

  const accessToken = cookies['consciously_auth_token']
  const refreshToken = cookies['consciously_refresh_token']
  const userId = cookies['consciously_user_id']
  const userEmail = cookies['consciously_user_email']
  const expiresAt = cookies['consciously_expires_at']

  if (!accessToken || !refreshToken || !userId || !userEmail || !expiresAt) {
    return null
  }

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_at: parseInt(expiresAt),
    user_id: userId,
    user_email: userEmail
  }
}

/**
 * Set session data in localStorage with a specific key format
 */
export function setSessionInStorage(sessionData: SessionData) {
  if (typeof localStorage === 'undefined') return

  localStorage.setItem('consciously_session', JSON.stringify(sessionData))
  console.log('Session sync - Session data stored in localStorage')
}

/**
 * Get session data from localStorage
 */
export function getSessionFromStorage(): SessionData | null {
  if (typeof localStorage === 'undefined') return null

  try {
    const sessionStr = localStorage.getItem('consciously_session')
    if (!sessionStr) return null

    const sessionData = JSON.parse(sessionStr)
    
    // Check if session is expired
    if (sessionData.expires_at && Date.now() > sessionData.expires_at) {
      localStorage.removeItem('consciously_session')
      return null
    }

    return sessionData
  } catch (error) {
    console.error('Session sync - Error parsing session from localStorage:', error)
    return null
  }
}

/**
 * Clear session data from localStorage
 */
export function clearSessionFromStorage() {
  if (typeof localStorage === 'undefined') return

  localStorage.removeItem('consciously_session')
  console.log('Session sync - Session data cleared from localStorage')
} 