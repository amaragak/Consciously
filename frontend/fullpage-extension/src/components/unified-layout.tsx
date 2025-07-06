import React, { useState, useEffect, useRef } from 'react';
import Header from './header';
import Footer from './footer';
import Timer from './timer/timer';
import BreakLibrary, { Break } from './break-library/break-library';
import AudioPlayer from './media-player/audio-player';
import VideoPlayer from './media-player/video-player';
import QuestionPopup from './popups/question-popup';
import { XCircle } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { onboardingUtils } from '../utils/onboarding';
import { useSessionTracking } from '../hooks/use-session-tracking';
import { useTaskContext } from '../context/task-context';
import { useLightDarkMode } from '../context/light-dark-context';
import { useTheme } from '../hooks/useTheme';
import { useUserData } from '../hooks/useUserData';
import { Menu } from './ui/menu';
import WidgetsMenu from './focus-screen-menus/widgets-menu';
import TabStashMenu from './focus-screen-menus/tab-stash-menu';
import SiteBlockerMenu from './focus-screen-menus/site-blocker-menu';
import CompactSettingsMenu from './focus-screen-menus/compact-settings-menu';
import TaskManager from './task-panel/task-manager';
import NotesOverlay from './notes-panel/notes-overlay';
import SoundscapesMenu from './focus-screen-menus/soundscapes-menu';

// Dummy variable to control animation style
const shouldDoBigWelcome = false;

interface UnifiedLayoutProps {
  showWelcome: boolean;
  onStartFocusMode: (mode?: "FOCUS" | "BREAK") => void;
  onExit: () => void;
  setShowWelcome: (show: boolean) => void;
}

export default function UnifiedLayout({
  showWelcome,
  onStartFocusMode,
  onExit,
  setShowWelcome,
}: UnifiedLayoutProps) {
  const [animationStage, setAnimationStage] = useState(0);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const { user } = useAuth();
  const { getCurrentTask } = useTaskContext();
  const { textColor, cardColor, borderColor, hoverBackgroundColor } = useLightDarkMode();
  const theme = useTheme();
  const userData = useUserData();

  // Timer state
  const [mode, setMode] = useState<"FOCUS" | "BREAK">("FOCUS");
  const [time, setTime] = useState(25 * 60);
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [intention, setIntention] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [selectedBreak, setSelectedBreak] = useState<Break | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'audio' | 'video' | null>(null);
  const [isAudioMinimized, setIsAudioMinimized] = useState(false);
  const [isVideoMinimized, setIsVideoMinimized] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [currentTask, setCurrentTask] = useState<any>(null);
  const [showCompleteTaskButton, setShowCompleteTaskButton] = useState(false);
  const [showTimerFade, setShowTimerFade] = useState(false);

  // Break library state
  const [showBreakLibrary, setShowBreakLibrary] = useState(false);
  const [showAudioPlayer, setShowAudioPlayer] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showEnergyPopup, setShowEnergyPopup] = useState(false);
  const [energyPromptType, setEnergyPromptType] = useState<"start" | "end">("start");
  const [energyCallback, setEnergyCallback] = useState<((energy: number) => void) | null>(null);
  const [showMediaTypeSelection, setShowMediaTypeSelection] = useState(false);

  // Menu state
  const [isSettingsMinimized, setIsSettingsMinimized] = useState(false);

  // Session tracking
  const {
    session,
    startFocusSession,
    startBreakSession,
    pauseSession,
    resumeSession,
    completeSession,
    interruptSession,
    isTracking,
  } = useSessionTracking();

  const intentionInputRef = useRef<HTMLInputElement>(null);
  const widgetsButtonRef = useRef<HTMLButtonElement>(null);
  const tabStashButtonRef = useRef<HTMLButtonElement>(null);
  const siteBlockerButtonRef = useRef<HTMLButtonElement>(null);
  const compactSettingsButtonRef = useRef<HTMLButtonElement>(null);
  const soundscapesButtonRef = useRef<HTMLButtonElement>(null);
  const taskManagerButtonRef = useRef<HTMLButtonElement>(null);
  const notesButtonRef = useRef<HTMLButtonElement>(null);

  // Welcome animation logic
  useEffect(() => {
    if (showWelcome) {
      const timeouts = [
        setTimeout(() => setAnimationStage(1), 80),
        setTimeout(() => setAnimationStage(2), 2400),
        setTimeout(() => setAnimationStage(3), 3200),
        setTimeout(() => setAnimationStage(4), 3840),
      ];
      return () => timeouts.forEach(clearTimeout);
    }
  }, [showWelcome]);

  // Timer countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRunning && time > 0) {
      interval = setInterval(() => {
        setTime(prev => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            // Timer completed
            setIsRunning(false);
            setElapsedTime(0);
            setPlaybackPosition(0);
            return 0;
          }
          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning, time]);

  // Handle timer completion
  useEffect(() => {
    if (time === 0 && !isRunning) {
      // Handle timer completion
      if (mode === "FOCUS") {
        // Switch to break mode when focus timer completes
        const wasOnWelcome = showWelcome;
        setMode("BREAK");
        setIsRunning(false);
        setElapsedTime(0);
        setPlaybackPosition(0);
        setTime(5 * 60);
        setInitialTime(5 * 60);
        setSelectedBreak(null);
        setSelectedMediaType(null);
        
        if (wasOnWelcome) {
          onboardingUtils.markWelcomeShown();
          setShowWelcome(false);
          setShowTimerFade(true);
        } else {
          setShowTimerFade(false);
        }
      } else {
        // Break timer completed, switch back to focus
        const wasOnWelcome = showWelcome;
        setMode("FOCUS");
        setIsRunning(false);
        setElapsedTime(0);
        setPlaybackPosition(0);
        setTime(25 * 60);
        setInitialTime(25 * 60);
        setSelectedBreak(null);
        setSelectedMediaType(null);
        
        if (wasOnWelcome) {
          onboardingUtils.markWelcomeShown();
          setShowWelcome(false);
          setShowTimerFade(true);
        } else {
          setShowTimerFade(false);
        }
      }
    }
  }, [time, isRunning, mode, showWelcome]);

  const handleStartFocusMode = () => {
    onboardingUtils.markWelcomeShown();
    setMode("FOCUS");
    setTime(25 * 60);
    setShowTimerFade(true);
    onStartFocusMode();
  };

  const openMenu = (menuName: string) => {
    setActiveMenu(activeMenu === menuName ? null : menuName);
  };

  const closeAllMenus = () => {
    setActiveMenu(null);
  };

  const getUserDisplayName = () => {
    if (!user) return 'User';
    if (user.attributes?.email) {
      return user.attributes.email.split('@')[0];
    }
    return user.username || 'User';
  };

  // Break library handlers
  const toggleBreakLibrary = () => {
    setShowBreakLibrary(!showBreakLibrary);
  };

  const handleBreakSelect = (breakItem: Break) => {
    setSelectedBreak(breakItem);
    setShowBreakLibrary(false);
    setTime(breakItem.duration * 60);
    setInitialTime(breakItem.duration * 60);
  };

  const shouldCollapseBreakLibrary = activeMenu !== null && activeMenu !== "focusStats";

  // Timer handlers
  const handlePlayPauseClick = async () => {
    if (!selectedBreak && mode === "BREAK") {
      setShowBreakLibrary(true);
      return;
    }

    if (mode === "FOCUS") {
      if (!isTracking) {
        // Starting focus session
        try {
          const currentTask = getCurrentTask();
          const goalMinutes = Math.round(time / 60);
          await startFocusSession(goalMinutes, currentTask?.id);
          setIsRunning(true);
          setIsFocused(true);
        } catch (err) {
          console.error('Failed to start focus session:', err);
        }
      } else if (session.status === 'active') {
        // Pausing focus session
        pauseSession();
        setIsRunning(false);
      } else if (session.status === 'paused') {
        // Resuming focus session
        resumeSession();
        setIsRunning(true);
      }
    } else {
      // BREAK mode
      if (isRunning) {
        pauseSession();
        setIsRunning(false);
      } else {
        // If no media type selected yet, prompt for selection popup
        if (!selectedMediaType) {
          setShowMediaTypeSelection(true);
          return;
        }

        if (isTracking && session.status === 'paused') {
          resumeSession();
          setIsRunning(true);
        } else {
                  // Start break with default energy level
        try {
          await startBreakSession(5 * 60, selectedBreak?.category as any || 'Other');
          setIsRunning(true);
        } catch (err) {
          console.error('Failed to start break session:', err);
        }
        }
      }
    }
  };

  const handleMediaTypeSelect = (mediaType: 'audio' | 'video') => {
    setSelectedMediaType(mediaType);
    setShowMediaTypeSelection(false);
    
    // Open the respective player popup
    if (mediaType === 'video') {
      setShowVideoPlayer(true);
      setIsVideoMinimized(false);
    } else {
      setShowAudioPlayer(true);
      setIsAudioMinimized(false);
    }
  };

  const handleStop = async () => {
    if (isTracking) {
      if (elapsedTime >= 60) {
        await completeSession();
      } else {
        await interruptSession();
      }
    }
    
    setIsRunning(false);
    setElapsedTime(0);
    setPlaybackPosition(0);
    handleModeChange("FOCUS");
  };

  const handleSnooze = () => {
    setTime(prev => prev + 2 * 60); // Add 2 minutes
  };

  const handleModeChange = (newMode: "FOCUS" | "BREAK") => {
    const wasOnWelcome = showWelcome;
    
    setMode(newMode);
    setIsRunning(false);
    setElapsedTime(0);
    setPlaybackPosition(0);
    
    if (newMode === "FOCUS") {
      setTime(25 * 60);
      setInitialTime(25 * 60);
      setSelectedBreak(null);
      setSelectedMediaType(null);
    } else {
      setTime(5 * 60); // Default break time
      setInitialTime(5 * 60);
    }

    // If on welcome page, exit to timer with fade
    if (wasOnWelcome) {
      onboardingUtils.markWelcomeShown();
      setShowWelcome(false);
      setShowTimerFade(true);
    } else {
      // If switching between modes, reset fade state
      setShowTimerFade(false);
    }
  };

  const handleSetIntention = (newIntention: string) => {
    setIntention(newIntention);
  };

  const handleSetIsFocused = (focused: boolean) => {
    setIsFocused(focused);
  };

  const handleCompleteTask = async () => {
    // Task completion logic would go here
    console.log('Task completed');
  };

  const handleAudioButtonClick = () => {
    setSelectedMediaType('audio');
    setShowAudioPlayer(true);
    setIsAudioMinimized(false);
  };

  const handleVideoButtonClick = () => {
    setSelectedMediaType('video');
    setShowVideoPlayer(true);
    setIsVideoMinimized(false);
  };

  const handleMaximizeAudio = () => {
    setIsAudioMinimized(false);
    setShowAudioPlayer(true);
  };

  const handleMaximizeVideo = () => {
    setIsVideoMinimized(false);
    setShowVideoPlayer(true);
  };

  const handlePlayerStop = () => {
    setIsRunning(false);
    setElapsedTime(0);
    setPlaybackPosition(0);
    setShowAudioPlayer(false);
    setShowVideoPlayer(false);
    setIsAudioMinimized(false);
    setIsVideoMinimized(false);
    setSelectedBreak(null);
    setSelectedMediaType(null);
    handleModeChange("FOCUS");
  };

  const handlePlayerPlay = () => {
    handlePlayPauseClick();
  };

  const handleFocusIntention = () => {
    intentionInputRef.current?.focus();
  };

  const handleIntentionBlur = () => {
    // Handle intention blur if needed
  };

  const handleEnergySelect = (energy: string | number) => {
    if (energyCallback) {
      energyCallback(typeof energy === 'string' ? parseInt(energy) : energy);
    }
  };

  return (
    <div className="min-h-screen w-full text-white flex flex-col relative overflow-hidden">
      {/* Header - Always rendered, never re-rendered */}
      <Header
        mode={mode}
        activeMenu={activeMenu}
        showCalendar={showCalendar}
        showWelcome={showWelcome}
        onOpenMenu={openMenu}
        onCloseMenu={closeAllMenus}
        onToggleCalendar={() => setShowCalendar(!showCalendar)}
        onCloseCalendar={() => setShowCalendar(false)}
        onModeChange={handleModeChange}
        onExitToWelcome={onExit}
        widgetsButtonRef={widgetsButtonRef}
        tabStashButtonRef={tabStashButtonRef}
        siteBlockerButtonRef={siteBlockerButtonRef}
        compactSettingsButtonRef={compactSettingsButtonRef}
      />

      {/* Welcome Content */}
      {showWelcome && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
          {shouldDoBigWelcome ? (
            // Big animation welcome
            <>
              {/* Welcome Message */}
              <div className={`text-center transition-all duration-[2400ms] ease-in-out ${
                animationStage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-0'
              } ${
                animationStage >= 2 ? 'transform -translate-y-12 mb-8' : 'mb-0'
              }`}>
                <h1 className={`font-light text-white transition-all duration-800 ease-in-out ${
                  animationStage >= 2 ? 'text-5xl' : 'text-7xl'
                }`}>
                  Hello, {getUserDisplayName()}
                </h1>
              </div>

              {/* Start Focus Mode Button */}
              <div className={`mb-8 transition-all duration-800 delay-160 ${
                animationStage >= 2 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
              }`}>
                <button 
                  onClick={handleStartFocusMode}
                  className="bg-white/10 backdrop-blur-md rounded-full px-8 py-3 border border-white/20 hover:bg-white/20 transition-all text-lg font-medium transform hover:scale-105"
                >
                  Start Focus Mode
                </button>
              </div>

              {/* Quote */}
              <div className={`transition-all duration-800 delay-240 ${
                animationStage >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}>
                <p className="text-base text-white leading-relaxed text-center">
                  "I'm connected to my why and focused on the next step."
                </p>
              </div>
            </>
                      ) : (
              // Simple fade-in welcome
              <div className="text-center animate-in fade-in duration-700">
                <h1 className="font-light text-white text-5xl mb-8">
                  Hello, {getUserDisplayName()}
                </h1>
                <button 
                  onClick={handleStartFocusMode}
                  className="bg-white/10 backdrop-blur-md rounded-full px-8 py-3 border border-white/20 hover:bg-white/20 transition-all text-lg font-medium transform hover:scale-105"
                >
                  Start Focus Mode
                </button>
              </div>
            )}
        </div>
      )}

      {/* Timer Content */}
      {!showWelcome && (
        <div className={`flex-1 flex flex-col items-center justify-center relative z-10 ${
          showTimerFade ? 'animate-in fade-in duration-700' : ''
        }`}> 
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
            onModeChange={handleModeChange}
            onPlayPauseClick={handlePlayPauseClick}
            onStop={handleStop}
            onCompleteTask={handleCompleteTask}
            onAudioButtonClick={handleAudioButtonClick}
            onVideoButtonClick={handleVideoButtonClick}
            onMaximizeAudio={handleMaximizeAudio}
            onMaximizeVideo={handleMaximizeVideo}
            onSnooze={handleSnooze}
            onPlayerStop={handlePlayerStop}
            onPlayerPlay={handlePlayerPlay}
            onFocusIntention={handleFocusIntention}
            onIntentionChange={handleSetIntention}
            onIntentionBlur={handleIntentionBlur}
            onSetIsFocused={handleSetIsFocused}
            onExit={onExit}
          />
        </div>
      )}

      {/* Timer-related content - Only rendered when not showing welcome */}
      {!showWelcome && (
        <>
          {/* Break Library - Only shown in BREAK mode */}
          {mode === "BREAK" && (
            <>
              {!showBreakLibrary && (
                <div className="fixed left-6 top-1/2 transform -translate-y-1/2 z-40">
                  <div className="relative group">
                    <button
                      onClick={toggleBreakLibrary}
                      style={{
                        backgroundColor: cardColor,
                        color: textColor,
                        borderColor: borderColor
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = hoverBackgroundColor;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = cardColor;
                      }}
                      className="rounded-full p-3 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                      Break Library
                    </div>
                  </div>
                </div>
              )}
              
              <BreakLibrary
                isOpen={showBreakLibrary}
                onToggle={toggleBreakLibrary}
                onBreakSelect={handleBreakSelect}
                selectedBreak={selectedBreak}
                shouldCollapse={shouldCollapseBreakLibrary}
              />
            </>
          )}

          {/* Audio Player */}
          {showAudioPlayer && selectedBreak && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
              <div className="relative">
                <button
                  onClick={() => {
                    setShowAudioPlayer(false);
                    setIsAudioMinimized(false);
                    setSelectedBreak(null);
                    setSelectedMediaType(null);
                    setIsRunning(false);
                  }}
                  className="absolute top-4 right-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
                >
                  <XCircle />
                </button>
                <AudioPlayer 
                  breakItem={selectedBreak} 
                  onPlay={handlePlayerPlay} 
                  onMinimize={() => {
                    setIsAudioMinimized(true);
                    setShowAudioPlayer(false);
                  }}
                  onStop={handlePlayerStop}
                  onPlaybackEvent={(event, position) => {
                    setPlaybackPosition(position);
                  }}
                  currentPosition={playbackPosition}
                  isActuallyPlaying={isRunning && mode === "BREAK"}
                />
              </div>
            </div>
          )}

          {/* Video Player */}
          {showVideoPlayer && selectedBreak && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
              <div className="relative">
                <button
                  onClick={() => {
                    setShowVideoPlayer(false);
                    setIsVideoMinimized(false);
                    setSelectedBreak(null);
                    setSelectedMediaType(null);
                    setIsRunning(false);
                  }}
                  className="absolute top-4 right-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
                >
                  <XCircle />
                </button>
                <VideoPlayer 
                  breakItem={selectedBreak} 
                  onPlay={handlePlayerPlay} 
                  onMinimize={() => {
                    setIsVideoMinimized(true);
                    setShowVideoPlayer(false);
                  }}
                  onStop={handlePlayerStop}
                  onPlaybackEvent={(event, position) => {
                    setPlaybackPosition(position);
                  }}
                  currentPosition={playbackPosition}
                  isActuallyPlaying={isRunning && mode === "BREAK"}
                />
              </div>
            </div>
          )}

          {/* Energy Popup */}
          {showEnergyPopup && (
            <QuestionPopup
              isOpen={showEnergyPopup}
              onClose={() => {
                setShowEnergyPopup(false);
                setEnergyCallback(null);
              }}
              question={energyPromptType === "start" ? "Energy before break? (1-10)" : "Energy after break? (1-10)"}
              options={Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: (i + 1).toString() }))}
              onSelect={handleEnergySelect}
              title="Energy Check-in"
            />
          )}

          {/* Media Type Selection */}
          {showMediaTypeSelection && selectedBreak && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Choose Media Type</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => handleMediaTypeSelect('audio')}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg transition-colors"
                  >
                    Audio
                  </button>
                  <button
                    onClick={() => handleMediaTypeSelect('video')}
                    className="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg transition-colors"
                  >
                    Video
                  </button>
                  <button
                    onClick={() => setShowMediaTypeSelection(false)}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 px-4 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Menu Components */}
      <Menu 
        isOpen={activeMenu === "widgets"} 
        onClose={closeAllMenus}
        title="Widgets"
        content={<WidgetsMenu isOpen={activeMenu === "widgets"} onClose={closeAllMenus} />}
        buttonRef={widgetsButtonRef}
      />
      <Menu 
        isOpen={activeMenu === "tabStash"} 
        onClose={closeAllMenus}
        title="Tab Stash"
        content={
          <TabStashMenu isOpen={activeMenu === "tabStash"} onClose={closeAllMenus} />
        }
        buttonRef={tabStashButtonRef}
      />
      <Menu 
        isOpen={activeMenu === "siteBlocker"} 
        onClose={closeAllMenus}
        title="Site Control"
        content={
          <SiteBlockerMenu
            isOpen={activeMenu === "siteBlocker"}
            onClose={closeAllMenus}
          />
        }
        buttonRef={siteBlockerButtonRef}
        customWidth="384px"
      />
      <CompactSettingsMenu
        isOpen={activeMenu === "compactSettings"}
        onClose={() => setActiveMenu(null)}
        isMinimized={isSettingsMinimized}
        onToggleMinimize={() => setIsSettingsMinimized(!isSettingsMinimized)}
        soundscapes={[]}
        selectedSoundscape=""
        onSoundscapeChange={() => {}}
        currentTheme={theme.currentTheme}
        onThemeChange={(newTheme: string) => theme.changeTheme(newTheme as any)}
        buttonRef={compactSettingsButtonRef}
      />
              <TaskManager isOpen={activeMenu === "taskManager"} onClose={() => setActiveMenu(null)} buttonRef={taskManagerButtonRef} />
        <NotesOverlay isOpen={activeMenu === "notesOverlay"} onClose={() => setActiveMenu(null)} buttonRef={notesButtonRef} />
        <Menu 
          isOpen={activeMenu === "soundscapes"} 
          onClose={closeAllMenus}
          title="Ambient Sounds"
          content={
            <SoundscapesMenu
              isOpen={activeMenu === "soundscapes"}
              onClose={closeAllMenus}
              soundEnabled={userData.soundEnabled}
              activeSound={userData.activeSound}
              onToggleSound={userData.toggleSound}
              onToggleSoundEnabled={userData.toggleSoundMute}
              onClearActiveSound={userData.clearActiveSound}
            />
          }
          position="bottom-left"
          buttonRef={soundscapesButtonRef}
          fixedHeight={true}
          customWidth="480px"
        />

      {/* Footer - Always rendered, never re-rendered */}
      <Footer
        activeMenu={activeMenu}
        onOpenMenu={openMenu}
        showWelcome={showWelcome}
        shouldDoBigWelcome={shouldDoBigWelcome}
        compactSettingsButtonRef={compactSettingsButtonRef}
        soundscapesButtonRef={soundscapesButtonRef}
        taskManagerButtonRef={taskManagerButtonRef}
        notesButtonRef={notesButtonRef}
      />
    </div>
  );
} 