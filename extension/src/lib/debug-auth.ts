/**
 * Debug utilities for authentication troubleshooting
 */

export async function debugAuthState() {
  console.log('=== EXTENSION AUTH DEBUG ===')
  
  // Check environment variables
  console.log('Environment Variables:', {
    VITE_SUPABASE_URL: (import.meta as any).env?.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: (import.meta as any).env?.VITE_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET',
    NODE_ENV: (import.meta as any).env?.NODE_ENV,
    MODE: (import.meta as any).env?.MODE
  })
  
  // Check Chrome APIs
  console.log('Chrome APIs Available:', {
    chrome: typeof chrome !== 'undefined',
    storage: typeof chrome !== 'undefined' && !!chrome.storage,
    cookies: typeof chrome !== 'undefined' && !!chrome.cookies,
    runtime: typeof chrome !== 'undefined' && !!chrome.runtime
  })
  
  // Check cookies from all localhost ports
  if (typeof chrome !== 'undefined' && chrome.cookies) {
    const ports = ['3000', '3001', '3002']
    
    for (const port of ports) {
      try {
        console.log(`Checking cookies on localhost:${port}...`)
        const cookies = await Promise.all([
          chrome.cookies.get({ url: `http://localhost:${port}`, name: 'consciously_auth_token' }),
          chrome.cookies.get({ url: `http://localhost:${port}`, name: 'consciously_refresh_token' }),
          chrome.cookies.get({ url: `http://localhost:${port}`, name: 'consciously_user_email' }),
        ])
        
        const [authToken, refreshToken, userEmail] = cookies
        
        console.log(`Port ${port} cookies:`, {
          authToken: authToken?.value ? 'FOUND' : 'NOT FOUND',
          refreshToken: refreshToken?.value ? 'FOUND' : 'NOT FOUND',
          userEmail: userEmail?.value || 'NOT FOUND'
        })
      } catch (error) {
        console.log(`Error checking port ${port}:`, error)
      }
    }
  }
  
  // Check extension storage
  if (typeof chrome !== 'undefined' && chrome.storage) {
    try {
      const storage = await chrome.storage.local.get(null)
      console.log('Extension Storage:', Object.keys(storage))
      
      if (storage.consciously_session) {
        try {
          const session = JSON.parse(storage.consciously_session)
          console.log('Stored Session:', {
            user_email: session.user_email,
            expires_at: new Date(session.expires_at).toISOString(),
            expired: Date.now() > session.expires_at
          })
        } catch (e) {
          console.log('Error parsing stored session:', e)
        }
      }
    } catch (error) {
      console.log('Error checking extension storage:', error)
    }
  }
  
  console.log('=== END AUTH DEBUG ===')
} 