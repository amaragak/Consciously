import { Middleware, isAction } from '@reduxjs/toolkit';

const bc = new BroadcastChannel('redux_sync');

const syncToBackgroundMiddleware: Middleware = (store) => (next) => (action) => {
  if (isAction(action)) {
    console.log('[middleware] seen:', action);

    const isSynced = (action as any)?.meta?.synced;
    const isRehydrate = action.type === 'REHYDRATE_STATE';

    // Only forward if not already synced and not a rehydration action
    if (!isSynced && !isRehydrate) {
      bc.postMessage({ type: 'SYNC_ACTION', action });

      console.log('[middleware] sending to background:', action);
      chrome.runtime.sendMessage(
        { type: 'REDUX_ACTION', action },
        () => {
          if (chrome.runtime.lastError) {
            console.warn('[middleware] sendMessage error:', chrome.runtime.lastError.message);
          }
        }
      );
    }
  }

  return next(action);
};

export default syncToBackgroundMiddleware;
