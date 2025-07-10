import React, { forwardRef } from 'react';
import MenuButton from '../ui/menu-button';
import Calendar from './calendar';

interface CalendarButtonProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement>;
}

const CalendarButton = forwardRef<HTMLButtonElement, CalendarButtonProps>(({
  isOpen,
  onOpen,
  onClose,
  buttonRef
}, ref) => {
  const buttonRefToUse = buttonRef || ref;
  
  return (
    <>
      <MenuButton
        ref={buttonRefToUse}
        onClick={onOpen}
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        }
        tooltip="Calendar"
        isActive={isOpen}
        tooltipPosition="top"
        className="p-4"
      />
      <Calendar 
        isOpen={isOpen} 
        onClose={onClose}
        buttonRef={buttonRefToUse as React.RefObject<HTMLElement>}
      />
    </>
  );
});

CalendarButton.displayName = 'CalendarButton';

export default CalendarButton; 