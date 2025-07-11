import { Break } from '@/components/break-library/break-library';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type PlayerState = {
  type: 'video' | 'audio'
}

export type BreakState = {
  selectedBreak: Break | null;
  playerState: PlayerState | null;
  breakGoal: number;
};

const initialState: BreakState = {
  selectedBreak: null,
  playerState: null,
  breakGoal: 90
};

const breakSlice = createSlice({
  name: 'break',
  initialState,
  reducers: {
    setSelectedBreak: (state, action: PayloadAction<Break | null>) => {
      state.selectedBreak = action.payload;
    },
    setPlayerState: (state, action: PayloadAction<PlayerState | null>) => {
      state.playerState = action.payload;
    },
    setBreakGoal: (state, action: PayloadAction<number>) => {
      state.breakGoal = action.payload;
    },
    resetBreakState: (state) => {
      return initialState;
    },
  },
});

export const {
  setSelectedBreak,
  setPlayerState,
  setBreakGoal,
  resetBreakState
} = breakSlice.actions;

export default breakSlice.reducer; 