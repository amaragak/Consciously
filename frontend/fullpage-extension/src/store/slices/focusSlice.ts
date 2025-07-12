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
    }
  },
  extraReducers: (builder) => {
    builder.addCase('REHYDRATE_STATE' as any, (state, action) => {
      if (action.payload?.focus) {
        return action.payload.focus;
      }
      return state;
    });
  }
});

export const {
  setIsFocused,
  resetLoadingState
} = focusSlice.actions;

export default focusSlice.reducer;
