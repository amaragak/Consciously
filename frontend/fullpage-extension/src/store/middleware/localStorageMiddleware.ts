import { Middleware } from '@reduxjs/toolkit';
import { RootState } from '../index';

// Define which state keys should be synced to localStorage
const SYNCED_STATE_KEYS = [
  'activeMenu',
  'showWelcome',
  'showCalendar',
  'showBreakLibrary',
  'showTimer',
  'isSettingsMinimized',
  'widgetPanelTitle',
] as const;

type SyncedStateKey = typeof SYNCED_STATE_KEYS[number];

// Create a unique key for this extension's localStorage
const STORAGE_KEY = 'consciously_redux_state';

export const localStorageMiddleware: Middleware<{}, RootState> = (store) => (next) => (action: any) => {
  // Let the action go through first
  const result = next(action);
  
  // Get the new state
  const newState = store.getState();
  
  // Check if this action affects any synced state
  const shouldSync = SYNCED_STATE_KEYS.some(key => {
    // Check if the action type suggests it might affect this key
    const actionType = (action.type || '').toLowerCase();
    const keyName = key.toLowerCase();
    return actionType.includes(keyName);
  });
  
  if (shouldSync) {
    // Extract only the synced state keys
    const syncedState: Record<string, any> = {};
    SYNCED_STATE_KEYS.forEach(key => {
      if (key in newState.page) {
        syncedState[key] = newState.page[key];
      }
    });
    
    // Save to localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(syncedState));
      console.log('Redux state synced to localStorage:', syncedState);
    } catch (error) {
      console.error('Failed to sync state to localStorage:', error);
    }
  }
  
  return result;
};

// Function to load initial state from localStorage
export const loadStateFromStorage = (): Partial<RootState['page']> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      console.log('Loaded state from localStorage:', parsed);
      return parsed;
    }
  } catch (error) {
    console.error('Failed to load state from localStorage:', error);
  }
  return {};
};

// Function to listen for storage changes from other tabs
export const createStorageListener = (store: any) => {
  const handleStorageChange = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const newState = JSON.parse(event.newValue);
        console.log('Received state change from other tab:', newState);
        
        // Dispatch actions to update the store
        Object.entries(newState).forEach(([key, value]) => {
          const actionType = `page/set${key.charAt(0).toUpperCase() + key.slice(1)}`;
          store.dispatch({ type: actionType, payload: value });
        });
      } catch (error) {
        console.error('Failed to parse state from storage event:', error);
      }
    }
  };
  
  // Add the listener
  window.addEventListener('storage', handleStorageChange);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
}; 