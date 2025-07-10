import React, { forwardRef, useRef, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import FocusStatsCompact from './focus-stats-compact';
import BreakStatsCompact from './break-stats-compact';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';

const FocusStatsButton = () => {
  const [currentView, setCurrentView] = useState<'focus' | 'break'>('focus');
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="focus-stats"
        icon={<BarChart3 className="w-6 h-6" />}
        tooltip="Focus Stats"
        tooltipPosition="bottom"
        className="p-4"
      />

      {currentView === 'focus' ? (
        <FocusStatsCompact buttonRef={ref} />
      ) : (
        <BreakStatsCompact buttonRef={ref} />
      )}
    </>
  );
};

FocusStatsButton.displayName = 'FocusStatsButton';

export default FocusStatsButton; 