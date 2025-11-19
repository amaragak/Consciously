import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Break } from '../../components/break-library/types';

export type PageType = 'home' | 'focus' | 'break';

export interface PageState {
  currentPage: PageType;
  activeMenu: string | null;
  showBreakLibrary: boolean;
  selectedAudioBreak: Break | null;
  isAudioPlaying: boolean;
}

const initialState: PageState = {
  currentPage: 'home',
  activeMenu: null,
  showBreakLibrary: false,
  selectedAudioBreak: null,
  isAudioPlaying: false,
};

const pageSlice = createSlice({
  name: 'page',
  initialState,
  reducers: {
    setCurrentPage: (state, action: PayloadAction<PageType>) => {
      state.currentPage = action.payload;
    },
    setActiveMenu: (state, action: PayloadAction<string | null>) => {
      state.activeMenu = action.payload;
    },
    setShowBreakLibrary: (state, action: PayloadAction<boolean>) => {
      state.showBreakLibrary = action.payload;
    },
    setSelectedAudioBreak: (state, action: PayloadAction<Break | null>) => {
      state.selectedAudioBreak = action.payload;
    },
    setIsAudioPlaying: (state, action: PayloadAction<boolean>) => {
      state.isAudioPlaying = action.payload;
    },
    resetPageState: () => {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    builder.addCase('REHYDRATE_STATE' as any, (state, action) => {
      if (action.payload?.page) {
        return action.payload.page;
      }
      return state;
    });
  }
});

export const {
  setCurrentPage,
  setActiveMenu,
  setShowBreakLibrary,
  setSelectedAudioBreak,
  setIsAudioPlaying,
  resetPageState,
} = pageSlice.actions;

export default pageSlice.reducer;
