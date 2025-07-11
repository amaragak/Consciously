import { Middleware, isAction } from '@reduxjs/toolkit';

const syncToBackgroundMiddleware: Middleware = (store) => (next) => (action) => {
  // Type guard to make sure it's a valid action
  if (isAction(action)) {
    console.log('[middleware] seen:', action);

    const isSynced = (action as any)?.meta?.synced;

    if (!isSynced) {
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
