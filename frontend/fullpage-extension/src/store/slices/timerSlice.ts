import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type TimerStatus = 'running' | 'paused' | 'stopped';

export type IndividualTimerState = {
  status: TimerStatus;
  totalDuration: number;     // total set time (e.g., 25 min in seconds)
  elapsedTime: number;       // how much time has passed (in seconds)
  lastUpdatedAt?: number;    // timestamp of the last tick/resume (Date.now())
  intention?: string | null; // optional label
};

const initialTimerState: IndividualTimerState = {
  status: 'stopped',
  totalDuration: 25 * 60,
  elapsedTime: 0,
  lastUpdatedAt: undefined,
  intention: null,
};

export type TimerStyle = 'analog' | 'default' | 'claudetimer';

type TimerState = {
  timer: IndividualTimerState,
  timerStyle: TimerStyle
};

const initialState: TimerState = {
  timer: initialTimerState,
  timerStyle: 'claudetimer', // default, but can be set to 'claudetimer'
};

const timerSlice = createSlice({
  name: 'timer',
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<TimerStatus>) => {
      state.timer.status = action.payload;
    },
    setTotalDuration: (state, action: PayloadAction<number>) => {
      state.timer.totalDuration = action.payload;
    },
    setElapsedTime: (state, action: PayloadAction<number>) => {
      state.timer.elapsedTime = action.payload;
    },
    setLastUpdatedAt: (state, action: PayloadAction<number | undefined>) => {
      state.timer.lastUpdatedAt = action.payload;
    },
    setIntention: (state, action: PayloadAction<string | null>) => {
      state.timer.intention = action.payload;
    },
    resetTimerState: (state, action: PayloadAction<Partial<IndividualTimerState> | undefined>) => {
      state.timer = { ...initialTimerState, ...(action.payload || {}) };
    },
    setTimerStyle: (state, action: PayloadAction<TimerStyle>) => {
      state.timerStyle = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase('REHYDRATE_STATE' as any, (state, action) => {
      if (action.payload?.timer) {
        return action.payload.timer;
      }
      return state;
    });
  }
});

export const {
  setStatus,
  setTotalDuration,
  setElapsedTime,
  setLastUpdatedAt,
  setIntention,
  resetTimerState,
  setTimerStyle,
} = timerSlice.actions;

export default timerSlice.reducer;
