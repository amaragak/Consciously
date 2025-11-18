// App.tsx
import React, { useState, useEffect } from 'react';
import { TaskProvider } from './context/task-context';
import { NotesProvider } from './context/notes-context';
import FullscreenAuth from './components/auth/fullscreen-auth';
import { AuthProvider, useAuth } from './context/auth-context';
import { LightDarkProvider } from './context/light-dark-context';
import BackgroundProvider from './components/shared/background-provider';
import UnifiedLayout from './components/unified-layout';
import { onboardingUtils } from './utils/onboarding';
import { Amplify } from 'aws-amplify';
import ClipboardService from './services/ClipboardService';
import { createBackgroundSyncedStore } from './store/backgroundSyncedStore';
import { BackgroundReduxProvider } from './store/BackgroundReduxContext';
import { Provider } from 'react-redux';

const awsconfig = {
  Auth: {
    region: import.meta.env.VITE_REGION,
    userPoolId: import.meta.env.VITE_USER_POOL_ID,
    userPoolWebClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
    mandatorySignIn: import.meta.env.VITE_MANDATORY_SIGN_IN === 'true',
  },
};

console.log('Configuring amplify:', awsconfig);
Amplify.configure(awsconfig);

// Initialize store once at module level
let storeInstance: any = null;

const getStore = async () => {
  if (!storeInstance) {
    try {
      // Get initial state from background (if available)
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
        try {
          const response = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
          const initialState = response?.success ? response.state : undefined;
          storeInstance = createBackgroundSyncedStore(initialState);
          console.log('[App] Store initialized with background state');
        } catch (msgError) {
          // If message fails, just create store without initial state
          console.log('[App] Could not get background state, creating store without it');
          storeInstance = createBackgroundSyncedStore();
        }
      } else {
        // Dev mode - no chrome.runtime available
        console.log('[App] Dev mode: Creating store without background sync');
        storeInstance = createBackgroundSyncedStore();
      }
    } catch (error) {
      console.error('[App] Failed to initialize store:', error);
      storeInstance = createBackgroundSyncedStore();
    }
  }
  return storeInstance;
};

function ReduxProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStore()
      .then(setStore)
      .catch((err) => {
        console.error('[ReduxProvider] Failed to get store:', err);
        setError('Failed to initialize Redux store');
      });
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-500">
          <p>Error: {error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <LightDarkProvider>
        <BackgroundProvider>
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center text-white">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
              <p className="mt-2">Initializing...</p>
            </div>
          </div>
        </BackgroundProvider>
      </LightDarkProvider>
    );
  }

  return (
    <Provider store={store}>
      <BackgroundReduxProvider>
        {children}
      </BackgroundReduxProvider>
    </Provider>
  );
}

function AppContent() {
  console.log('📱 AppContent rendering...');
  const { user, loading, isAuthenticated } = useAuth();
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    console.log('[tab] extension app loaded at', window.location.href);
    console.log('[AppContent] Auth state:', { loading, isAuthenticated, hasUser: !!user });
  }, [loading, isAuthenticated, user]);

  // Check if welcome should be shown for this session
  // COMMENTED OUT FOR DEV: Skip auth checks
  // useEffect(() => {
  //   if (isAuthenticated) {
  //     onboardingUtils.initializeSession();
  //     const shouldShow = onboardingUtils.shouldShowWelcome();
  //     setShowWelcome(shouldShow);
  //     
  //     // Initialize clipboard service
  //     ClipboardService.getInstance();
  //   } else {
  //     setShowWelcome(true);
  //   }
  // }, [isAuthenticated]);

  // Initialize clipboard service (dev mode - skip auth)
  useEffect(() => {
    onboardingUtils.initializeSession();
    setShowWelcome(true);
    ClipboardService.getInstance();
  }, []);

  // COMMENTED OUT FOR DEV: Skip loading state
  // // Show loading state while checking authentication
  // if (loading) {
  //   return (
  //     <LightDarkProvider>
  //       <BackgroundProvider>
  //         <div className="min-h-screen flex items-center justify-center">
  //           <div className="text-center text-white">
  //             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
  //             <p className="mt-2">Loading...</p>
  //           </div>
  //         </div>
  //       </BackgroundProvider>
  //     </LightDarkProvider>
  //   );
  // }

  // COMMENTED OUT FOR DEV: Skip login screen
  // // Show login screen if not authenticated
  // if (!isAuthenticated) {
  //   return (
  //     <LightDarkProvider>
  //       <BackgroundProvider>
  //         <FullscreenAuth onAuthSuccess={() => {
  //           console.log('Authentication successful');
  //         }} />
  //       </BackgroundProvider>
  //     </LightDarkProvider>
  //   );
  // }

  // Show unified layout with conditional content (DEV MODE: Always show, skip auth)
  return (
    <ReduxProvider>
      <LightDarkProvider>
        <BackgroundProvider>
          <TaskProvider>
            <NotesProvider>
              <UnifiedLayout />
            </NotesProvider>
          </TaskProvider>
        </BackgroundProvider>
      </LightDarkProvider>
    </ReduxProvider>
  );
}

// Main App Component
function App() {
  console.log('🎨 App component rendering...');
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;