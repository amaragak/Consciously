import React, { useRef } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/auth-context';
import { useLightDarkMode } from '../../context/light-dark-context';
import MenuButton from '../ui/menu-button';
import WidgetsButton from './WidgetsButton';
import TabStashButton from './TabStashButton';
import SiteBlockerButton from './SiteBlockerButton';
import CalendarButton from './CalendarButton';
import FocusStatsButton from './FocusStatsButton';

interface HeaderProps {
  mode: "FOCUS" | "BREAK";
  activeMenu: string | null;
  showCalendar: boolean;
  showWelcome: boolean;
  onOpenMenu: (menuName: string) => void;
  onCloseMenu: () => void;
  onToggleCalendar: () => void;
  onCloseCalendar: () => void;
  onModeChange: (mode: "FOCUS" | "BREAK") => void;
  onExitToWelcome: () => void;
  widgetsButtonRef?: React.RefObject<HTMLButtonElement>;
  tabStashButtonRef?: React.RefObject<HTMLButtonElement>;
  siteBlockerButtonRef?: React.RefObject<HTMLButtonElement>;
  themeButtonRef?: React.RefObject<HTMLButtonElement>;
}

export default function Header({
  mode = "FOCUS",
  activeMenu,
  showCalendar,
  showWelcome = false,
  onOpenMenu,
  onCloseMenu,
  onToggleCalendar,
  onCloseCalendar,
  onModeChange,
  onExitToWelcome,
  widgetsButtonRef,
  tabStashButtonRef,
  siteBlockerButtonRef,
  themeButtonRef
}: HeaderProps) {
  const { signOut } = useAuth();
  const { textColor, borderColor, menuButtonColor, menuButtonHoverColor, menuButtonBorder, selectedMenuButtonColor, menuButtonSelectedBorder } = useLightDarkMode();
  
  // Use provided refs or create new ones
  const widgetsRef = widgetsButtonRef || useRef<HTMLButtonElement>(null);
  const tabStashRef = tabStashButtonRef || useRef<HTMLButtonElement>(null);
  const siteBlockerRef = siteBlockerButtonRef || useRef<HTMLButtonElement>(null);
  const compactSettingsRef = themeButtonRef || useRef<HTMLButtonElement>(null);
  
  // Refs for menu buttons that are only in header
  const calendarButtonRef = useRef<HTMLButtonElement>(null);
  const focusStatsButtonRef = useRef<HTMLButtonElement>(null);

  // Single-click handlers for mode buttons
  const handleFocusClick = () => {
    if (!showWelcome && mode === "FOCUS" && onExitToWelcome) {
      // If already in Focus mode and not on welcome page, go back to welcome
      onExitToWelcome();
    } else if (onModeChange) {
      // Otherwise switch to Focus mode
      onModeChange("FOCUS");
    }
  };

  const handleBreakClick = () => {
    if (!showWelcome && mode === "BREAK" && onExitToWelcome) {
      // If already in Break mode and not on welcome page, go back to welcome
      onExitToWelcome();
    } else if (onModeChange) {
      // Otherwise switch to Break mode
      onModeChange("BREAK");
    }
  };

  return (
    <>
      {/* Top Left Menu Buttons */}
      <div className="fixed top-6 left-6 flex space-x-4 z-50">
        <WidgetsButton />
        <TabStashButton />
        <SiteBlockerButton />
      </div>

      {/* Center Mode Switching Buttons */}
      <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 flex gap-4">
        <MenuButton
          onClick={handleFocusClick}
          icon={<span className="text-sm font-medium">Focus</span>}
          tooltip=""
          isActive={!showWelcome && mode === "FOCUS"}
          showTooltip={false}
          className="px-6 py-3"
        />
        <MenuButton
          onClick={handleBreakClick}
          icon={<span className="text-sm font-medium">Break</span>}
          tooltip=""
          isActive={!showWelcome && mode === "BREAK"}
          showTooltip={false}
          className="px-6 py-3"
        />
      </div>

      {/* Top Right Menu Buttons */}
      <div className="fixed top-6 right-6 z-50 flex gap-4">
        <CalendarButton
          isOpen={showCalendar}
          onOpen={onToggleCalendar}
          onClose={onCloseCalendar}
          buttonRef={calendarButtonRef}
        />
        <FocusStatsButton
          isOpen={activeMenu === "focusStats"}
          onOpen={() => onOpenMenu("focusStats")}
          onClose={onCloseMenu}
          buttonRef={focusStatsButtonRef}
        />
        
        {/* Logout Button */}
        <MenuButton
          onClick={async () => {
            try {
              await signOut();
            } catch (error) {
              console.error('Error signing out:', error);
            }
          }}
          icon={<LogOut className="w-6 h-6" />}
          tooltip="Logout"
          tooltipPosition="top"
          className="p-4"
        />
      </div>
    </>
  );
} 