import { Break } from '@/components/break-library/break-library';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type FocusState = {
  isFocused: boolean
};

const initialState: FocusState = {
  isFocused: false
};

const focusSlice = createSlice({
  name: 'focus',
  initialState,
  reducers: {
    setIsFocused: (state, action: PayloadAction<boolean>) => {
      state.isFocused = action.payload;
    },
    resetLoadingState: (state) => {
      return initialState;
    },
  },
});

export const {
  setIsFocused,
  resetLoadingState
} = focusSlice.actions;

export default focusSlice.reducer; 