import React, { useRef, useState } from 'react';
import MenuButton from '../ui/menu-button';
import WidgetsPopup from './WidgetsPopup';

interface WidgetsButtonProps {
  widgetPanelTitle?: string;
}

const WidgetsButton = ({ widgetPanelTitle = "Widgets" }: WidgetsButtonProps) => {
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
              d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
            />
          </svg>
        }
        tooltip="Widgets"
        isActive={isOpen}
        tooltipPosition="top"
        className="p-4"
      />
      <WidgetsPopup
        isOpen={isOpen}
        onClose={handleClose}
        buttonRef={buttonRef}
        widgetPanelTitle={widgetPanelTitle}
      />
    </>
  );
};

export default WidgetsButton; 