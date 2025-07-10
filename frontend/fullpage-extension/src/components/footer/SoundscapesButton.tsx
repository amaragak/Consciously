import React, { useRef, useState } from 'react';
import MenuButton from '../ui/menu-button';
import SoundscapesPopup from './SoundscapesPopup';

const SoundscapesButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);
  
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
              d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
            />
          </svg>
        }
        tooltip="Soundscapes"
        isActive={isOpen}
        tooltipPosition="top"
        className="p-4"
      />
      <SoundscapesPopup
        isOpen={isOpen}
        onClose={handleClose}
        buttonRef={buttonRef}
      />
    </>
  );
};

export default SoundscapesButton; 