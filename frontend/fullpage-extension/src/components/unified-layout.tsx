import React, { useState, useEffect, useRef } from 'react';
import Header from './header/Header';
import Footer from './footer/Footer';
import QuestionPopup from './popups/question-popup';
import { XCircle, NotebookText } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { onboardingUtils } from '../utils/onboarding';
import { useSessionTracking } from '../hooks/use-session-tracking';
import { useTaskContext } from '../context/task-context';
import { useLightDarkMode } from '../context/light-dark-context';
import { UserDataProvider, useUserDataContext } from '../context/user-data-context';
import { CentralContent } from './central-content';
import { Break } from './break-library/break-library';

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
  return (
    <UserDataProvider>
      <UnifiedLayoutContent 
        showWelcome={showWelcome}
        onStartFocusMode={onStartFocusMode}
        onExit={onExit}
        setShowWelcome={setShowWelcome}
      />
    </UserDataProvider>
  );
}

// Separate component for the content that uses the context
function UnifiedLayoutContent({
  showWelcome,
  onStartFocusMode,
  onExit,
  setShowWelcome,
}: UnifiedLayoutProps) {

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const { user } = useAuth();
  const { getCurrentTask } = useTaskContext();
  const { textColor, cardColor, borderColor, hoverBackgroundColor } = useLightDarkMode();
  const userData = useUserDataContext();

  // Timer state - initialize from localStorage or defaults
  const [mode, setMode] = useState<"FOCUS" | "BREAK">(() => {
    const saved = localStorage.getItem('conciously_timer_mode');
    return saved ? saved as "FOCUS" | "BREAK" : "FOCUS";
  });
  const [time, setTime] = useState(() => {
    const saved = localStorage.getItem('conciously_timer_time');
    return saved ? parseInt(saved) : 25 * 60;
  });
  const [initialTime, setInitialTime] = useState(() => {
    const saved = localStorage.getItem('conciously_timer_initialTime');
    return saved ? parseInt(saved) : 25 * 60;
  });
  const [isRunning, setIsRunning] = useState(() => {
    const saved = localStorage.getItem('conciously_timer_isRunning');
    return saved ? saved === 'true' : false;
  });
  const [intention, setIntention] = useState(() => {
    const saved = localStorage.getItem('conciously_timer_intention');
    return saved || "";
  });
  const [startTime, setStartTime] = useState(() => {
    const saved = localStorage.getItem('conciously_timer_startTime');
    return saved ? parseInt(saved) : Date.now();
  });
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

  // UI state - initialize from localStorage or defaults
  const [localShowWelcome, setLocalShowWelcome] = useState(() => {
    const saved = localStorage.getItem('conciously_showWelcome');
    return saved !== null ? saved === 'true' : true; // Default to true (show introduction)
  });
  const [localActiveMenu, setLocalActiveMenu] = useState<string | null>(() => {
    const saved = localStorage.getItem('conciously_activeMenu');
    return saved !== null ? saved : null;
  });

  // Break library state
  const [showBreakLibrary, setShowBreakLibrary] = useState(false);
  const [showEnergyPopup, setShowEnergyPopup] = useState(false);
  const [energyPromptType, setEnergyPromptType] = useState<"start" | "end">("start");
  const [energyCallback, setEnergyCallback] = useState<((energy: number) => void) | null>(null);

  // Persistent break goal state
  const [breakGoal, setBreakGoal] = useState(90); // Default 90 minutes
  const [breakGoalLoaded, setBreakGoalLoaded] = useState(false);

  // Load break goal from localStorage on mount
  useEffect(() => {
    const savedBreakGoal = localStorage.getItem('conciously_breakGoal');
    if (savedBreakGoal) {
      setBreakGoal(parseInt(savedBreakGoal)); // treat as minutes
    }
    setBreakGoalLoaded(true);
  }, []);

  // Save break goal to localStorage when it changes
  useEffect(() => {
    if (breakGoalLoaded) {
      localStorage.setItem('conciously_breakGoal', breakGoal.toString());
    }
  }, [breakGoal, breakGoalLoaded]);

  // Menu state
  const [isSettingsMinimized, setIsSettingsMinimized] = useState(false);
  const [widgetPanelTitle, setWidgetPanelTitle] = useState('Widgets');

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
  const themeButtonRef = useRef<HTMLButtonElement>(null);
  const soundscapesButtonRef = useRef<HTMLButtonElement>(null);

  // Add state to control timer visibility
  const [showTimer, setShowTimer] = useState(true);
  
  // Load initial state from localStorage
  useEffect(() => {
    const savedShowTimer = localStorage.getItem('conciously_showTimer');
    const savedShowBreakLibrary = localStorage.getItem('conciously_showBreakLibrary');
    const savedSelectedBreak = localStorage.getItem('conciously_selectedBreak');
    
    if (savedShowTimer !== null) {
      setShowTimer(savedShowTimer === 'true');
    }
    if (savedShowBreakLibrary !== null) {
      setShowBreakLibrary(savedShowBreakLibrary === 'true');
    }
    if (savedSelectedBreak !== null) {
      try {
        setSelectedBreak(JSON.parse(savedSelectedBreak));
      } catch (e) {
        console.error('Error parsing selectedBreak from localStorage:', e);
      }
    }
  }, []);

  // Track if we're mounted (to prevent writing to localStorage on initial load)
  const isMountedRef = useRef(false);
  const timerSyncedRef = useRef(false);

  // Sync state across tabs
  useEffect(() => {
    isMountedRef.current = true;
    
    function handleStorage(event: StorageEvent) {
      if (event.key === 'conciously_showWelcome' && event.newValue !== null) {
        setLocalShowWelcome(event.newValue === 'true');
      }
      if (event.key === 'conciously_activeMenu' && event.newValue !== null) {
        setLocalActiveMenu(event.newValue);
      }
      if (event.key === 'conciously_timer_mode' && event.newValue !== null) {
        setMode(event.newValue as "FOCUS" | "BREAK");
      }
      if (event.key === 'conciously_timer_time' && event.newValue !== null) {
        setTime(parseInt(event.newValue));
        timerSyncedRef.current = true; // Mark as synchronized
      }
      if (event.key === 'conciously_timer_initialTime' && event.newValue !== null) {
        setInitialTime(parseInt(event.newValue));
      }
      if (event.key === 'conciously_timer_isRunning' && event.newValue !== null) {
        setIsRunning(event.newValue === 'true');
      }
      if (event.key === 'conciously_timer_intention' && event.newValue !== null) {
        setIntention(event.newValue);
      }
      if (event.key === 'conciously_timer_startTime' && event.newValue !== null) {
        setStartTime(parseInt(event.newValue));
      }
      if (event.key === 'conciously_breakGoal' && event.newValue !== null) {
        setBreakGoal(parseInt(event.newValue));
      }
      if (event.key === 'conciously_showTimer' && event.newValue !== null) {
        setShowTimer(event.newValue === 'true');
      }
      if (event.key === 'conciously_showBreakLibrary' && event.newValue !== null) {
        setShowBreakLibrary(event.newValue === 'true');
      }
      if (event.key === 'conciously_selectedBreak' && event.newValue !== null) {
        try {
          setSelectedBreak(JSON.parse(event.newValue));
        } catch (e) {
          console.error('Error parsing selectedBreak from storage event:', e);
        }
      }
    }
    
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Save state to localStorage when it changes (only after mount)
  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_showWelcome', localShowWelcome.toString());
    }
  }, [localShowWelcome]);

  useEffect(() => {
    if (isMountedRef.current) {
      if (localActiveMenu !== null) {
        localStorage.setItem('conciously_activeMenu', localActiveMenu);
      } else {
        localStorage.removeItem('conciously_activeMenu');
      }
    }
  }, [localActiveMenu]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_timer_mode', mode);
    }
  }, [mode]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_timer_time', time.toString());
    }
  }, [time]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_timer_initialTime', initialTime.toString());
    }
  }, [initialTime]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_timer_isRunning', isRunning.toString());
    }
  }, [isRunning]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_timer_intention', intention);
    }
  }, [intention]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_timer_startTime', startTime.toString());
    }
  }, [startTime]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_breakGoal', breakGoal.toString());
    }
  }, [breakGoal]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_showTimer', showTimer.toString());
    }
  }, [showTimer]);

  useEffect(() => {
    if (isMountedRef.current) {
      localStorage.setItem('conciously_showBreakLibrary', showBreakLibrary.toString());
    }
  }, [showBreakLibrary]);

  useEffect(() => {
    if (isMountedRef.current) {
      if (selectedBreak) {
        localStorage.setItem('conciously_selectedBreak', JSON.stringify(selectedBreak));
      } else {
        localStorage.removeItem('conciously_selectedBreak');
      }
    }
  }, [selectedBreak]);

  // Timer countdown effect with accurate time sync
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRunning && time > 0) {
      interval = setInterval(() => {
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        const newTime = Math.max(0, initialTime - elapsed);
        
        if (newTime <= 0) {
          // Timer completed
          setIsRunning(false);
          setElapsedTime(0);
          setPlaybackPosition(0);
          setTime(0);
        } else {
          setTime(newTime);
        }
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning, startTime, initialTime]);

  // Initialize timer state when component mounts or when switching tabs
  useEffect(() => {
    if (isRunning && startTime && initialTime && !timerSyncedRef.current) {
      const now = Date.now();
      const elapsed = Math.floor((now - startTime) / 1000);
      const calculatedTime = Math.max(0, initialTime - elapsed);
      
      // Only update if the calculated time is different from current time
      // This ensures smooth transitions when switching tabs
      if (calculatedTime !== time && calculatedTime >= 0) {
        setTime(calculatedTime);
      }
    }
    // Reset the sync flag after initialization
    timerSyncedRef.current = false;
  }, [isRunning, startTime, initialTime]); // Removed 'time' from dependencies to prevent loops

  // Handle timer completion
  useEffect(() => {
    if (time === 0 && !isRunning) {
      // Complete the current session before switching modes
      if (isTracking) {
        completeSession();
      }
      
      // Handle timer completion
      if (mode === "FOCUS") {
        // Switch to break mode when focus timer completes
        const wasOnWelcome = localShowWelcome;
        setMode("BREAK");
        setIsRunning(false);
        setElapsedTime(0);
        setPlaybackPosition(0);
        setTime(5 * 60); // Default 5 minutes for break timer
        setInitialTime(5 * 60); // Default 5 minutes for break timer
        setStartTime(Date.now());
        setSelectedBreak(null);
        setSelectedMediaType(null);
        
        if (wasOnWelcome) {
          onboardingUtils.markWelcomeShown();
          setLocalShowWelcome(false);
          setShowTimerFade(true);
        } else {
          setShowTimerFade(false);
        }
      } else {
        // Break timer completed, switch back to focus
        const wasOnWelcome = localShowWelcome;
        setMode("FOCUS");
        setIsRunning(false);
        setElapsedTime(0);
        setPlaybackPosition(0);
        setTime(25 * 60); // Default focus time
        setInitialTime(25 * 60); // Default focus time
        setStartTime(Date.now());
        setSelectedBreak(null);
        setSelectedMediaType(null);
        
        if (wasOnWelcome) {
          onboardingUtils.markWelcomeShown();
          setLocalShowWelcome(false);
          setShowTimerFade(true);
        } else {
          setShowTimerFade(false);
        }
      }
    }
  }, [time, isRunning, mode, localShowWelcome, isTracking, completeSession, breakGoal]);

  const handleStartFocusMode = () => {
    onboardingUtils.markWelcomeShown();
    setMode("FOCUS");
    setTime(25 * 60);
    setInitialTime(25 * 60);
    setStartTime(Date.now());
    setLocalShowWelcome(false);
    setShowTimerFade(true);
    setShowTimer(true);
    setShowBreakLibrary(false);
    onStartFocusMode();
  };

  const openMenu = (menuName: string) => {
    setLocalActiveMenu(localActiveMenu === menuName ? null : menuName);
  };

  const closeAllMenus = () => {
    setLocalActiveMenu(null);
  };

  // Break library handlers
  const toggleBreakLibrary = () => {
    setShowBreakLibrary(!showBreakLibrary);
  };



  const handleCloseBreakLibrary = () => {
    setShowBreakLibrary(false);
    setShowTimer(true);
  };

  const handleBreakSelect = (breakItem: Break) => {
    setSelectedBreak(breakItem);
    setShowBreakLibrary(false);
    setShowTimer(true);
    setMode("BREAK");
    // Use the selected break's duration (in minutes) for the timer
    setTime(breakItem.duration * 60);
    setInitialTime(breakItem.duration * 60);
    setStartTime(Date.now());
  };

  const shouldCollapseBreakLibrary = localActiveMenu !== null && localActiveMenu !== "focusStats";

  // Timer handlers
  const handlePlayPauseClick = () => {
    if (!selectedBreak && mode === "BREAK") {
      setShowBreakLibrary(true);
      setShowTimer(false);
      return;
    }

    if (mode === "FOCUS") {
      // Check if we should start a new session
      if (!isTracking) {
        // Starting focus session
        const currentTask = getCurrentTask();
        const goalMinutes = Math.round(time / 60);
        startFocusSession(goalMinutes, currentTask?.id);
        setStartTime(Date.now());
        setIsRunning(true);
        setIsFocused(true);
      } else if (session.status === 'active') {
        // Pausing focus session
        pauseSession();
        setIsRunning(false);
      } else if (session.status === 'paused') {
        // Resuming focus session
        resumeSession();
        setStartTime(Date.now() - (initialTime - time) * 1000);
        setIsRunning(true);
      }
    } else {
      // BREAK mode - simplified without audio/video
      if (isRunning) {
        pauseSession();
        setIsRunning(false);
      } else {
        if (isTracking && session.status === 'paused') {
          resumeSession();
          setStartTime(Date.now() - (initialTime - time) * 1000);
          setIsRunning(true);
        } else {
          // Start break session
          const breakDuration = selectedBreak ? selectedBreak.duration * 60 : 5 * 60;
          
          // Map break types from break library to break stats
          const breakTypeMap: Record<string, string> = {
            'Physical': 'Movement',
            'Mindfulness': 'Mindfulness',
            'Creative': 'Creative',
            'Reset': 'Reset'
          };
          
          const mappedBreakType = selectedBreak?.breakType 
            ? (breakTypeMap[selectedBreak.breakType] as any || 'Other')
            : 'Other';
            
          // Use consistent break goal instead of break duration
          startBreakSession(breakGoal, mappedBreakType, 'timer');
          setStartTime(Date.now());
          setIsRunning(true);
        }
      }
    }
  };

  // Media type selection handler removed - no longer needed

  const handleStop = async () => {
    if (isTracking) {
      // Always interrupt when stop button is pressed
      await interruptSession();
    }
    
    setIsRunning(false);
    setElapsedTime(0);
    setPlaybackPosition(0);
    handleModeChange("FOCUS");
  };

  const handleSnooze = () => {
    setTime(prev => prev + 2 * 60); // Add 2 minutes
  };

  const handleModeChange = async (newMode: "FOCUS" | "BREAK") => {
    // Always interrupt any active session before switching modes
    if (isTracking) {
      await interruptSession();
    }

    const wasOnWelcome = localShowWelcome;
    setMode(newMode);
    setIsRunning(false);
    setElapsedTime(0);
    setPlaybackPosition(0);

    if (newMode === "FOCUS") {
      setTime(25 * 60);
      setInitialTime(25 * 60);
      setStartTime(Date.now());
      setSelectedBreak(null);
      setSelectedMediaType(null);
      setShowBreakLibrary(false);
      setShowTimer(true);
    } else {
      setTime(5 * 60); // Default 5 minutes for break timer
      setInitialTime(5 * 60); // Default 5 minutes for break timer
      setStartTime(Date.now());
      setShowBreakLibrary(true);
      setShowTimer(false);
    }

    // If on welcome page, exit to timer with fade
    if (wasOnWelcome) {
      onboardingUtils.markWelcomeShown();
      setLocalShowWelcome(false);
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

  // Audio and video handlers removed - no longer needed for break mode

  // Audio/video handlers removed - no longer needed

  const handlePlayerStop = async () => {
    if (isTracking) {
      // Always interrupt when stop button is pressed
      await interruptSession();
    }
    
    setIsRunning(false);
    setElapsedTime(0);
    setPlaybackPosition(0);
    setSelectedBreak(null);
    setSelectedMediaType(null);
    handleModeChange("FOCUS");
  };

  const handlePlayerPlay = () => {
    handlePlayPauseClick();
  };

  // Handle direct media playback from break library
  const handleDirectMediaPlay = (breakItem: Break, mediaType: 'audio' | 'video') => {
    // Record that a break was started directly (not through timer)
    console.log(`Direct ${mediaType} playback started for break:`, breakItem.title);
    
    // The actual stats recording will be handled by the audio/video player components
    // This is just for logging and any additional unified layout logic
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

  const handleExitToWelcome = async () => {
    // Always interrupt any active session before exiting
    if (isTracking) {
      await interruptSession();
    }

    setIsRunning(false);
    setLocalShowWelcome(true);
    setShowWelcome(true); // Inform parent
    setShowTimerFade(false);
    setLocalActiveMenu(null);
    // Optionally reset break library etc.
  };

  return (
    <div className="min-h-screen w-full text-white flex flex-col relative overflow-hidden">
      {/* Header - Always rendered, never re-rendered */}
      <Header
        mode={mode}
        activeMenu={localActiveMenu}
        showCalendar={showCalendar}
        showWelcome={localShowWelcome}
        onOpenMenu={openMenu}
        onCloseMenu={closeAllMenus}
        onToggleCalendar={() => setShowCalendar(!showCalendar)}
        onCloseCalendar={() => setShowCalendar(false)}
        onModeChange={handleModeChange}
        onExitToWelcome={handleExitToWelcome}
        widgetsButtonRef={widgetsButtonRef}
        tabStashButtonRef={tabStashButtonRef}
        siteBlockerButtonRef={siteBlockerButtonRef}
        themeButtonRef={themeButtonRef}
      />

      {/* Central Content */}
      <CentralContent
        showWelcome={localShowWelcome}
        shouldDoBigWelcome={shouldDoBigWelcome}
        showTimer={showTimer}
        mode={mode}
        time={time}
        initialTime={initialTime}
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
        breakGoal={breakGoal}
        onStartFocusMode={handleStartFocusMode}
        onModeChange={handleModeChange}
        onPlayPauseClick={handlePlayPauseClick}
        onStop={handleStop}
        onCompleteTask={handleCompleteTask}
        onSnooze={handleSnooze}
        onPlayerStop={handlePlayerStop}
        onPlayerPlay={handlePlayerPlay}
        onFocusIntention={handleFocusIntention}
        onIntentionChange={handleSetIntention}
        onIntentionBlur={handleIntentionBlur}
        onSetIsFocused={handleSetIsFocused}
        onExit={onExit}
        onCloseBreakLibrary={handleCloseBreakLibrary}
        onBreakSelect={handleBreakSelect}
        onDirectMediaPlay={handleDirectMediaPlay}
        shouldCollapseBreakLibrary={shouldCollapseBreakLibrary}
        showEnergyPopup={showEnergyPopup}
        energyPromptType={energyPromptType}
        energyCallback={energyCallback}
        onEnergySelect={handleEnergySelect}
        onCloseEnergyPopup={() => {
          setShowEnergyPopup(false);
          setEnergyCallback(null);
        }}
      />

      {/* Menu Components */}

      {/* Footer - Always rendered, never re-rendered */}
      <Footer
        activeMenu={localActiveMenu}
        onOpenMenu={openMenu}
        showWelcome={localShowWelcome}
        shouldDoBigWelcome={shouldDoBigWelcome}
        themeButtonRef={themeButtonRef}
        soundscapesButtonRef={soundscapesButtonRef}
        breakGoal={breakGoal}
        onBreakGoalChange={setBreakGoal}
      />
    </div>
  );
} 