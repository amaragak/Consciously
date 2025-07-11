import { createSlice } from '@reduxjs/toolkit';

const syncSlice = createSlice({
  name: 'sync',
  initialState: {
    lastSync: 0,
  },
  reducers: {
    forceSyncPing(state) {
      state.lastSync = Date.now();
    },
  },
});

export const { forceSyncPing } = syncSlice.actions;
export default syncSlice.reducer;