import React, { forwardRef, useRef } from 'react';
import Calendar from './calendar';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';


const CalendarButton = () => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="calendar"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        }
        tooltip="Calendar"
        tooltipPosition="bottom"
        className="p-4"
      />
      <Calendar
        buttonRef={ref}
      />
    </>
  );
};

CalendarButton.displayName = 'CalendarButton';

export default CalendarButton; 