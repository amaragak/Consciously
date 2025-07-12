import { configureStore, combineReducers } from '@reduxjs/toolkit';
import pageReducer from './slices/pageSlice';
import timerReducer from './slices/timerSlice';
import breakReducer from './slices/breakSlice';
import loadingReducer from './slices/loadingSlice';
import focusReducer from './slices/focusSlice';
import soundscapeReducer from './slices/soundscapeSlice';
import syncReducer from './slices/syncSlice';

export const rootReducer = combineReducers({
  page: pageReducer,
  timer: timerReducer,
  break: breakReducer,
  loading: loadingReducer,
  focus: focusReducer,
  soundscape: soundscapeReducer,
  sync: syncReducer
});

export type RootState = ReturnType<typeof rootReducer>;

export const createTabStore = (preloadedState?: Partial<RootState>) => {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
  });
};

export type AppDispatch = ReturnType<typeof createTabStore>['dispatch'];
