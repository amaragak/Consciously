import { useState, useEffect, useRef, useCallback } from 'react';
import { FocusStatsService, FocusStatsSession } from '../services/FocusStatsService';
import { BreakStatsService, BreakStatsSession } from '../services/BreakStatsService';

export type SessionType = 'focus' | 'break';
export type SessionStatus = 'idle' | 'active' | 'paused' | 'completed' | 'interrupted';

export interface SessionState {
  type: SessionType | null;
  status: SessionStatus;
  duration: number; // in seconds
  startTime: Date | null;
  pausedTime: number; // total paused time in seconds
  sessionId: string | null;
  goal: number; // target duration in minutes
  timerSessionsStarted: number; // for focus sessions
  sessionsResisted: number; // for focus sessions
  breakType?: BreakStatsSession['breakType']; // for break sessions
  breakSource?: 'timer' | 'video' | 'audio'; // for break sessions
}

export interface UseSessionTrackingReturn {
  session: SessionState;
  startFocusSession: (goalMinutes: number, taskId?: string) => Promise<void>;
  startBreakSession: (goalMinutes: number, breakType: BreakStatsSession['breakType'], breakSource?: 'timer' | 'video' | 'audio') => Promise<void>;
  pauseSession: () => void;
  resumeSession: () => void;
  completeSession: () => Promise<void>;
  interruptSession: () => Promise<void>;
  resistSession: () => void; // for focus sessions only
  addTimerSession: () => void; // for focus sessions only
  isTracking: boolean;
  error: string | null;
}

export const useSessionTracking = (): UseSessionTrackingReturn => {
  const STORAGE_KEY = 'conciously_session_state';
  
  // Load initial state from localStorage
  const loadSessionFromStorage = (): SessionState => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert startTime back to Date object if it exists
        if (parsed.startTime) {
          parsed.startTime = new Date(parsed.startTime);
        }
        return parsed;
      }
    } catch (error) {
      console.error('Failed to load session from storage:', error);
    }
    
    return {
      type: null,
      status: 'idle',
      duration: 0,
      startTime: null,
      pausedTime: 0,
      sessionId: null,
      goal: 0,
      timerSessionsStarted: 0,
      sessionsResisted: 0
    };
  };

  const [session, setSession] = useState<SessionState>(loadSessionFromStorage);

  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const pauseStartRef = useRef<Date | null>(null);
  
  const focusStatsService = FocusStatsService.getInstance();
  const breakStatsService = BreakStatsService.getInstance();

  // Save session state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch (error) {
      console.error('Failed to save session to storage:', error);
    }
  }, [session]);

  // Listen for localStorage changes in other tabs and sync session state
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed.startTime) {
            parsed.startTime = new Date(parsed.startTime);
          }
          setSession(parsed);
        } catch (error) {
          console.error('Failed to sync session from storage event:', error);
        }
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Timer effect
  useEffect(() => {
    if (session.status === 'active' && session.startTime) {
      intervalRef.current = setInterval(() => {
        setSession(prev => {
          if (prev.status !== 'active' || !prev.startTime) return prev;
          
          const now = new Date();
          const elapsed = Math.floor((now.getTime() - prev.startTime.getTime()) / 1000);
          const duration = elapsed - prev.pausedTime;
          
          return {
            ...prev,
            duration: Math.max(0, duration)
          };
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [session.status, session.startTime]);

  const startFocusSession = useCallback(async (goalMinutes: number, taskId?: string) => {
    try {
      setError(null);
      const now = new Date();
      const tempSessionId = `temp_${Date.now()}`;
      
      // Set local session immediately for responsive UI
      setSession({
        type: 'focus',
        status: 'active',
        duration: 0,
        startTime: now,
        pausedTime: 0,
        sessionId: tempSessionId,
        goal: goalMinutes,
        timerSessionsStarted: 1,
        sessionsResisted: 0
      });

      // Wait for the session state to be updated
      await new Promise(resolve => setTimeout(resolve, 0));

      // Try to create session in backend
      try {
        const focusSession = await focusStatsService.createSession({
          startTime: now.toISOString(),
          duration: 1, // Backend validation requires duration > 0
          status: 'active',
          timerSessionsStarted: 1,
          sessionsResisted: 0,
          focusGoal: goalMinutes,
          taskId
        });

        // Update session with real backend ID
        setSession(prev => ({
          ...prev,
          sessionId: focusSession.sessionId
        }));
      } catch (backendError) {
        console.error('Backend session creation failed, continuing with local session:', backendError);
        // Continue with local session - backend sync will be attempted later
        setError('Backend sync failed - session running locally');
      }
    } catch (err) {
      console.error('Error starting focus session:', err);
      setError('Failed to start focus session');
    }
  }, [focusStatsService]);

  const startBreakSession = useCallback(async (goalMinutes: number, breakType: BreakStatsSession['breakType'], breakSource: 'timer' | 'video' | 'audio' = 'timer') => {
    try {
      setError(null);
      const now = new Date();
      const tempSessionId = `temp_break_${Date.now()}`;
      
      // Set local session immediately for responsive UI
      setSession({
        type: 'break',
        status: 'active',
        duration: 0,
        startTime: now,
        pausedTime: 0,
        sessionId: tempSessionId,
        goal: goalMinutes,
        timerSessionsStarted: 0,
        sessionsResisted: 0,
        breakType,
        breakSource
      });

      // Wait for the session state to be updated
      await new Promise(resolve => setTimeout(resolve, 0));

      // Try to create session in backend
      try {
        const breakSession = await breakStatsService.createSession({
          startTime: now.toISOString(),
          duration: 1, // Backend validation requires duration > 0
          breakType,
          status: 'active',
          breakGoal: goalMinutes,
          breakSource
        });

        // Update session with real backend ID
        setSession(prev => ({
          ...prev,
          sessionId: breakSession.sessionId
        }));
      } catch (backendError) {
        console.error('Backend session creation failed, continuing with local session:', backendError);
        // Continue with local session - backend sync will be attempted later
        setError('Backend sync failed - session running locally');
      }
    } catch (err) {
      console.error('Error starting break session:', err);
      setError('Failed to start break session');
    }
  }, [breakStatsService]);

  const pauseSession = useCallback(() => {
    if (session.status === 'active') {
      pauseStartRef.current = new Date();
      setSession(prev => ({ ...prev, status: 'paused' }));
    }
  }, [session.status]);

  const resumeSession = useCallback(() => {
    if (session.status === 'paused' && pauseStartRef.current) {
      const now = new Date();
      const pauseDuration = Math.floor((now.getTime() - pauseStartRef.current.getTime()) / 1000);
      
      setSession(prev => ({
        ...prev,
        status: 'active',
        pausedTime: prev.pausedTime + pauseDuration
      }));
      
      pauseStartRef.current = null;
    }
  }, [session.status]);

  const completeSession = useCallback(async () => {
    if (!session.sessionId || session.status === 'idle') return;

    try {
      setError(null);
      const now = new Date();
      
      if (session.type === 'focus') {
        await focusStatsService.updateSession(session.sessionId, {
          endTime: now.toISOString(),
          duration: session.duration,
          status: 'completed',
          timerSessionsStarted: session.timerSessionsStarted,
          sessionsResisted: session.sessionsResisted
        });
      } else if (session.type === 'break') {
        await breakStatsService.updateSession(session.sessionId, {
          endTime: now.toISOString(),
          duration: session.duration,
          status: 'completed'
        });
      }

      setSession({
        type: null,
        status: 'idle',
        duration: 0,
        startTime: null,
        pausedTime: 0,
        sessionId: null,
        goal: 0,
        timerSessionsStarted: 0,
        sessionsResisted: 0
      });
    } catch (err) {
      console.error('Error completing session:', err);
      setError('Failed to complete session');
    }
  }, [session, focusStatsService, breakStatsService]);

  const interruptSession = useCallback(async () => {
    if (!session.sessionId || session.status === 'idle') return;

    try {
      setError(null);
      const now = new Date();
      
      if (session.type === 'focus') {
        await focusStatsService.updateSession(session.sessionId, {
          endTime: now.toISOString(),
          duration: session.duration,
          status: 'interrupted',
          timerSessionsStarted: session.timerSessionsStarted,
          sessionsResisted: session.sessionsResisted
        });
      } else if (session.type === 'break') {
        await breakStatsService.updateSession(session.sessionId, {
          endTime: now.toISOString(),
          duration: session.duration,
          status: 'interrupted'
        });
      }

      setSession({
        type: null,
        status: 'idle',
        duration: 0,
        startTime: null,
        pausedTime: 0,
        sessionId: null,
        goal: 0,
        timerSessionsStarted: 0,
        sessionsResisted: 0
      });
    } catch (err) {
      console.error('Error interrupting session:', err);
      setError('Failed to interrupt session');
    }
  }, [session, focusStatsService, breakStatsService]);

  const resistSession = useCallback(() => {
    if (session.type === 'focus') {
      setSession(prev => ({
        ...prev,
        sessionsResisted: prev.sessionsResisted + 1
      }));
    }
  }, [session.type]);

  const addTimerSession = useCallback(() => {
    if (session.type === 'focus') {
      setSession(prev => ({
        ...prev,
        timerSessionsStarted: prev.timerSessionsStarted + 1
      }));
    }
  }, [session.type]);

  const isTracking = session.status === 'active' || session.status === 'paused';

  return {
    session,
    startFocusSession,
    startBreakSession,
    pauseSession,
    resumeSession,
    completeSession,
    interruptSession,
    resistSession,
    addTimerSession,
    isTracking,
    error
  };
}; 