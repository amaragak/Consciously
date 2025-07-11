import { Middleware } from '@reduxjs/toolkit';
import { RootState } from '..';
import equal from 'fast-deep-equal';

const TAB_SYNC_UUID_KEY = 'conciously_tab_sync_uuid';

export function getTabSyncId(): string {
  let uuid = sessionStorage.getItem(TAB_SYNC_UUID_KEY);
  if (!uuid) {
    uuid = crypto.randomUUID();
    sessionStorage.setItem(TAB_SYNC_UUID_KEY, uuid);
  }
  return uuid;
}

export const selectSyncState = (state: RootState) => ({
  timer: state.timer,
  page: state.page,
  focus: state.focus,
  break: state.break,
  soundscape: state.soundscape
});

let lastSyncedState: any = null;

export const partialStorageSync: Middleware<{}, RootState> = (store) => (next) => (action) => {
  if ((action as any)?.meta?.fromStorage) {
    return next(action);
  }
  
  const result = next(action);

  const state = store.getState();
  const syncedSlices = selectSyncState(state);
  const tabId = getTabSyncId();

  if (!equal(syncedSlices, lastSyncedState)) {
    console.log('[sync] Writing to storage:', syncedSlices);

    chrome.storage.local.set({
      syncedReduxSlices: syncedSlices,
      syncSource: tabId,
    });

    lastSyncedState = syncedSlices;
  } else {
    console.log('[sync] No changes, skipping write.');
  }

  return result;
};
