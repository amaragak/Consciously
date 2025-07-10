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

const STORAGE_KEY = 'consciously_redux_state';

export const localStorageSyncMiddleware: Middleware<{}, RootState> = (store) => (next) => (action: any) => {
  // Let the action go through first
  const result = next(action);
  
  // Get the new state
  const newState = store.getState();
  
  // Check if this action affects any synced state
  const shouldSync = SYNCED_STATE_KEYS.some(key => {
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