import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type LoadingState = {
  loading: boolean;
  mounted: boolean;
};

const initialState: LoadingState = {
  loading: true,
  mounted: false,
};

const loadingSlice = createSlice({
  name: 'loading',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setMounted: (state, action: PayloadAction<boolean>) => {
      state.mounted = action.payload;
    },
    resetLoadingState: () => {
      return initialState;
    },
  },
  // extraReducers: (builder) => {
  //   builder.addCase('REHYDRATE_STATE', (state, action: any) => {
  //     return action.payload?.loading || state;
  //   });
  // },
});

export const {
  setLoading,
  setMounted,
  resetLoadingState
} = loadingSlice.actions;

export default loadingSlice.reducer;
