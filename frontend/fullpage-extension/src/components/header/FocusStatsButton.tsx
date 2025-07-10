import React, { forwardRef, useRef, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import FocusStatsCompact from './focus-stats-compact';
import BreakStatsCompact from './break-stats-compact';

interface FocusStatsButtonProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement>;
}

const FocusStatsButton = forwardRef<HTMLButtonElement, FocusStatsButtonProps>(({
  isOpen,
  onOpen,
  onClose,
  buttonRef
}, ref) => {
  const [currentView, setCurrentView] = useState<'focus' | 'break'>('focus');
  const localButtonRef = useRef<HTMLButtonElement>(null);
  const buttonRefToUse = buttonRef || localButtonRef;

  return (
    <>
      <button
        ref={ref || buttonRefToUse}
        onClick={onOpen}
        className="MenuButton"
        title="Focus Stats"
      >
        <BarChart3 className="w-5 h-5" />
      </button>

      {currentView === 'focus' ? (
        <FocusStatsCompact
          isOpen={isOpen}
          onClose={() => {
            onClose();
            setCurrentView('focus');
          }}
          buttonRef={buttonRefToUse}
        />
      ) : (
        <BreakStatsCompact
          isOpen={isOpen}
          onClose={() => {
            onClose();
            setCurrentView('break');
          }}
          buttonRef={buttonRefToUse}
        />
      )}
    </>
  );
});

FocusStatsButton.displayName = 'FocusStatsButton';

export default FocusStatsButton; 