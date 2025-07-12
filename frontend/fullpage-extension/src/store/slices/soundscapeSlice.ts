import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type SoundscapeState = {
  activeSound: string,
  soundMuted: boolean,
  activeSoundIndex: number
};

const initialState: SoundscapeState = {
  activeSound: '',
  soundMuted: false,
  activeSoundIndex: 0
};

const soundscapeSlice = createSlice({
  name: 'soundscape',
  initialState,
  reducers: {
    setActiveSound: (state, action: PayloadAction<string>) => {
      state.activeSound = action.payload;
    },
    setSoundMuted: (state, action: PayloadAction<boolean>) => {
      state.soundMuted = action.payload;
    },
    setActiveSoundIndex: (state, action: PayloadAction<number>) => {
      state.activeSoundIndex = action.payload;
    },
    resetSoundscapeState: () => {
      return initialState;
    },
    // rehydrateFromStorage: (
    //   state,
    //   action: PayloadAction<SoundscapeState>
    // ) => {
    //   if (action.payload) {
    //     state = action.payload;
    //   }
    // },
  },
  // extraReducers: (builder) => {
  //   builder.addCase('REHYDRATE_STATE', (state, action: any) => {
  //     return action.payload?.soundscape || state;
  //   });
  // },
});

export const {
  setActiveSound,
  setSoundMuted,
  setActiveSoundIndex,
  resetSoundscapeState
} = soundscapeSlice.actions;

export default soundscapeSlice.reducer;
