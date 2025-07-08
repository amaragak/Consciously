import React, { useRef } from 'react';
import { Button } from './ui/button';
import { BarChart3, LogOut, NotebookText } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { useLightDarkMode } from '../context/light-dark-context';
import Calendar from './calendar/calendar';
import FocusStatsCompact from './focus-screen-menus/focus-stats-compact';
import BreakStatsCompact from './focus-screen-menus/break-stats-compact';
import MenuButton from './ui/menu-button';

interface HeaderProps {
  mode?: "FOCUS" | "BREAK";
  activeMenu: string | null;
  showCalendar: boolean;
  showWelcome?: boolean;
  onOpenMenu: (menuName: string) => void;
  onCloseMenu: () => void;
  onToggleCalendar: () => void;
  onCloseCalendar: () => void;
  onModeChange?: (mode: "FOCUS" | "BREAK") => void;
  onExitToWelcome?: () => void;
  onBookLibraryClick?: () => void;
  // Button refs for menu positioning
  widgetsButtonRef?: React.RefObject<HTMLButtonElement>;
  tabStashButtonRef?: React.RefObject<HTMLButtonElement>;
  siteBlockerButtonRef?: React.RefObject<HTMLButtonElement>;
  compactSettingsButtonRef?: React.RefObject<HTMLButtonElement>;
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
  onBookLibraryClick = () => {},
  widgetsButtonRef,
  tabStashButtonRef,
  siteBlockerButtonRef,
  compactSettingsButtonRef
}: HeaderProps) {
  const { signOut } = useAuth();
  const { textColor, borderColor, menuButtonColor, menuButtonHoverColor, menuButtonBorder, selectedMenuButtonColor, menuButtonSelectedBorder } = useLightDarkMode();
  
  // Use provided refs or create new ones
  const widgetsRef = widgetsButtonRef || useRef<HTMLButtonElement>(null);
  const tabStashRef = tabStashButtonRef || useRef<HTMLButtonElement>(null);
  const siteBlockerRef = siteBlockerButtonRef || useRef<HTMLButtonElement>(null);
  const compactSettingsRef = compactSettingsButtonRef || useRef<HTMLButtonElement>(null);
  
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
        <MenuButton
          ref={widgetsRef}
          onClick={() => onOpenMenu("widgets")}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
              />
            </svg>
          }
          tooltip="Widgets"
          isActive={activeMenu === "widgets"}
          tooltipPosition="top"
          className="p-4"
        />
        <MenuButton
          ref={tabStashRef}
          onClick={() => onOpenMenu("tabStash")}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
              />
            </svg>
          }
          tooltip="Tab Stash"
          isActive={activeMenu === "tabStash"}
          tooltipPosition="top"
          className="p-4"
        />
        <MenuButton
          ref={siteBlockerRef}
          onClick={() => onOpenMenu("siteBlocker")}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          }
          tooltip="Site Blocker"
          isActive={activeMenu === "siteBlocker"}
          tooltipPosition="top"
          className="p-4"
        />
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
        {/* Book icon only in BREAK mode, now on the right */}
        {mode === 'BREAK' && (
          <MenuButton
            onClick={onBookLibraryClick}
            icon={<NotebookText className="w-7 h-7" />}
            tooltip="Break Library"
            isActive={false}
            tooltipPosition="top"
            className="p-4"
          />
        )}
        <div className="relative group">
          <Button
            ref={calendarButtonRef}
            onClick={onToggleCalendar}
            style={{
              backgroundColor: menuButtonColor,
              color: 'white',
              borderColor: menuButtonBorder,
              border: `1px solid ${menuButtonBorder}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = menuButtonHoverColor;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = menuButtonColor;
            }}
            className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </Button>
          {!showCalendar && (
            <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Calendar
            </div>
          )}
          <Calendar 
            isOpen={showCalendar} 
            onClose={onCloseCalendar}
            buttonRef={calendarButtonRef}
          />
        </div>
        <div className="relative group">
          <Button
            ref={focusStatsButtonRef}
            onClick={() => onOpenMenu("focusStats")}
            style={{
              backgroundColor: menuButtonColor,
              color: 'white',
              borderColor: menuButtonBorder,
              border: `1px solid ${menuButtonBorder}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = menuButtonHoverColor;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = menuButtonColor;
            }}
            className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
          >
            <BarChart3 className="w-6 h-6" />
          </Button>
          {activeMenu !== "focusStats" && (
            <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              {mode === "FOCUS" ? "Focus Stats" : "Break Stats"}
            </div>
          )}
          {mode === "FOCUS" ? (
            <FocusStatsCompact 
              isOpen={activeMenu === "focusStats"} 
              onClose={onCloseMenu}
              buttonRef={focusStatsButtonRef}
            />
          ) : (
            <BreakStatsCompact 
              isOpen={activeMenu === "focusStats"} 
              onClose={onCloseMenu}
              buttonRef={focusStatsButtonRef}
            />
          )}
        </div>
        
        {/* Logout Button */}
        <div className="relative group">
          <Button
            onClick={async () => {
              try {
                await signOut();
              } catch (error) {
                console.error('Error signing out:', error);
              }
            }}
            style={{
              backgroundColor: menuButtonColor,
              color: 'white',
              borderColor: menuButtonBorder,
              border: `1px solid ${menuButtonBorder}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = menuButtonHoverColor;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = menuButtonColor;
            }}
            className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
          >
            <LogOut className="w-6 h-6" />
          </Button>
          <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
            Logout
          </div>
        </div>
      </div>
    </>
  );
} 