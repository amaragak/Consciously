import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './index';
import { createStorageListener } from './middleware/localStorageMiddleware';

interface ReduxProviderProps {
  children: React.ReactNode;
}

export const ReduxProvider: React.FC<ReduxProviderProps> = ({ children }) => {
  // useEffect(() => {
  //   // Set up storage listener for cross-tab synchronization
  //   const cleanup = createStorageListener(store);
    
  //   return cleanup;
  // }, []);

  return <Provider store={store}>{children}</Provider>;
}; 