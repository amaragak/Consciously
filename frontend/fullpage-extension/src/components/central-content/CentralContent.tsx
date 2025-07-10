import React from 'react';
import { BigWelcome, Home } from './index';
import Timer from '../timer/timer';
import BreakLibrary, { Break } from '../break-library/break-library';
import QuestionPopup from '../popups/question-popup';

interface CentralContentProps {
  showWelcome: boolean;
  shouldDoBigWelcome: boolean;
  showTimer: boolean;
  mode: "FOCUS" | "BREAK";
  time: number;
  initialTime: number;
  isRunning: boolean;
  selectedBreak: Break | null;
  selectedMediaType: 'audio' | 'video' | null;
  isAudioMinimized: boolean;
  isVideoMinimized: boolean;
  elapsedTime: number;
  playbackPosition: number;
  showCompleteTaskButton: boolean;
  currentTask: any;
  intention: string;
  isFocused: boolean;
  intentionInputRef: React.RefObject<HTMLInputElement>;
  breakGoal: number;
  onStartFocusMode: () => void;
  onModeChange: (mode: "FOCUS" | "BREAK") => void;
  onPlayPauseClick: () => void;
  onStop: () => void;
  onCompleteTask: () => void;
  onSnooze: () => void;
  onPlayerStop: () => void;
  onPlayerPlay: () => void;
  onFocusIntention: () => void;
  onIntentionChange: (intention: string) => void;
  onIntentionBlur: () => void;
  onSetIsFocused: (focused: boolean) => void;
  onExit: () => void;
  onCloseBreakLibrary: () => void;
  onBreakSelect: (breakItem: Break) => void;
  onDirectMediaPlay: (breakItem: Break, mediaType: 'audio' | 'video') => void;
  shouldCollapseBreakLibrary: boolean;
  showEnergyPopup: boolean;
  energyPromptType: "start" | "end";
  energyCallback: ((energy: number) => void) | null;
  onEnergySelect: (energy: string | number) => void;
  onCloseEnergyPopup: () => void;
}

export const CentralContent: React.FC<CentralContentProps> = ({
  showWelcome,
  shouldDoBigWelcome,
  showTimer,
  mode,
  time,
  initialTime,
  isRunning,
  selectedBreak,
  selectedMediaType,
  isAudioMinimized,
  isVideoMinimized,
  elapsedTime,
  playbackPosition,
  showCompleteTaskButton,
  currentTask,
  intention,
  isFocused,
  intentionInputRef,
  breakGoal,
  onStartFocusMode,
  onModeChange,
  onPlayPauseClick,
  onStop,
  onCompleteTask,
  onSnooze,
  onPlayerStop,
  onPlayerPlay,
  onFocusIntention,
  onIntentionChange,
  onIntentionBlur,
  onSetIsFocused,
  onExit,
  onCloseBreakLibrary,
  onBreakSelect,
  onDirectMediaPlay,
  shouldCollapseBreakLibrary,
  showEnergyPopup,
  energyPromptType,
  energyCallback,
  onEnergySelect,
  onCloseEnergyPopup,
}) => {
  if (showWelcome) {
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
      {showTimer ? (
        <Timer
          mode={mode}
          time={time}
          progress={initialTime > 0 ? ((initialTime - time) / initialTime) * 100 : 0}
          isRunning={isRunning}
          selectedBreak={selectedBreak}
          selectedMediaType={selectedMediaType}
          isAudioMinimized={isAudioMinimized}
          isVideoMinimized={isVideoMinimized}
          elapsedTime={elapsedTime}
          playbackPosition={playbackPosition}
          showCompleteTaskButton={showCompleteTaskButton}
          currentTask={currentTask}
          intention={intention}
          isFocused={isFocused}
          intentionInputRef={intentionInputRef}
          onModeChange={onModeChange}
          onPlayPauseClick={onPlayPauseClick}
          onStop={onStop}
          onCompleteTask={onCompleteTask}
          onAudioButtonClick={() => {}}
          onVideoButtonClick={() => {}}
          onMaximizeAudio={() => {}}
          onMaximizeVideo={() => {}}
          onSnooze={onSnooze}
          onPlayerStop={onPlayerStop}
          onPlayerPlay={onPlayerPlay}
          onFocusIntention={onFocusIntention}
          onIntentionChange={onIntentionChange}
          onIntentionBlur={onIntentionBlur}
          onSetIsFocused={onSetIsFocused}
          onExit={onExit}
        />
      ) : (
        <BreakLibrary
          isOpen={true}
          onToggle={onCloseBreakLibrary}
          onBreakSelect={onBreakSelect}
          selectedBreak={selectedBreak}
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