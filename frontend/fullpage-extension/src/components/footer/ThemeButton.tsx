import React, { useRef } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import ThemePopup from './ThemePopup';

const ThemeButton = () => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="theme"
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
        tooltipPosition="top"
        className="p-4"
      />
      <ThemePopup buttonRef={ref} />
    </>
  );
};

export default ThemeButton; 