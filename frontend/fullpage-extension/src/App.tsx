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
import { Store } from 'webext-redux';
import { Provider } from 'react-redux';
import { configureStore, EnhancedStore } from '@reduxjs/toolkit';
import { rootReducer, RootState } from './store';
import persistStateToStorage from './store/middleware/persistStateToStorage';
import syncToBackgroundMiddleware from './store/middleware/syncToBackgroundMiddleware';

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

function AppContent() {
  const { user, loading, isAuthenticated } = useAuth();
  const [showWelcome, setShowWelcome] = useState(true);
  const [shouldOpenSettings, setShouldOpenSettings] = useState(false);
  // const [store, setStore] = useState<any | null>(null);
  const [reduxReady, setReduxReady] = useState(false);
  const [store, setStore] = useState<EnhancedStore<RootState> | null>(null);

  console.log(loading, store, reduxReady);

  useEffect(() => {
    console.log('[tab] extension app loaded at', window.location.href);
  }, []);

  // Check if welcome should be shown for this session
  useEffect(() => {
    if (isAuthenticated) {
      // Initialize session when user is authenticated
      onboardingUtils.initializeSession();
      const shouldShow = onboardingUtils.shouldShowWelcome();
      setShowWelcome(shouldShow);
      
      // Initialize clipboard service
      ClipboardService.getInstance();
    } else {
      // Reset welcome state when user logs out
      setShowWelcome(true);
    }
  }, [isAuthenticated]);

  // useEffect(() => {
  //   console.log('initialising store')
  //   const proxyStore = new Store({ channelName: 'CONCIOUSLY_SYNC '});
  //   setStore(proxyStore);
  //   proxyStore.ready().then(() => {
  //     console.log('store initialised')
  //     setReduxReady(true);
  //   });
  // }, []);

  useEffect(() => {
    const createStoreWithPreloadedState = async () => {
      return new Promise<EnhancedStore<RootState>>((resolve, reject) => {
        chrome.storage.local.get(['reduxState'], (result) => {
          if (chrome.runtime.lastError) {
            console.error('Failed to load state from storage:', chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
            return;
          }

          // If not found, result.reduxState will be undefined
          // This is perfect - Redux will use initial state from reducers
          const preloadedState = result.reduxState || undefined;
          
          console.log('Creating store with preloaded state:', preloadedState ? 'found' : 'using defaults');
          
          const store = configureStore({
            reducer: rootReducer,
            preloadedState,
            middleware: (getDefaultMiddleware) =>
              getDefaultMiddleware()
                .concat(persistStateToStorage)
                .concat(syncToBackgroundMiddleware)
          });
          
          resolve(store);
        });
      });
    };

    const initStore = async () => {
      try {
        const storeInstance = await createStoreWithPreloadedState();
        setStore(storeInstance);
        console.log('Store initialized successfully');
      } catch (error) {
        console.error('Failed to initialize store:', error);
        // Fallback: create store without preloaded state
        const fallbackStore = configureStore({
          reducer: rootReducer,
          middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware()
              .concat(persistStateToStorage)
              .concat(syncToBackgroundMiddleware)
        });
        setStore(fallbackStore);
      }
      setReduxReady(true);
    };

    initStore();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        chrome.storage.local.get(['reduxState'], (result) => {
          if (result.reduxState) {
            console.log('[tab] visibilitychange: rehydrating reduxState');
            store?.dispatch({
              type: 'REHYDRATE_STATE',
              payload: result.reduxState,
            });
          }
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [store]);

  // Show loading state while checking authentication
  if (loading || !store || !reduxReady) {
    return (
      <LightDarkProvider>
        <BackgroundProvider>
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center text-white">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
              <p className="mt-2">Loading...</p>
            </div>
          </div>
        </BackgroundProvider>
      </LightDarkProvider>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LightDarkProvider>
        <BackgroundProvider>
          <FullscreenAuth onAuthSuccess={() => {
            // The AuthProvider will handle the state change
            console.log('Authentication successful');
          }} />
        </BackgroundProvider>
      </LightDarkProvider>
    );
  }

  // Show unified layout with conditional content
  return (
    <Provider store={store}>
      <LightDarkProvider>
        <BackgroundProvider>
          <TaskProvider>
            <NotesProvider>
              <UnifiedLayout
                showWelcome={showWelcome}
                onExit={() => setShowWelcome(true)}
                setShowWelcome={setShowWelcome}
              />
            </NotesProvider>
          </TaskProvider>
        </BackgroundProvider>
      </LightDarkProvider>
    </Provider>
  );
}

// Main App Component
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
