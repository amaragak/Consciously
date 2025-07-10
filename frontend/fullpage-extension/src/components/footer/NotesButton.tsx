import React, { forwardRef, useRef } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import NotesOverlay from './notes-panel/notes-overlay';

const NotesButton = () => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      <MenuButtonWithPopup
        id="notes"
        ref={ref}
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        }
        tooltip="Notes"
        tooltipPosition="top"
        className="p-4"
      />
      <NotesOverlay buttonRef={ref}/>
    </>
  );
}

NotesButton.displayName = 'NotesButton';

export default NotesButton; 