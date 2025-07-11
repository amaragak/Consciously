import { configureStore, combineReducers } from '@reduxjs/toolkit';
import pageReducer from './slices/pageSlice';
import timerReducer from './slices/timerSlice';
import breakReducer from './slices/breakSlice';
import loadingReducer from './slices/loadingSlice';
import focusReducer from './slices/focusSlice';
import { localStorageSyncMiddleware } from './middleware/localStorageSyncMiddleware';

const rootReducer = combineReducers({
  page: pageReducer,
  timer: timerReducer,
  break: breakReducer,
  loading: loadingReducer,
  focus: focusReducer
});

export type RootState = ReturnType<typeof rootReducer>;

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(localStorageSyncMiddleware),
});

export type AppDispatch = typeof store.dispatch; 
