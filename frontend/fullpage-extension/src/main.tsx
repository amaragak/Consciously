import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, RootState } from './store';
import syncToBackgroundMiddleware from './store/middleware/syncToBackgroundMiddleware';
import persistStateToStorage from './store/middleware/persistStateToStorage';
import { Store } from 'webext-redux';
const proxyStore = new Store();

proxyStore.ready().then(() => {
  const root = ReactDOM.createRoot(document.getElementById('root')!);
  root.render(
    <React.StrictMode>
      <Provider store={proxyStore as any}> {/* You can create a proper AppDispatch/RootState if needed */}
        <App />
      </Provider>,
    </React.StrictMode>
  );
});



// console.log('[main] Extension loading without AWS dependencies...');

// const isValidReduxState = (data: any): data is Partial<RootState> => {
//   return typeof data === 'object' && data !== null;
// };

// const loadStateFromChromeStorage = async (): Promise<Partial<RootState> | undefined> => {
//   return new Promise((resolve) => {
//     chrome.storage.local.get('syncedReduxSlices', (result) => {
//       const state = result.syncedReduxSlices;
//       if (isValidReduxState(state)) {
//         console.log('[main] Loaded valid preloadedState from chrome.storage.local:', state);
//         resolve(state);
//       } else {
//         console.warn('[main] No valid preloadedState found in chrome.storage.local. Falling back to initialState.');
//         resolve(undefined);
//       }
//     });
//   });
// };

// const init = async () => {
//   const preloadedState = await loadStateFromChromeStorage();

//   const store = configureStore({
//     reducer: rootReducer,
//     preloadedState, // Falls back to each slice's initialState
//     middleware: (getDefaultMiddleware) =>
//       getDefaultMiddleware()
//         .concat(syncToBackgroundMiddleware)
//         .concat(persistStateToStorage),
//   });

//   console.log('[main] Redux store initialized with:', store.getState());

//   const root = ReactDOM.createRoot(document.getElementById('root')!);
//   root.render(
//     <React.StrictMode>
//       <Provider store={store}>
//         <App />
//       </Provider>
//     </React.StrictMode>
//   );
// };

// init();
