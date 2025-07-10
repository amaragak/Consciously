import React, { useRef, useState } from 'react';
import MenuButton from '../ui/menu-button';
import ThemePopup from './ThemePopup';
import { useTheme } from '../../hooks/useTheme';

interface ThemeButtonProps {
  breakGoal: number;
  onBreakGoalChange: (goal: number) => void;
}

const ThemeButton = ({ breakGoal, onBreakGoalChange }: ThemeButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const theme = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);
  const handleToggleMinimize = () => setIsMinimized(!isMinimized);
  
  return (
    <>
      <MenuButton
        ref={buttonRef}
        onClick={handleOpen}
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z"
            />
          </svg>
        }
        tooltip="Theme Settings"
        isActive={isOpen}
        tooltipPosition="top"
        className="p-4"
      />
      <ThemePopup
        isOpen={isOpen}
        onClose={handleClose}
        isMinimized={isMinimized}
        onToggleMinimize={handleToggleMinimize}
        soundscapes={[]}
        selectedSoundscape=""
        onSoundscapeChange={() => {}}
        currentTheme={theme.currentTheme}
        onThemeChange={(newTheme: string) => theme.changeTheme(newTheme as any)}
        breakGoal={breakGoal}
        onBreakGoalChange={onBreakGoalChange}
        buttonRef={buttonRef}
      />
    </>
  );
};

export default ThemeButton; 