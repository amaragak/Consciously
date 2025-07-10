import { useAppDispatch } from '../store/hooks';
import {
  setCurrentPage,
  setShowWelcome,
  setActiveMenu,
  setShowCalendar,
  setShowBreakLibrary,
  setShowTimer,
  setIsSettingsMinimized,
  setWidgetPanelTitle,
  resetPageState,
  type PageType,
} from '../store/slices/pageSlice';

export const usePageActions = () => {
  const dispatch = useAppDispatch();

  return {
    setCurrentPage: (page: PageType) => dispatch(setCurrentPage(page)),
    setShowWelcome: (show: boolean) => dispatch(setShowWelcome(show)),
    setActiveMenu: (menu: string | null) => dispatch(setActiveMenu(menu)),
    setShowCalendar: (show: boolean) => dispatch(setShowCalendar(show)),
    setShowBreakLibrary: (show: boolean) => dispatch(setShowBreakLibrary(show)),
    setShowTimer: (show: boolean) => dispatch(setShowTimer(show)),
    setIsSettingsMinimized: (minimized: boolean) => dispatch(setIsSettingsMinimized(minimized)),
    setWidgetPanelTitle: (title: string) => dispatch(setWidgetPanelTitle(title)),
    resetPageState: () => dispatch(resetPageState()),
  };
}; 