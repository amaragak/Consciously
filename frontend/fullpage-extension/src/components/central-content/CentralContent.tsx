import React from 'react';
import { BigWelcome, Home } from './index';
import Timer from '../timer/timer';
import BreakLibrary, { Break } from '../break-library/break-library';
import QuestionPopup from '../popups/question-popup';
import { useAppSelector } from '@/store/hooks';

interface CentralContentProps {
  shouldDoBigWelcome: boolean;
  showEnergyPopup: boolean;
  energyPromptType: "start" | "end";
  onEnergySelect: (energy: string | number) => void;
  onCloseEnergyPopup: () => void;
}

export const CentralContent: React.FC<CentralContentProps> = ({
  shouldDoBigWelcome,
  showEnergyPopup,
  energyPromptType,
  onEnergySelect,
  onCloseEnergyPopup,
}) => {
  const currentPage = useAppSelector(state => state.page.currentPage);
  const showBreakLibrary = useAppSelector(state => state.page.showBreakLibrary);

  if (currentPage === 'home') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
        {shouldDoBigWelcome ? (
          <BigWelcome />
        ) : (
          <Home />
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center relative z-10">
      {currentPage === 'focus' || !showBreakLibrary ? (
        <Timer />
      ) : (
        <BreakLibrary />
      )}

      {showEnergyPopup && (
        <QuestionPopup
          isOpen={showEnergyPopup}
          onClose={onCloseEnergyPopup}
          question={energyPromptType === "start" ? "Energy before break? (1-10)" : "Energy after break? (1-10)"}
          options={Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: (i + 1).toString() }))}
          onSelect={onEnergySelect}
          title="Energy Check-in"
        />
      )}
    </div>
  );
}; 