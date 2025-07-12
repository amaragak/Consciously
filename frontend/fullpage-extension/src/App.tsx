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
import { ReduxProvider } from './store/ReduxProvider';
import { store as myStore } from './store';
import { getTabSyncId } from './store/middleware/partialStorageSync';
import { Store } from 'webext-redux';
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

let hasRehydrated = false;

declare global {
  interface Window {
    __hasRegisteredReduxSyncListener?: boolean;
  }
}

// if (!window.__hasRegisteredReduxSyncListener) {
//   window.__hasRegisteredReduxSyncListener = true;

//   chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//     if (message.type === 'SYNC_ACTION' && message.action) {
//       console.log('[tab] received SYNC_ACTION:', message.action);
//       store.dispatch({
//         ...message.action,
//         meta: { ...message.action.meta, synced: true },
//       });

//       chrome.storage.local.set({ reduxState: store.getState() }, () => {
//         console.log('[tab] updated reduxState in storage after SYNC_ACTION');
//       });
//     }
//   });

//   const bc = new BroadcastChannel('redux_sync');
//   bc.onmessage = (event) => {
//     if (event.data?.type === 'SYNC_ACTION') {
//       console.log('[tab] received BroadcastChannel SYNC_ACTION:', event.data.action);
//       store.dispatch({
//         ...event.data.action,
//         meta: { ...event.data.action.meta, synced: true },
//       });
//     }
//   };
// }

function AppContent() {
  const { user, loading, isAuthenticated } = useAuth();
  const [showWelcome, setShowWelcome] = useState(true);
  const [shouldOpenSettings, setShouldOpenSettings] = useState(false);
  const [store, setStore] = useState<any | null>(null);
  const [reduxReady, setReduxReady] = useState(false)

  console.log('showWelcome', showWelcome);

  // useEffect(() => {
  //   const handleVisibilityChange = () => {
  //     if (document.visibilityState === 'visible') {
  //       chrome.storage.local.get('reduxState', (result) => {
  //         if (result.reduxState) {
  //           console.log('[tab] visibilitychange: rehydrating reduxState');
  //           store.dispatch({
  //             type: 'REHYDRATE_STATE',
  //             payload: result.reduxState,
  //           });
  //         }
  //       });
  //     }
  //   };
  
  //   document.addEventListener('visibilitychange', handleVisibilityChange);
  //   return () => {
  //     document.removeEventListener('visibilitychange', handleVisibilityChange);
  //   };
  // }, []);

  // useEffect(() => {
  //   if (!hasRehydrated) {
  //     chrome.storage.local.get('reduxState', (result) => {
  //       if (result.reduxState) {
  //         store.dispatch({
  //           type: 'REHYDRATE_STATE',
  //           payload: result.reduxState,
  //         });
  //       }
  //       hasRehydrated = true;
  //     });
  //   }
  // }, [])

  // useEffect(() => {
  //   const handleVisibilityChange = () => {
  //     if (document.visibilityState === 'visible') {
  //       chrome.storage.local.get('syncedReduxSlices', (result) => {
  //         console.log('[rehydrate] Fetched from storage:', result.syncedReduxSlices);
  //         if (result.syncedReduxSlices) {
  //           store.dispatch({ type: 'REHYDRATE_STATE', payload: result.syncedReduxSlices })
  //         }
  //       });
  //     }
  //   };
  
  //   document.addEventListener('visibilitychange', handleVisibilityChange);
  //   return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  // }, []);

  // useEffect(() => {
  //   const tabId = getTabSyncId();

  //   const handleStorageChange = ((changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
  //     if (areaName === 'local' && changes.syncedReduxSlices) {
  //       chrome.storage.local.get('syncSource', (result) => {
  //         if (result.syncSource !== tabId) {
  //           console.log('[rehydrate] Detected change from another tab');
  //           store.dispatch({
  //             type: 'REHYDRATE_STATE',
  //             payload: changes.syncedReduxSlices.newValue,
  //             meta: { fromStorage: true }
  //           });
  //         } else {
  //           console.log('[rehydrate] Ignored own tab sync');
  //         }
  //       });
  //     }
  //   }) as unknown as Parameters<typeof chrome.storage.onChanged.addListener>[0];

  //   chrome.storage.onChanged.addListener(handleStorageChange);

  //   return () => {
  //     chrome.storage.onChanged.removeListener(handleStorageChange);
  //   };
  // }, []);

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

  useEffect(() => {
    console.log('initialising store')
    const proxyStore = new Store({ channelName: 'CONCIOUSLY_SYNC '});
    setStore(proxyStore);
    proxyStore.ready().then(() => {
      console.log('store initialised')
      setReduxReady(true);
    });
  }, []);

  // Show loading state while checking authentication
  if (loading || (!store && !reduxReady)) {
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
                // onStartFocusMode={(mode?: "FOCUS" | "BREAK") => setShowWelcome(false)}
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
