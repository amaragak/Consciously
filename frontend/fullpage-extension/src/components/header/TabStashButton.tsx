import React, { useRef } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import TabStashPopup from './TabStashPopup';

const TabStashButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  
  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="tab-stash"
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
        tooltipPosition="bottom"
        className="p-4"
      />
      <TabStashPopup buttonRef={ref}/>
    </>
  );
};

export default TabStashButton; 