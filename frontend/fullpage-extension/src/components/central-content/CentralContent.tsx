import React from 'react';
import { BigWelcome, Home } from './index';
import Timer from '../timer/timer';
import BreakLibrary, { Break } from '../break-library/break-library';
import QuestionPopup from '../popups/question-popup';
import { useAppSelector } from '@/store/hooks';

interface CentralContentProps {
  shouldDoBigWelcome: boolean;
}

export const CentralContent: React.FC<CentralContentProps> = ({
  shouldDoBigWelcome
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
    </div>
  );
}; 