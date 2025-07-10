import React, { forwardRef, useState } from 'react';
import MenuButton from '../ui/menu-button';
import NotesOverlay from './notes-panel/notes-overlay';

const NotesButton = forwardRef<HTMLButtonElement>((props, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);
  
  return (
    <>
      <MenuButton
        ref={ref}
        onClick={handleOpen}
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
        isActive={isOpen}
        tooltipPosition="top"
        className="p-4"
      />
      <NotesOverlay
        isOpen={isOpen}
        onClose={handleClose}
        buttonRef={ref as React.RefObject<HTMLElement>}
      />
    </>
  );
});

NotesButton.displayName = 'NotesButton';

export default NotesButton; 