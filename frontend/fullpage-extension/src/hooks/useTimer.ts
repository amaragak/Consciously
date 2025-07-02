import { useState, useEffect, useRef } from 'react';
import { FocusSessionsService, FocusSession } from '../services/FocusSessionsService';
import { BreakActivity } from '../services/BreaksService';

type ActiveTab = 'focus' | 'break';

interface UseTimerProps {
  userPreferences?: {
    focusTime: number;
    breakTime: number;
  };
  onTimerComplete?: () => void;
  onBreakComplete?: () => void;
  showMediaPlayer: boolean;
}

export const useTimer = ({ userPreferences, onTimerComplete, onBreakComplete, showMediaPlayer }: UseTimerProps) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('focus');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [breakTimeLeft, setBreakTimeLeft] = useState<number>(5 * 60);
  const [timerStartTime, setTimerStartTime] = useState<number | null>(null);
  const [selectedBreak, setSelectedBreak] = useState<BreakActivity | null>(null);
  const [currentSession, setCurrentSession] = useState<FocusSession | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Timer persistence functions
  const saveTimerState = async () => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      const timerState = {
        isPlaying,
        timeLeft,
        breakTimeLeft,
        activeTab,
        timerStartTime,
        selectedBreak: selectedBreak ? {
          breakId: selectedBreak.breakId,
          title: selectedBreak.title,
          breakType: selectedBreak.breakType
        } : null,
        lastUpdate: Date.now()
      };
      
      try {
        await chrome.storage.local.set({ timerState });
        console.log('Timer state saved:', timerState);
      } catch (error) {
        console.error('Failed to save timer state:', error);
      }
    }
  };

  const loadTimerState = async (breakLibrary: BreakActivity[]) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      try {
        const result = await chrome.storage.local.get(['timerState']);
        if (result.timerState) {
          const state = result.timerState;
          console.log('Loaded timer state:', state);
          
          // If timer was playing, calculate elapsed time and update
          if (state.isPlaying && state.timerStartTime && state.lastUpdate) {
            const now = Date.now();
            const elapsedSinceLastUpdate = Math.floor((now - state.lastUpdate) / 1000);
            
            if (state.activeTab === 'focus') {
              const newTimeLeft = Math.max(0, state.timeLeft - elapsedSinceLastUpdate);
              setTimeLeft(newTimeLeft);
              
              if (newTimeLeft === 0) {
                // Timer finished while popup was closed
                setIsPlaying(false);
                setActiveTab('break');
                setTimerStartTime(null);
                onTimerComplete?.();
                if (currentSession) {
                  FocusSessionsService.completeSession(currentSession.sessionId, true);
                  setCurrentSession(null);
                }
              } else {
                setIsPlaying(true);
                setTimeLeft(newTimeLeft);
                setTimerStartTime(state.timerStartTime);
              }
            } else if (state.activeTab === 'break') {
              const newBreakTimeLeft = Math.max(0, state.breakTimeLeft - elapsedSinceLastUpdate);
              setBreakTimeLeft(newBreakTimeLeft);
              
              if (newBreakTimeLeft === 0) {
                // Break timer finished while popup was closed
                setIsPlaying(false);
                setTimerStartTime(null);
                onBreakComplete?.();
                if (currentSession) {
                  FocusSessionsService.completeSession(currentSession.sessionId, true);
                  setCurrentSession(null);
                }
              } else {
                setIsPlaying(true);
                setBreakTimeLeft(newBreakTimeLeft);
                setTimerStartTime(state.timerStartTime);
              }
            }
            
            setActiveTab(state.activeTab);
            
            // Restore selected break if it exists
            if (state.selectedBreak) {
              const foundBreak = breakLibrary.find(b => b.breakId === state.selectedBreak.breakId);
              if (foundBreak) {
                setSelectedBreak(foundBreak);
              }
            }
          } else {
            // Timer was not playing, just restore the state
            setTimeLeft(state.timeLeft);
            setBreakTimeLeft(state.breakTimeLeft);
            setActiveTab(state.activeTab);
            setIsPlaying(false);
            setTimerStartTime(null);
          }
        }
      } catch (error) {
        console.error('Failed to load timer state:', error);
      }
    }
  };

  // Background alarm management
  const setupBackgroundAlarms = (tab: ActiveTab) => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      if (tab === 'focus') {
        chrome.runtime.sendMessage({action: 'startFocusTimer'}, (response) => {
          console.log('Focus timer alarms set:', response);
        });
      } else {
        chrome.runtime.sendMessage({action: 'startBreakTimer'}, (response) => {
          console.log('Break timer alarms set:', response);
        });
      }
    }
  };

  const clearBackgroundAlarms = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({action: 'stopTimer'}, (response) => {
        console.log('Timer alarms cleared:', response);
      });
    }
  };

  // Timer control functions
  const startTimer = async (): Promise<void> => {
    setIsPlaying(true);
    setTimerStartTime(Date.now());
    
    setupBackgroundAlarms(activeTab);
    
    if (activeTab === 'focus' && !currentSession) {
      // Start a new focus session
      const sessionResult = await FocusSessionsService.createSession({
        sessionType: 'focus',
        duration: timeLeft,
        activeTab: 'focus'
      });
      if (sessionResult.success && sessionResult.data) {
        setCurrentSession(sessionResult.data);
      }
    }
  };

  const pauseTimer = (): void => {
    setIsPlaying(false);
    setTimerStartTime(null);
    clearBackgroundAlarms();
  };

  const resetTimer = (): void => {
    setIsPlaying(false);
    setTimerStartTime(null);
    clearBackgroundAlarms();
    
    if (currentSession) {
      FocusSessionsService.completeSession(currentSession.sessionId, false);
      setCurrentSession(null);
    }
    
    if (activeTab === 'focus') {
      setTimeLeft(userPreferences?.focusTime || 25 * 60);
    } else {
      setBreakTimeLeft(userPreferences?.breakTime || 5 * 60);
    }
  };

  const handleBreakSelect = (breakItem: BreakActivity): void => {
    setSelectedBreak(breakItem);
    
    // Reset break timer to selected break duration if available
    if (breakItem.duration) {
      setBreakTimeLeft(breakItem.duration * 60); // Convert minutes to seconds
    } else {
      setBreakTimeLeft(userPreferences?.breakTime || 5 * 60);
    }
  };

  // Timer tick effect
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (isPlaying && !showMediaPlayer) {
      if (activeTab === 'focus' && timeLeft > 0) {
        intervalRef.current = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      } else if (activeTab === 'break' && breakTimeLeft > 0) {
        intervalRef.current = setInterval(() => setBreakTimeLeft(prev => prev - 1), 1000);
      }
    }

    // Timer completion logic
    if (timeLeft === 0 && activeTab === 'focus') {
      setIsPlaying(false);
      setTimerStartTime(null);
      setActiveTab('break');
      clearBackgroundAlarms();
      onTimerComplete?.();
      
      if (currentSession) {
        FocusSessionsService.completeSession(currentSession.sessionId, true);
        setCurrentSession(null);
      }
    } else if (breakTimeLeft === 0 && activeTab === 'break') {
      setIsPlaying(false);
      setTimerStartTime(null);
      clearBackgroundAlarms();
      onBreakComplete?.();
      
      if (currentSession) {
        FocusSessionsService.completeSession(currentSession.sessionId, true);
        setCurrentSession(null);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, timeLeft, breakTimeLeft, activeTab, showMediaPlayer, currentSession, onTimerComplete, onBreakComplete]);

  // Save timer state whenever it changes
  useEffect(() => {
    saveTimerState();
  }, [isPlaying, timeLeft, breakTimeLeft, activeTab, timerStartTime, selectedBreak]);

  // Update timer durations when preferences change
  useEffect(() => {
    if (userPreferences && !isPlaying) {
      if (activeTab === 'focus') {
        setTimeLeft(userPreferences.focusTime);
      } else {
        setBreakTimeLeft(userPreferences.breakTime);
      }
    }
  }, [userPreferences, activeTab, isPlaying]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return {
    // State
    activeTab,
    isPlaying,
    timeLeft,
    breakTimeLeft,
    timerStartTime,
    selectedBreak,
    currentSession,
    
    // Actions
    setActiveTab,
    startTimer,
    pauseTimer,
    resetTimer,
    handleBreakSelect,
    loadTimerState,
    
    // Utilities
    formatTime
  };
}; 