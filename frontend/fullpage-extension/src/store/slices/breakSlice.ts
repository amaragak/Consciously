import { Break } from '@/components/break-library/break-library';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type PlayerState = {
  type: 'video' | 'audio'
}

export type BreakState = {
  selectedBreak: Break | null;
  playerState: PlayerState | null;
};

const initialState: BreakState = {
  selectedBreak: null,
  playerState: null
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
    resetBreakState: (state) => {
      return initialState;
    },
  },
});

export const {
  setSelectedBreak,
  setPlayerState,
  resetBreakState
} = breakSlice.actions;

export default breakSlice.reducer; 