import React, { useEffect, useRef } from 'react';
import { Play, Pause, Square, Clock, XCircle, RotateCcw } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import {
  setStatus,
  setElapsedTime,
  setLastUpdatedAt,
  resetTimerState,
} from '../../store/slices/timerSlice';
import { setSelectedBreak, setPlayerType, setPlaybackPosition } from '../../store/slices/breakSlice';
import { setCurrentPage, setShowBreakLibrary } from '../../store/slices/pageSlice';
import { FocusStatsService } from '../../services/FocusStatsService';

const mockSelectedBreak = {
  title: "Deep Breathing",
  duration: 5
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = (angleDeg - 90) * Math.PI / 180.0;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad)
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    "M", start.x, start.y,
    "A", r, r, 0, largeArcFlag, 0, end.x, end.y
  ].join(" ");
}

const TIMER_SIZE = 500;
const STROKE_WIDTH = 20;

const CIRCLE_CENTER = TIMER_SIZE / 2;

// Padding is strokeWidth for outer and inner shadow boundary spacing
const OUTER_SHADOW_PADDING = STROKE_WIDTH / 2;
const INNER_SHADOW_PADDING = STROKE_WIDTH * 1.5;

// Sizes based on those paddings
const OUTER_SHADOW_SIZE = TIMER_SIZE - 2 * OUTER_SHADOW_PADDING;
const INNER_SHADOW_SIZE = TIMER_SIZE - 2 * INNER_SHADOW_PADDING;

const OUTER_SHADOW_OFFSET = OUTER_SHADOW_PADDING;
const INNER_SHADOW_OFFSET = INNER_SHADOW_PADDING;

// Calculate exact radius so the stroke sits perfectly between both shadows
const OUTER_EDGE_RADIUS = OUTER_SHADOW_SIZE / 2;
const INNER_EDGE_RADIUS = INNER_SHADOW_SIZE / 2;
const CIRCLE_RADIUS = (OUTER_EDGE_RADIUS + INNER_EDGE_RADIUS) / 2;

export default function ClaudeTimer() {
  const dispatch = useAppDispatch();
  const timer = useAppSelector((state) => state.timer.timer);
  const { status, totalDuration, elapsedTime, lastUpdatedAt } = timer;
  const currentPage = useAppSelector((state) => state.page.currentPage);
  
  // Track current focus session for stats
  const currentSessionIdRef = useRef<string | null>(null);
  const sessionStartTimeRef = useRef<number | null>(null);
  const lastPauseTimeRef = useRef<number | null>(null);
  const focusStatsService = FocusStatsService.getInstance();

  useEffect(() => {
    return () => {
      // No animationRef to cancel here as it's removed
    };
  }, []);

  // Progress should cover 330 degrees (long way) from -255deg to -285deg
  const ARC_SWEEP_DEGREES = 324;
  const running = status === 'running';
  const timeLeft = Math.max(totalDuration - elapsedTime, 0);
  // Progress now only covers 324 degrees of the circle
  const progress = totalDuration > 0 ? ((totalDuration - timeLeft) / totalDuration) * (ARC_SWEEP_DEGREES / 360) * 100 : 0;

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

  const backgroundOptions = [
    'bg-gradient-to-br from-blue-400 to-purple-600',
    'bg-gradient-to-tr from-green-400 to-blue-500',
    'bg-gradient-to-bl from-pink-400 to-red-600',
    'bg-gradient-to-r from-yellow-400 to-orange-500',
    'bg-gradient-to-br from-gray-900 to-gray-600',
    'bg-gradient-to-tr from-indigo-900 to-blue-900',
    'bg-gradient-to-bl from-purple-900 to-pink-900',
    'bg-gradient-to-r from-gray-200 to-gray-400',
    'bg-gradient-to-br from-slate-100 to-slate-300',
    'bg-gradient-to-tr from-emerald-200 to-cyan-200',
    'bg-gradient-to-bl from-rose-200 to-pink-200'
  ];

  // Use Redux for background if you want to persist, otherwise keep as local state
  const [backgroundStyle, setBackgroundStyle] = React.useState('bg-gradient-to-br from-blue-400 to-purple-600');
  const setRandomBackground = () => {
    const randomIndex = Math.floor(Math.random() * backgroundOptions.length);
    setBackgroundStyle(backgroundOptions[randomIndex]);
  };

  const t = {
    cardBg: 'bg-black/40 backdrop-blur-2xl',
    border: 'border-white/30',
    text: 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]',
    textSecondary: 'text-gray-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]',
    textMuted: 'text-gray-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]',
    shadow: 'shadow-md shadow-black/20',
    glassBg: 'bg-black/30 backdrop-blur-lg',
    glassHover: 'hover:bg-black/40',
    progressTrack: 'stroke-gray-400/40',
    buttonBg: 'bg-black/30 backdrop-blur-xl border-white/30',
    buttonHover: 'hover:bg-black/50 hover:border-white/40',
    buttonText: 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]'
  };

  const circumference = 2 * Math.PI * 130;
  const offset = circumference * (1 - progress / 100);

  // Handlers
  const handleToggle = async () => {
    const now = Date.now();
    
    if (status === 'running') {
      dispatch(setStatus('paused'));
      lastPauseTimeRef.current = now;
      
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
    } else {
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
              duration: elapsedTime,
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
        }
      }
    }
  };

  const handlePageChange = (page: 'focus' | 'break') => {
    dispatch(setCurrentPage(page));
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

  // Track completed session when timer reaches 0 (full duration completed)
  useEffect(() => {
    const timeLeft = Math.max(totalDuration - elapsedTime, 0);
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
    }
  }, [status, elapsedTime, totalDuration, currentPage]);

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
    dispatch(setPlaybackPosition(0));
    dispatch(resetTimerState({
      totalDuration: 25 * 60,
      elapsedTime: 0,
      lastUpdatedAt: Date.now(),
    }));
    dispatch(setSelectedBreak(null));
    dispatch(setPlayerType(null));
    dispatch(setShowBreakLibrary(false));
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center">
      <div className="fixed left-1/2 top-1/2 z-50" style={{ transform: 'translate(-50%, -50%)' }}>
        <div className="relative" style={{ width: TIMER_SIZE, height: TIMER_SIZE }}>
          {/* Timer circle container with shadow */}
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Outer shadow circle */}
            <div 
              className="rounded-full absolute"
              style={{ 
                width: OUTER_SHADOW_SIZE,
                height: OUTER_SHADOW_SIZE,
                boxShadow: '0 16px 48px 0px rgba(0,0,0,0.18)', // Lighter, smaller shadow
                top: OUTER_SHADOW_OFFSET,
                left: OUTER_SHADOW_OFFSET,
                zIndex: 5
              }}
            />
            {/* Inner shadow circle - creates ring shadow effect */}
            <div 
              className="rounded-full absolute"
              style={{ 
                width: INNER_SHADOW_SIZE,
                height: INNER_SHADOW_SIZE,
                boxShadow: 'inset 0 0 32px 0px rgba(0,0,0,0.12)', // Lighter, smaller inner shadow
                top: INNER_SHADOW_OFFSET,
                left: INNER_SHADOW_OFFSET,
                zIndex: 6
              }}
            />
            {/* Progress track */}
            <div
              className="absolute z-0 rounded-full"
              style={{
                width: OUTER_SHADOW_SIZE,
                height: OUTER_SHADOW_SIZE,
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                WebkitMaskImage: `radial-gradient(circle, transparent ${INNER_EDGE_RADIUS}px, black ${INNER_EDGE_RADIUS}px, black ${OUTER_EDGE_RADIUS}px)`,
                maskImage: `radial-gradient(circle, transparent ${INNER_EDGE_RADIUS}px, black ${INNER_EDGE_RADIUS}px, black ${OUTER_EDGE_RADIUS}px)`,
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
              }}
            />
            <svg width={TIMER_SIZE} height={TIMER_SIZE} className="relative z-10 -rotate-[258deg]">
              {/* No ripple effect - only progress arc and timer visuals remain */}
              <defs>
                <filter id="white-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow 
                    dx="0" 
                    dy="0" 
                    stdDeviation="4"        // Increased blur for deeper glow
                    flood-color="white" 
                    flood-opacity="0.7"     // Increased brightness
                  />
                </filter>

<linearGradient id="ripple-mask" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stopColor="white" stopOpacity="0" />
    <stop offset="50%" stopColor="white" stopOpacity="1" />
    <stop offset="100%" stopColor="white" stopOpacity="0" />
  </linearGradient>

  <mask id="ripple-mask-id">
    <rect x="0" y="0" width="100%" height="100%" fill="url(#ripple-mask)" />
  </mask>

  <filter id="ripple-blur" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="2" />
  </filter>
              </defs>

              {/* Base circle (no glow) */}
              {/* <circle
                cx={CIRCLE_CENTER}
                cy={CIRCLE_CENTER}
                r={CIRCLE_RADIUS}
                fill="none"
                stroke="#ffffff"
                strokeWidth={STROKE_WIDTH}
                opacity="0.3"
              /> */}

{/* <g
  style={{
    transformOrigin: '50% 50%',
    animation: 'rotate-ripple 6s linear infinite',
  }}
>
  <path
    d={describeArc(CIRCLE_CENTER, CIRCLE_CENTER, CIRCLE_RADIUS, -10, 10)} // a 20° arc
    stroke="white"
    strokeWidth={STROKE_WIDTH}
    fill="none"
    mask="url(#ripple-mask-id)"
    filter="url(#ripple-blur)"
    strokeLinecap="round"
  />
</g> */}

              {/* Progress circle with white glow */}
              <circle
                cx={CIRCLE_CENTER}
                cy={CIRCLE_CENTER}
                r={CIRCLE_RADIUS}
                fill="none"
                stroke="#ffffff"
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * CIRCLE_RADIUS}
                strokeDashoffset={2 * Math.PI * CIRCLE_RADIUS * (1 - progress / 100)}
                filter="url(#white-glow)"
                style={{
                  transition: 'stroke-dashoffset 1s ease-in-out'
                }}
              />
            </svg>
            {/* Timer text content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ zIndex: 20 }}>
              {/* Timer number - restore original font/shadow, only change size if needed */}
              <div className={`relative font-bold tabular-nums mb-2 ${t.text} mt-[-11px] w-full flex justify-center items-center text-[6.5rem]`} style={{height: '1em'}}>
                {(() => {
                  const formatted = formatTime(timeLeft);
                  const [mins, secs] = formatted.split(':');
                  return (
                    <>
                      {/* Colon always centered */}
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[4rem] mx-0 justify-center flex-shrink-0 mt-[-4px]">:</div>
                      {/* Minutes aligned right of center */}
                      <div className="absolute right-1/2 top-1/2 -translate-y-1/2 flex justify-end" style={{paddingRight: '0.2em', minWidth: '1.5em'}}>
                        {mins}
                      </div>
                      {/* Seconds aligned left of center */}
                      <div className="absolute left-1/2 top-1/2 -translate-y-1/2 flex justify-start" style={{paddingLeft: '0.2em', minWidth: '1.5em'}}>
                        {secs}
                      </div>
                    </>
                  );
                })()}
              </div>
              {/* I will focus on... below the timer number */}
              {currentPage === 'focus' && (
                <div className={`absolute left-1/2 -translate-x-1/2 top-[293px] text-2xl ${t.textSecondary}`}>
                  I will focus on...
                </div>
              )}
              {currentPage === 'break' && mockSelectedBreak && (
                <div className={`absolute left-1/2 -translate-x-1/2 top-[293px] text-white text-2xl font-medium`}>
                  {mockSelectedBreak.title}
                </div>
              )}
              {currentPage === 'break' && !mockSelectedBreak && (
                <button className={`absolute left-1/2 -translate-x-1/2 top-[285px] px-4 py-2 rounded-full ${t.glassBg} ${t.glassHover} ${t.text} text-sm font-medium transition-all duration-200 border ${t.border}`}>
                  Choose Break
                </button>
              )}
            </div>
           {/* Play/Pause Button in the same place as default timer */}
           <div
             className="absolute left-1/2 -translate-x-1/2 bottom-[-27px] w-24 h-24 z-30"
             style={{ marginTop: '-20px' }}
           >
             {timeLeft === 0 ? (
               <button
                 id="timer-reset-button"
                 onClick={() => dispatch(resetTimerState({
                   totalDuration: 25 * 60,
                   elapsedTime: 0,
                   lastUpdatedAt: Date.now(),
                 }))}
                 className={`
                   w-full h-full rounded-full 
                   border-[4px] border-[conic-gradient(from_0deg,_#ffb347,_#8e54e9)]
                   backdrop-blur-md flex items-center justify-center
                   hover:scale-105 shadow
                 `}
                 style={{
                   backgroundColor: 'rgba(255, 255, 255, 0.1)',
                   transition: 'transform 300ms ease-in-out'
                 }}
               >
                 <div className="flex items-center justify-center">
                   <RotateCcw className="w-10 h-10 text-white" />
                 </div>
               </button>
             ) : (
               <button
                 id="timer-play-button"
                 onClick={handleToggle}
                 className={`
                   w-full h-full rounded-full 
                   border-[4px] border-[conic-gradient(from_0deg,_#ffb347,_#8e54e9)]
                   backdrop-blur-md flex items-center justify-center
                   hover:scale-105 shadow
                 `}
                 style={{
                   backgroundColor: 'rgba(255, 255, 255, 0.1)',
                   transition: 'transform 300ms ease-in-out'
                 }}
               >
                 <div className="flex items-center justify-center">
                   {running ? (
                     <Pause className="w-10 h-10 text-white" fill="currentColor" />
                   ) : (
                     <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
                   )}
                 </div>
               </button>
             )}
           </div>
          </div>
        </div>
      </div>
      {/* Focus Mode Controls - Positioned below center, OUTSIDE the timer circle container */}
      {currentPage === 'focus' && running && (
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-4">
          <div className="flex items-center gap-6">
            <button
              onClick={handleStop}
              className="bg-gray-500/20 hover:bg-gray-500/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow"
              title="Stop"
            >
              <Square className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
      {/* Break Mode Running Controls - Positioned below center, OUTSIDE the timer circle container */}
      {running && currentPage === 'break' && (
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-4">
          <button className="flex items-center gap-2 p-2 bg-white/20 rounded-full">
            <Clock size={16} /> +2 min
          </button>
          <button onClick={handleStop} className="flex items-center gap-2 p-2 bg-white/20 rounded-full shadow">
            <XCircle size={16} /> Stop
          </button>
        </div>
      )}
      {/* Show Break Library button in break mode, above the timer */}
      {currentPage === 'break' && (
        <div className="absolute top-32 left-1/2 transform -translate-x-1/2 flex items-center justify-center z-50">
          <button
            onClick={() => dispatch(setShowBreakLibrary(true))}
            className="flex items-center gap-2 min-w-[180px] px-8 py-2 bg-white/20 rounded-full text-white font-semibold shadow hover:bg-white/30 transition-all border border-white/20"
          >
            Show Break Library
          </button>
        </div>
      )}
      <style>{`
        @keyframes rotate-ripple {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}