import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index';

// Base selector
const selectPageState = (state: RootState) => state.page;

// Individual selectors for better performance
export const selectCurrentPage = createSelector(
  [selectPageState],
  (page) => page.currentPage
);

export const selectShowWelcome = createSelector(
  [selectPageState],
  (page) => page.showWelcome
);

export const selectActiveMenu = createSelector(
  [selectPageState],
  (page) => page.activeMenu
);

export const selectShowCalendar = createSelector(
  [selectPageState],
  (page) => page.showCalendar
);

export const selectShowBreakLibrary = createSelector(
  [selectPageState],
  (page) => page.showBreakLibrary
);

export const selectShowTimer = createSelector(
  [selectPageState],
  (page) => page.showTimer
);

export const selectIsSettingsMinimized = createSelector(
  [selectPageState],
  (page) => page.isSettingsMinimized
);

export const selectWidgetPanelTitle = createSelector(
  [selectPageState],
  (page) => page.widgetPanelTitle
);

// Combined selectors for components that need multiple values
export const selectPageUIState = createSelector(
  [selectPageState],
  (page) => ({
    currentPage: page.currentPage,
    showWelcome: page.showWelcome,
    activeMenu: page.activeMenu,
    showCalendar: page.showCalendar,
    showBreakLibrary: page.showBreakLibrary,
    showTimer: page.showTimer,
    isSettingsMinimized: page.isSettingsMinimized,
    widgetPanelTitle: page.widgetPanelTitle,
  })
);

export const selectNavigationState = createSelector(
  [selectPageState],
  (page) => ({
    currentPage: page.currentPage,
    activeMenu: page.activeMenu,
  })
);

// Selector for all page state (use sparingly)
export const selectAllPageState = createSelector(
  [selectPageState],
  (page) => page
); 