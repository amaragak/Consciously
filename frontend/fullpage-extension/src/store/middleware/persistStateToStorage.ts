// src/middleware/persistStateToStorage.ts

import { Middleware } from '@reduxjs/toolkit';

const persistStateToStorage: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  const state = store.getState();

  // Save full Redux state to chrome.storage.local
  chrome.storage.local.set({ reduxState: state }, () => {
    if (chrome.runtime.lastError) {
      console.error('Failed to save state:', chrome.runtime.lastError);
    }
  });

  return result;
};

export default persistStateToStorage;
