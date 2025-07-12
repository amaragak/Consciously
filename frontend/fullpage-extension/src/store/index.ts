import { configureStore, combineReducers } from '@reduxjs/toolkit';
import pageReducer from './slices/pageSlice';
import timerReducer from './slices/timerSlice';
import breakReducer from './slices/breakSlice';
import loadingReducer from './slices/loadingSlice';
import focusReducer from './slices/focusSlice';
import soundscapeReducer from './slices/soundscapeSlice';
import syncReducer from './slices/syncSlice';
import syncToBackgroundMiddleware from './middleware/syncToBackgroundMiddleware';
import persistStateToStorage from './middleware/persistStateToStorage';
// import { partialStorageSync } from './middleware/partialStorageSync';
// import { setupReduxed, ReduxedSetupOptions } from 'reduxed-chrome-storage';
import { Store } from 'webext-redux';

export const rootReducer = combineReducers({
  page: pageReducer,
  timer: timerReducer,
  break: breakReducer,
  loading: loadingReducer,
  focus: focusReducer,
  soundscape: soundscapeReducer,
  sync: syncReducer
});

const storeCreatorContainer = (preloadedState?: any) =>
  configureStore({ reducer: rootReducer, preloadedState});



export type RootState = ReturnType<typeof rootReducer>;

// export const store = configureStore({
//   reducer: rootReducer,
//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware()
//       .concat(syncToBackgroundMiddleware)
//       .concat(persistStateToStorage)
//       // .concat(partialStorageSync)
// });


const store = new Store({
  channelName: 'CONCIOUSLY_SYNC'
});

export type AppDispatch = typeof store.dispatch;
