import React, { useRef, useState } from 'react';
import MenuButton from '../ui/menu-button';
import TabStashPopup from './TabStashPopup';

const TabStashButton = () => {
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
              d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
            />
          </svg>
        }
        tooltip="Tab Stash"
        isActive={isOpen}
        tooltipPosition="top"
        className="p-4"
      />
      <TabStashPopup
        isOpen={isOpen}
        onClose={handleClose}
        buttonRef={buttonRef}
      />
    </>
  );
};

export default TabStashButton; 