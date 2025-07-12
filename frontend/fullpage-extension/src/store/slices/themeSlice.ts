import { Break } from '@/components/break-library/break-library';
import { ThemeConfig, themes, ThemeType } from '@/hooks/useTheme';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ThemeState = ThemeConfig;

const initialState: ThemeConfig = themes.oceansun;

const breakSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeConfig>) => {
      state = action.payload;
    },
    setThemeByName: (state, action: PayloadAction<ThemeType>) => {
      if (action.payload in themes) state = themes[action.payload];
    },
    resetThemeState: () => {
      return initialState;
    }
  }
});

export const {
  setTheme,
  setThemeByName,
  resetThemeState,
} = breakSlice.actions;

export default breakSlice.reducer;
