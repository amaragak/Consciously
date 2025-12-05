import React, { useEffect, useRef } from 'react';
import { Play, Pause, Square, Clock, XCircle, RotateCcw } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import {
  setStatus,
  setElapsedTime,
  setLastUpdatedAt,
  resetTimerState,
  setIntention,
} from '../../store/slices/timerSlice';
import { setSelectedBreak, setPlayerType, setPlaybackPosition } from '../../store/slices/breakSlice';
import { setCurrentPage, setShowBreakLibrary } from '../../store/slices/pageSlice';
import { TimerNumber, IntentionText } from './shared-timer-components';
import { FocusStatsService } from '../../services/FocusStatsService';

const mockSelectedBreak = {
  title: "Deep Breathing",
  duration: 5
};

export default function LinearTimer() {
  const dispatch = useAppDispatch();
  const timer = useAppSelector((state) => state.timer.timer);
  const { status, totalDuration, elapsedTime, lastUpdatedAt, intention } = timer;
  const currentPage = useAppSelector((state) => state.page.currentPage);
  const showBreakLibrary = useAppSelector((state) => state.page.showBreakLibrary);
  
  // Track current focus session for stats
  const currentSessionIdRef = useRef<string | null>(null);
  const sessionStartTimeRef = useRef<number | null>(null);
  const lastPauseTimeRef = useRef<number | null>(null);
  const focusStatsService = FocusStatsService.getInstance();

  const running = status === 'running';
  const timeLeft = Math.max(totalDuration - elapsedTime, 0);
  const progress = totalDuration > 0 ? ((totalDuration - timeLeft) / totalDuration) * 100 : 0;

  useEffect(() => {
    if (!running) return;
    let animationFrame: number;
    let lastUpdateTime = Date.now();
    
    const tick = () => {
      const now = Date.now();
      const delta = Math.floor((now - (lastUpdatedAt || now)) / 1000);
      if (delta > 0) {
        const newElapsed = Math.min(elapsedTime + delta, totalDuration);
        dispatch(setElapsedTime(newElapsed));
        dispatch(setLastUpdatedAt(now));
        
        // Update session duration every 5 seconds while running (only on focus page)
        if (currentPage === 'focus' && currentSessionIdRef.current && now - lastUpdateTime > 5000) {
          focusStatsService.updateSession(currentSessionIdRef.current, {
            duration: newElapsed,
            status: 'active',
          }).catch(error => {
            console.error('Error updating session duration:', error);
          });
          lastUpdateTime = now;
        }
      }
      if (elapsedTime + delta < totalDuration) {
        animationFrame = window.requestAnimationFrame(tick);
      } else {
        dispatch(setStatus('stopped'));
      }
    };
    animationFrame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, lastUpdatedAt, elapsedTime, totalDuration, currentPage, dispatch]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlay = async () => {
    const now = Date.now();
    dispatch(setStatus('running'));
    dispatch(setLastUpdatedAt(now));
    
    // Track focus session start/resume (only on focus page)
    if (currentPage === 'focus') {
      try {
        if (!currentSessionIdRef.current) {
          // Create new session
          const date = new Date().toISOString().split('T')[0];
          const session = await focusStatsService.createSession({
            date,
            startTime: new Date(now).toISOString(),
            duration: elapsedTime, // Current elapsed time
            status: 'active',
            timerSessionsStarted: 1,
            sessionsResisted: 0,
          });
          currentSessionIdRef.current = session.sessionId;
          sessionStartTimeRef.current = now;
        } else {
          // Update existing session (resume)
          await focusStatsService.updateSession(currentSessionIdRef.current, {
            status: 'active',
            duration: elapsedTime,
          });
          sessionStartTimeRef.current = now;
        }
        lastPauseTimeRef.current = null;
      } catch (error) {
        console.error('Error tracking focus session start:', error);
        // Don't block UI if tracking fails
      }
    }
  };

  const handlePause = async () => {
    dispatch(setStatus('paused'));
    lastPauseTimeRef.current = Date.now();
    
    // Update focus session with current elapsed time (only on focus page)
    if (currentPage === 'focus' && currentSessionIdRef.current) {
      try {
        await focusStatsService.updateSession(currentSessionIdRef.current, {
          status: 'active',
          duration: elapsedTime,
        });
      } catch (error) {
        console.error('Error tracking focus session pause:', error);
      }
    }
  };

  const handleStop = async () => {
    dispatch(setStatus('stopped'));
    
    // Track interrupted session if it exists (only on focus page)
    if (currentPage === 'focus' && currentSessionIdRef.current) {
      try {
        await focusStatsService.updateSession(currentSessionIdRef.current, {
          status: 'interrupted',
          duration: elapsedTime,
          endTime: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Error tracking interrupted session:', error);
      }
      currentSessionIdRef.current = null;
      sessionStartTimeRef.current = null;
      lastPauseTimeRef.current = null;
    }
    
    dispatch(setElapsedTime(0));
    dispatch(setLastUpdatedAt(undefined));
  };

  const handleReset = async () => {
    // Track interrupted session if it exists (only on focus page)
    if (currentPage === 'focus' && currentSessionIdRef.current) {
      try {
        await focusStatsService.updateSession(currentSessionIdRef.current, {
          status: 'interrupted',
          duration: elapsedTime,
          endTime: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Error tracking reset session:', error);
      }
      currentSessionIdRef.current = null;
      sessionStartTimeRef.current = null;
      lastPauseTimeRef.current = null;
    }
    
    dispatch(resetTimerState({ totalDuration }));
  };

  const handleTimerComplete = () => {
    if (currentPage === 'focus') {
      dispatch(setSelectedBreak(mockSelectedBreak));
      dispatch(setPlayerType('audio'));
      dispatch(setPlaybackPosition(0));
      dispatch(setCurrentPage('break'));
      dispatch(setShowBreakLibrary(false));
    }
  };

  // Clean up session tracking when switching away from focus page
  useEffect(() => {
    if (currentPage !== 'focus' && currentSessionIdRef.current) {
      // If switching away from focus page, mark session as interrupted
      focusStatsService.updateSession(currentSessionIdRef.current, {
        status: 'interrupted',
        duration: elapsedTime,
        endTime: new Date().toISOString(),
      }).catch(error => {
        console.error('Error tracking interrupted session on page switch:', error);
      });
      currentSessionIdRef.current = null;
      sessionStartTimeRef.current = null;
      lastPauseTimeRef.current = null;
    }
  }, [currentPage, elapsedTime]);

  useEffect(() => {
    // Track completed session when timer reaches 0 (full duration completed)
    // Only track if we're on focus page and elapsed time equals total duration
    if (currentPage === 'focus' && timeLeft === 0 && status === 'stopped' && elapsedTime >= totalDuration) {
      const trackCompletion = async () => {
        if (currentSessionIdRef.current) {
          try {
            await focusStatsService.updateSession(currentSessionIdRef.current, {
              status: 'completed',
              duration: elapsedTime,
              endTime: new Date().toISOString(),
            });
          } catch (error) {
            console.error('Error tracking completed session:', error);
          }
          currentSessionIdRef.current = null;
          sessionStartTimeRef.current = null;
          lastPauseTimeRef.current = null;
        }
      };
      trackCompletion();
      handleTimerComplete();
    }
  }, [timeLeft, status, elapsedTime, totalDuration, currentPage]);

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-2xl mx-auto px-6 py-8">
      {/* Time display */}
      <div className="mb-4 text-center">
        <div className="mb-1">
          <TimerNumber timeLeft={timeLeft} formatTime={formatTime} />
        </div>
      </div>

      {/* Linear progress bar */}
      <div className="w-full">
        <div className="relative w-full h-3 bg-white/20 rounded-full overflow-hidden drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-white to-white/80 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        {/* Progress bar labels */}
        <div className="flex justify-between mt-2 text-sm text-white/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          <span>00:00</span>
          <span>{formatTime(totalDuration)}</span>
        </div>
      </div>

      {/* Control buttons */}
      <div className="flex items-center gap-4 -mt-2">
        {status === 'running' ? (
          <button
            onClick={handlePause}
            className="flex items-center justify-center w-14 h-14 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"
            aria-label="Pause"
          >
            <Pause size={24} fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={handlePlay}
            className="flex items-center justify-center w-14 h-14 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"
            aria-label="Play"
          >
            <Play size={24} fill="currentColor" />
          </button>
        )}

        <button
          onClick={handleStop}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"
          aria-label="Stop"
        >
          <Square size={20} fill="currentColor" />
        </button>

        <button
          onClick={handleReset}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"
          aria-label="Reset"
        >
          <RotateCcw size={20} />
        </button>
      </div>

      {/* Intention text - absolutely positioned so it doesn't affect layout */}
      {currentPage === 'focus' && (
        <div className="absolute top-[240px] left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 text-center">
          <IntentionText 
            intention={intention || null} 
            currentPage={currentPage}
            onIntentionChange={(value) => dispatch(setIntention(value || null))}
          />
        </div>
      )}

      {/* Show/Hide Break Library button - absolutely positioned so it doesn't affect layout */}
      {currentPage === 'break' && (
        <div className="absolute top-[240px] left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 text-center">
          <button 
            onClick={() => dispatch(setShowBreakLibrary(!showBreakLibrary))}
            className="bg-white/10 backdrop-blur-md rounded-full px-8 py-3 border border-white/20 hover:bg-white/20 transition-all text-lg font-medium transform hover:scale-105 text-white"
            style={{ width: '240px' }}
          >
            {showBreakLibrary ? 'Hide Break Library' : 'Show Break Library'}
          </button>
        </div>
      )}
    </div>
  );
}

