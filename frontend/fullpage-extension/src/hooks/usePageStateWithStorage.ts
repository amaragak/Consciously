import { useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import {
  setCurrentPage,
  setShowWelcome,
  setActiveMenu,
  setShowCalendar,
  setShowBreakLibrary,
  setShowTimer,
  setIsSettingsMinimized,
  setWidgetPanelTitle,
  resetPageState,
} from '../store/slices/pageSlice';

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

export const usePageStateWithStorage = () => {
  const dispatch = useAppDispatch();

  // Load initial state from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        console.log('Loaded state from localStorage:', parsed);
        
        // Dispatch actions to update the store with stored values
        Object.entries(parsed).forEach(([key, value]) => {
          switch (key) {
            case 'activeMenu':
              dispatch(setActiveMenu(value as string | null));
              break;
            case 'showWelcome':
              dispatch(setShowWelcome(value as boolean));
              break;
            case 'showCalendar':
              dispatch(setShowCalendar(value as boolean));
              break;
            case 'showBreakLibrary':
              dispatch(setShowBreakLibrary(value as boolean));
              break;
            case 'showTimer':
              dispatch(setShowTimer(value as boolean));
              break;
            case 'isSettingsMinimized':
              dispatch(setIsSettingsMinimized(value as boolean));
              break;
            case 'widgetPanelTitle':
              dispatch(setWidgetPanelTitle(value as string));
              break;
          }
        });
      }
    } catch (error) {
      console.error('Failed to load state from localStorage:', error);
    }
  }, [dispatch]);

  // Listen for storage changes from other tabs
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const newState = JSON.parse(event.newValue);
          console.log('Received state change from other tab:', newState);
          
          // Dispatch actions to update the store
          Object.entries(newState).forEach(([key, value]) => {
            switch (key) {
              case 'activeMenu':
                dispatch(setActiveMenu(value as string | null));
                break;
              case 'showWelcome':
                dispatch(setShowWelcome(value as boolean));
                break;
              case 'showCalendar':
                dispatch(setShowCalendar(value as boolean));
                break;
              case 'showBreakLibrary':
                dispatch(setShowBreakLibrary(value as boolean));
                break;
              case 'showTimer':
                dispatch(setShowTimer(value as boolean));
                break;
              case 'isSettingsMinimized':
                dispatch(setIsSettingsMinimized(value as boolean));
                break;
              case 'widgetPanelTitle':
                dispatch(setWidgetPanelTitle(value as string));
                break;
            }
          });
        } catch (error) {
          console.error('Failed to parse state from storage event:', error);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [dispatch]);

  // Return only the actions, not the state
  return {
    setCurrentPage,
    setShowWelcome,
    setActiveMenu,
    setShowCalendar,
    setShowBreakLibrary,
    setShowTimer,
    setIsSettingsMinimized,
    setWidgetPanelTitle,
    resetPageState,
  };
}; 