import { configureStore, combineReducers } from '@reduxjs/toolkit';
import pageReducer from './slices/pageSlice';
import { localStorageSyncMiddleware } from './middleware/localStorageSyncMiddleware';

const rootReducer = combineReducers({
  page: pageReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(localStorageSyncMiddleware),
});

export type AppDispatch = typeof store.dispatch; 
