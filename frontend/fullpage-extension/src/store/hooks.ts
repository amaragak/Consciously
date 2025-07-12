import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './index';
import { useState, useEffect, useCallback } from 'react';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const useBackgroundRedux = () => {
  const [state, setState] = useState<RootState | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get initial state from background
  useEffect(() => {
    const getInitialState = async () => {
      try {
        const response = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
        
        if (response.success) {
          setState(response.state);
          setIsReady(true);
          console.log('[Tab] Initial state loaded:', response.state);
        } else {
          setError(response.error || 'Failed to get state');
        }
      } catch (err) {
        setError('Failed to communicate with background script');
        console.error('[Tab] Error getting initial state:', err);
      }
    };

    getInitialState();
  }, []);

  // Listen for state updates from background script
  useEffect(() => {
    const handleMessage = (message: any) => {
      if (message.type === 'STATE_UPDATED') {
        console.log('[Tab] Received state update:', message.state);
        setState(message.state);
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  // Handle tab visibility changes - request fresh state
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && isReady) {
        try {
          const response = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
          if (response.success) {
            setState(response.state);
            console.log('[Tab] Rehydrated state on visibility change');
          }
        } catch (err) {
          console.error('[Tab] Error rehydrating state:', err);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isReady]);

  // Dispatch action to background script
  const dispatch = useCallback(async (action: any) => {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'DISPATCH_ACTION',
        action
      });

      if (response.success) {
        // Optimistically update local state
        setState(response.state);
        console.log('[Tab] Action dispatched successfully:', action);
      } else {
        console.error('[Tab] Failed to dispatch action:', response.error);
        throw new Error(response.error);
      }
    } catch (err) {
      console.error('[Tab] Error dispatching action:', err);
      throw err;
    }
  }, []);

  return {
    state,
    dispatch,
    isReady,
    error
  };
};
