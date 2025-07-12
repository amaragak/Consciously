// store/backgroundSyncedStore.ts
import { configureStore, Middleware, UnknownAction } from '@reduxjs/toolkit';
import { rootReducer, RootState } from './index';

// Middleware to sync actions to background script
const backgroundSyncMiddleware: Middleware<{}, RootState> = (store) => (next) => (action) => {
  // Apply action locally first for immediate UI updates
  const result = next(action);
  
  // Skip certain actions that shouldn't sync
  if ((action as any).type === 'REHYDRATE_STATE' || (action as any).meta?.skipSync) {
    return result;
  }

  // Send action to background script (don't await to keep UI responsive)
  chrome.runtime.sendMessage({
    type: 'DISPATCH_ACTION',
    action: action
  }).catch((error) => {
    console.error('[Store] Failed to sync action to background:', error);
  });

  return result;
};

// Create store factory
export const createBackgroundSyncedStore = (initialState?: Partial<RootState>) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: initialState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
        .concat(backgroundSyncMiddleware)
  });

  // Listen for state updates from background script
  chrome.runtime.onMessage.addListener((message: { type: string; state?: RootState }) => {
    if (message.type === 'STATE_UPDATED' && message.state) {
      console.log('[Store] Received state update from background:', message.state);
      
      // Dispatch background state update action
      store.dispatch({
        type: 'REHYDRATE_STATE',
        payload: message.state
      });
    }
  });

  // Handle tab visibility changes
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible') {
      console.log('[Store] Tab became visible, requesting fresh state');
      try {
        const response = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
        if (response.success && response.state) {
          console.log('[Store] Rehydrating with fresh state:', response.state);
          store.dispatch({
            type: 'REHYDRATE_STATE',
            payload: response.state
          });
        }
      } catch (error) {
        console.error('[Store] Failed to rehydrate on visibility change:', error);
      }
    }
  });

  return store;
};