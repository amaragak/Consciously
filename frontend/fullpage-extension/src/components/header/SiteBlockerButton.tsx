import React, { useRef } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import SiteBlockerPopup from './SiteBlockerPopup';

const SiteBlockerButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  
  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="site-blocker"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        }
        tooltip="Site Blocker"
        tooltipPosition="bottom"
        className="p-4"
      />
      <SiteBlockerPopup buttonRef={ref} />
    </>
  );
};

export default SiteBlockerButton; 