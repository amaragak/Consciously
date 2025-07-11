import { Middleware } from '@reduxjs/toolkit';

const syncToBackgroundMiddleware: Middleware = (store) => (next) => (action) => {
  if (
    typeof action === 'object' &&
    action !== null &&
    'meta' in action &&
    !(action as any).meta?.synced
  ) {
    console.log('[middleware] sending to background:', action);
    chrome.runtime.sendMessage({ type: 'REDUX_ACTION', action });
  }

  return next(action);
};

export default syncToBackgroundMiddleware;
