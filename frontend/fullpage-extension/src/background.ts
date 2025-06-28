// Background service worker for Consciously Extension

// @ts-ignore
chrome.action.onClicked.addListener((tab: any) => {
  // Open the focus app in a new tab
  // @ts-ignore
  chrome.tabs.create({
    // @ts-ignore
    url: chrome.runtime.getURL('newtab.html')
  });
});

// Handle installation
// @ts-ignore
chrome.runtime.onInstalled.addListener(() => {
  console.log('Consciously Extension installed');
});

// Listen for tab updates to detect when user visits the main app
// @ts-ignore
chrome.tabs.onUpdated.addListener((tabId: number, changeInfo: any, tab: any) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Check if the tab is the main Consciously app
    if (tab.url.includes('localhost:3001') || tab.url.includes('localhost:3002') || tab.url.includes('consciously.app')) {
      console.log('Consciously Extension - Main app detected:', tab.url)
      
      // Inject content script to check authentication state
      // @ts-ignore
      chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: () => {
          // Check if user is authenticated in the main app
          const checkAuthState = () => {
            try {
              // Check localStorage for Supabase session
              const keys = Object.keys(localStorage)
              const supabaseKeys = keys.filter(key => key.includes('supabase') && key.includes('auth'))
              
              if (supabaseKeys.length > 0) {
                console.log('Consciously Extension - Auth session found in main app')
                // @ts-ignore
                chrome.runtime.sendMessage({ 
                  type: 'AUTH_STATE_CHANGED', 
                  authenticated: true,
                  source: 'main_app'
                })
              }
            } catch (error) {
              console.error('Consciously Extension - Error checking auth state:', error)
            }
          }
          
          // Check immediately and also after a delay
          checkAuthState()
          setTimeout(checkAuthState, 2000)
        }
      }).catch((error: any) => {
        console.error('Consciously Extension - Error injecting script:', error)
      })
    }
  }
})

// Handle messages from content scripts or popup
// @ts-ignore
chrome.runtime.onMessage.addListener((request: any, sender: any, sendResponse: any) => {
  if (request.action === 'openFocusApp') {
    // @ts-ignore
    chrome.tabs.create({
      // @ts-ignore
      url: chrome.runtime.getURL('newtab.html')
    });
    sendResponse({ success: true });
  } else if (request.type === 'AUTH_STATE_CHANGED') {
    console.log('Consciously Extension - Auth state changed:', request.authenticated, 'from:', request.source)
    
    // Store auth state in extension storage
    // @ts-ignore
    chrome.storage.local.set({ 
      isAuthenticated: request.authenticated,
      lastAuthCheck: Date.now()
    })
    
    // Broadcast to all extension pages
    // @ts-ignore
    chrome.runtime.sendMessage(request)
  } else if (request.type === 'AUTH_SUCCESS') {
    console.log('Consciously Extension - Authentication successful, tokens received')
    
    // Store auth state
    // @ts-ignore
    chrome.storage.local.set({ 
      isAuthenticated: true,
      lastAuthCheck: Date.now()
    })
    
    // Broadcast authentication success to all extension pages
    // @ts-ignore
    chrome.runtime.sendMessage({
      type: 'AUTH_STATE_CHANGED',
      authenticated: true,
      source: 'magic_link'
    })
  }
  
  sendResponse({ received: true })
  return true;
}); 