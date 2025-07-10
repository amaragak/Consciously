import React, { forwardRef, useRef } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import WidgetsPopup from './WidgetsPopup';

const WidgetsButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  
  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="widgets"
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
        tooltipPosition='bottom'
        className="p-4"
      />
      <WidgetsPopup buttonRef={ref}/>
    </>
  );
}

WidgetsButton.displayName = 'WidgetsButton';

export default WidgetsButton; 