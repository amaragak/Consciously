import { configureStore } from '@reduxjs/toolkit';
import pageReducer from './slices/pageSlice';
import { localStorageSyncMiddleware } from './middleware/localStorageSyncMiddleware';

export const store = configureStore({
  reducer: {
    page: pageReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(localStorageSyncMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 