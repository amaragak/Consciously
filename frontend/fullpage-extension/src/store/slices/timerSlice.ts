import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type IndividualTimerState = {
  totalDuration: number;
  timeElapsed: number;
  startTime: number | null;
};

export interface PageState {
  focusTimer: IndividualTimerState;
  breakTimer: IndividualTimerState;
}

const initialState: PageState = {
  focusTimer: {
    totalDuration: 25 * 60,
    timeElapsed: 0,
    startTime: null
  },
  breakTimer: {
    totalDuration: 5 * 60,
    timeElapsed: 0,
    startTime: null
  }
};

const timerSlice = createSlice({
  name: 'timer',
  initialState,
  reducers: {
    setFocusTimer: (state, action: PayloadAction<IndividualTimerState>) => {
      state.focusTimer = action.payload;
    },
    setBreakTimer: (state, action: PayloadAction<IndividualTimerState>) => {
      state.breakTimer = action.payload;
    },
    resetTimerState: (state) => {
      return initialState;
    },
  },
});

export const {
  setFocusTimer,
  setBreakTimer,
  resetTimerState
} = timerSlice.actions;

export default timerSlice.reducer; 