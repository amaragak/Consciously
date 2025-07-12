import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './index';
// import { createStorageListener } from './middleware/localStorageMiddleware';
import { Store } from 'webext-redux';

// interface ReduxProviderProps {
//   children: React.ReactNode;
// }

// export const ReduxProvider: React.FC<ReduxProviderProps> = ({ children }) => {
//   // useEffect(() => {
//   //   // Set up storage listener for cross-tab synchronization
//   //   const cleanup = createStorageListener(store);
    
//   //   return cleanup;
//   // }, []);

//   return <Provider store={store}>{children}</Provider>;
// }; 

export const ReduxProvider = ({ children }: { children: React.ReactNode }) => {
  const [store, setStore] = useState<any | null>(null);

  useEffect(() => {
    const proxyStore = new Store();
    proxyStore.ready().then(() => {
      setStore(proxyStore);
    });
  }, []);

  if (!store) return null; // or loading spinner

  return <Provider store={store}>{children}</Provider>;
}
