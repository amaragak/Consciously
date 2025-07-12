import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type PageType = 'home' | 'focus' | 'break';

export interface PageState {
  currentPage: PageType;
  activeMenu: string | null;
  showBreakLibrary: boolean;
}

const initialState: PageState = {
  currentPage: 'home',
  activeMenu: null,
  showBreakLibrary: true,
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
    resetPageState: () => {
      return initialState;
    },
    // rehydrateFromStorage: (
    //   state,
    //   action: PayloadAction<PageState>
    // ) => {
    //   if (action.payload) {
    //     state = action.payload;
    //   }
    // },
  },
  // extraReducers: (builder) => {
  //   builder.addCase('REHYDRATE_STATE', (state, action: any) => {
  //     return action.payload?.page || state;
  //   });
  // },
});

export const {
  setCurrentPage,
  setActiveMenu,
  setShowBreakLibrary,
  resetPageState,
} = pageSlice.actions;

export default pageSlice.reducer;
