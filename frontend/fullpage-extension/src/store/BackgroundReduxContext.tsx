// contexts/BackgroundReduxContext.tsx
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { RootState } from '../store';

interface BackgroundReduxContextType {
  dispatch: (action: any) => Promise<void>;
  isReady: boolean;
  error: string | null;
}

const BackgroundReduxContext = createContext<BackgroundReduxContextType | null>(null);

export const useBackgroundDispatch = () => {
  const context = useContext(BackgroundReduxContext);
  if (!context) {
    throw new Error('useBackgroundDispatch must be used within BackgroundReduxProvider');
  }
  return context;
};

interface BackgroundReduxProviderProps {
  children: React.ReactNode;
}

export const BackgroundReduxProvider: React.FC<BackgroundReduxProviderProps> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize connection to background script
  useEffect(() => {
    const initializeConnection = async () => {
      try {
        const response = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
        
        if (response.success) {
          setIsReady(true);
          console.log('[BackgroundRedux] Connection established');
        } else {
          setError(response.error || 'Failed to connect');
        }
      } catch (err) {
        setError('Failed to communicate with background script');
        console.error('[BackgroundRedux] Connection error:', err);
      }
    };

    initializeConnection();
  }, []);

  // Dispatch action to background script
  const dispatch = useCallback(async (action: any) => {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'DISPATCH_ACTION',
        action
      });

      if (!response.success) {
        console.error('[BackgroundRedux] Failed to dispatch action:', response.error);
        throw new Error(response.error);
      }
    } catch (err) {
      console.error('[BackgroundRedux] Error dispatching action:', err);
      throw err;
    }
  }, []);

  const value = {
    dispatch,
    isReady,
    error
  };

  return (
    <BackgroundReduxContext.Provider value={value}>
      {children}
    </BackgroundReduxContext.Provider>
  );
};