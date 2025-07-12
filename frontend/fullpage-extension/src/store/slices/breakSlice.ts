import { Break } from '@/components/break-library/break-library';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type PlayerType = 'video' | 'audio' | null;

export type PlayerState = {
  type: PlayerType,
  playbackPosition: number
}

export type BreakState = {
  selectedBreak: Break | null;
  playerState: PlayerState;
  breakGoal: number;
};

const initialState: BreakState = {
  selectedBreak: null,
  playerState: {
    type: null,
    playbackPosition: 0
  },
  breakGoal: 90
};

const breakSlice = createSlice({
  name: 'break',
  initialState,
  reducers: {
    setSelectedBreak: (state, action: PayloadAction<Break | null>) => {
      state.selectedBreak = action.payload;
    },
    setPlayerState: (state, action: PayloadAction<PlayerState>) => {
      state.playerState = action.payload;
    },
    setPlayerType: (state, action: PayloadAction<PlayerType>) => {
      state.playerState.type = action.payload;
    },
    setPlaybackPosition: (state, action: PayloadAction<number>) => {
      state.playerState.playbackPosition = action.payload;
    },
    setBreakGoal: (state, action: PayloadAction<number>) => {
      state.breakGoal = action.payload;
    },
    resetBreakState: () => {
      return initialState;
    },
    // rehydrateFromStorage: (
    //   state,
    //   action: PayloadAction<BreakState>
    // ) => {
    //   if (action.payload) {
    //     state = action.payload;
    //   }
    // },
  },
  // extraReducers: (builder) => {
  //   builder.addCase('REHYDRATE_STATE', (state, action: any) => {
  //     return action.payload?.break || state;
  //   });
  // },
});

export const {
  setSelectedBreak,
  setPlayerState,
  setBreakGoal,
  resetBreakState,
  setPlayerType,
  setPlaybackPosition
} = breakSlice.actions;

export default breakSlice.reducer;
