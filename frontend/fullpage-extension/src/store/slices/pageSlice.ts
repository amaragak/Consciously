import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// export type PageType = 'welcome' | 'timer' | 'sounds' | 'breaks' | 'tabstash' | 'blocker' | 'settings' | 'notes' | 'tasks';
export type PageType = 'home' | 'focus' | 'break';

export interface PageState {
  currentPage: PageType;
  // showWelcome: boolean;
  activeMenu: string | null;
  // showCalendar: boolean;
  showBreakLibrary: boolean;
  // showTimer: boolean;
  // isSettingsMinimized: boolean;
  // widgetPanelTitle: string;
}

const initialState: PageState = {
  currentPage: 'home',
  // showWelcome: true,
  activeMenu: null,
  // showCalendar: false,
  showBreakLibrary: true,
  // showTimer: true,
  // isSettingsMinimized: false,
  // widgetPanelTitle: 'Widgets',
};

const pageSlice = createSlice({
  name: 'page',
  initialState,
  reducers: {
    setCurrentPage: (state, action: PayloadAction<PageType>) => {
      state.currentPage = action.payload;
    },
    // setShowWelcome: (state, action: PayloadAction<boolean>) => {
    //   state.showWelcome = action.payload;
    // },
    setActiveMenu: (state, action: PayloadAction<string | null>) => {
      state.activeMenu = action.payload;
    },
    // setShowCalendar: (state, action: PayloadAction<boolean>) => {
    //   state.showCalendar = action.payload;
    // },
    setShowBreakLibrary: (state, action: PayloadAction<boolean>) => {
      state.showBreakLibrary = action.payload;
    },
    // setShowTimer: (state, action: PayloadAction<boolean>) => {
    //   state.showTimer = action.payload;
    // },
    // setIsSettingsMinimized: (state, action: PayloadAction<boolean>) => {
    //   state.isSettingsMinimized = action.payload;
    // },
    // setWidgetPanelTitle: (state, action: PayloadAction<string>) => {
    //   state.widgetPanelTitle = action.payload;
    // },
    resetPageState: (state) => {
      return initialState;
    },
  },
});

export const {
  setCurrentPage,
  // setShowWelcome,
  setActiveMenu,
  // setShowCalendar,
  setShowBreakLibrary,
  // setShowTimer,
  // setIsSettingsMinimized,
  // setWidgetPanelTitle,
  resetPageState,
} = pageSlice.actions;

export default pageSlice.reducer; 