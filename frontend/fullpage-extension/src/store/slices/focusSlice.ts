import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type FocusState = {
  isFocused: boolean;
};

const initialState: FocusState = {
  isFocused: false,
};

const focusSlice = createSlice({
  name: 'focus',
  initialState,
  reducers: {
    setIsFocused: (state, action: PayloadAction<boolean>) => {
      state.isFocused = action.payload;
    },
    resetLoadingState: () => {
      return initialState;
    },
    // rehydrateFromStorage: (
    //   state,
    //   action: PayloadAction<FocusState>
    // ) => {
    //   if (action.payload) {
    //     state = action.payload;
    //   }
    // },
  },
  // extraReducers: (builder) => {
  //   builder.addCase('REHYDRATE_STATE', (state, action: any) => {
  //     return action.payload?.focus || state;
  //   });
  // },
});

export const {
  setIsFocused,
  resetLoadingState
} = focusSlice.actions;

export default focusSlice.reducer;
