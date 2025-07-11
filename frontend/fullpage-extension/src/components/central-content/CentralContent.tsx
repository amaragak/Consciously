import React from 'react';
import { BigWelcome, Home } from './index';
import Timer from '../timer/timer';
import BreakLibrary, { Break } from '../break-library/break-library';
import QuestionPopup from '../popups/question-popup';
import { useAppSelector } from '@/store/hooks';

interface CentralContentProps {
  // showWelcome: boolean;
  shouldDoBigWelcome: boolean;
  // showTimer: boolean;
  // mode: "FOCUS" | "BREAK";
  time: number;
  initialTime: number;
  isRunning: boolean;
  // selectedBreak: Break | null;
  selectedMediaType: 'audio' | 'video' | null;
  showCompleteTaskButton: boolean;
  currentTask: any;
  breakGoal: number;
  onStartFocusMode: () => void;
  onPlayPauseClick: () => void;
  onStop: () => void;
  onCompleteTask: () => void;
  onSnooze: () => void;
  onPlayerStop: () => void;
  // onCloseBreakLibrary: () => void;
  // onBreakSelect: (breakItem: Break) => void;
  onDirectMediaPlay: (breakItem: Break, mediaType: 'audio' | 'video') => void;
  shouldCollapseBreakLibrary: boolean;
  showEnergyPopup: boolean;
  energyPromptType: "start" | "end";
  onEnergySelect: (energy: string | number) => void;
  onCloseEnergyPopup: () => void;
}

export const CentralContent: React.FC<CentralContentProps> = ({
  // showWelcome,
  shouldDoBigWelcome,
  // showTimer,
  // mode,
  time,
  initialTime,
  isRunning,
  // selectedBreak,
  selectedMediaType,
  showCompleteTaskButton,
  currentTask,
  breakGoal,
  onStartFocusMode,
  onPlayPauseClick,
  onStop,
  onCompleteTask,
  onSnooze,
  onPlayerStop,
  // onCloseBreakLibrary,
  // onBreakSelect,
  onDirectMediaPlay,
  shouldCollapseBreakLibrary,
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
          <BigWelcome onStartFocusMode={onStartFocusMode} />
        ) : (
          <Home onStartFocusMode={onStartFocusMode} />
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center relative z-10">
      {currentPage === 'focus' || !showBreakLibrary ? (
        <Timer
          time={time}
          progress={initialTime > 0 ? ((initialTime - time) / initialTime) * 100 : 0}
          isRunning={isRunning}
          // selectedBreak={selectedBreak}
          selectedMediaType={selectedMediaType}
          showCompleteTaskButton={showCompleteTaskButton}
          currentTask={currentTask}
          onPlayPauseClick={onPlayPauseClick}
          onStop={onStop}
          onCompleteTask={onCompleteTask}
          onSnooze={onSnooze}
          onPlayerStop={onPlayerStop}
        />
      ) : (
        <BreakLibrary
          // onToggle={onCloseBreakLibrary}
          // onBreakSelect={onBreakSelect}
          // selectedBreak={selectedBreak}
          shouldCollapse={shouldCollapseBreakLibrary}
          onDirectMediaPlay={onDirectMediaPlay}
          breakGoal={breakGoal}
        />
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