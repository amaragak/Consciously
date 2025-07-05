const WELCOME_SESSION_KEY = 'consciously-welcome-shown';
const CURRENT_SESSION_KEY = 'consciously-current-session';

export const onboardingUtils = {
  // Check if welcome has been shown for current session
  hasShownWelcomeThisSession: (): boolean => {
    const currentSession = sessionStorage.getItem(CURRENT_SESSION_KEY);
    const welcomeShownSession = localStorage.getItem(WELCOME_SESSION_KEY);
    return currentSession === welcomeShownSession;
  },

  // Mark welcome as shown for current session
  markWelcomeShown: (): void => {
    const currentSession = sessionStorage.getItem(CURRENT_SESSION_KEY) || Date.now().toString();
    localStorage.setItem(WELCOME_SESSION_KEY, currentSession);
  },

  // Initialize new session (call when user signs in)
  initializeSession: (): void => {
    const newSessionId = Date.now().toString();
    sessionStorage.setItem(CURRENT_SESSION_KEY, newSessionId);
  },

  // Check if this is a new session (welcome should be shown)
  shouldShowWelcome: (): boolean => {
    const currentSession = sessionStorage.getItem(CURRENT_SESSION_KEY);
    const welcomeShownSession = localStorage.getItem(WELCOME_SESSION_KEY);
    
    // If no current session, initialize one
    if (!currentSession) {
      onboardingUtils.initializeSession();
      return true;
    }
    
    // If welcome hasn't been shown for this session, show it
    return currentSession !== welcomeShownSession;
  },

  // Reset welcome state (for testing/debugging)
  resetWelcome: (): void => {
    localStorage.removeItem(WELCOME_SESSION_KEY);
    sessionStorage.removeItem(CURRENT_SESSION_KEY);
  }
};

// For debugging - add to window object in development
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  (window as any).onboardingUtils = onboardingUtils;
} 