import React, { useEffect } from 'react';
import { Play, Pause } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import {
  setStatus,
  setElapsedTime,
  setLastUpdatedAt,
  resetTimerState,
  setIntention,
} from '../../store/slices/timerSlice';

const getNow = () => Date.now();

const AnalogTimer: React.FC = () => {
  const dispatch = useAppDispatch();
  const timer = useAppSelector((state) => state.timer.timer);
  const { status, totalDuration, elapsedTime, lastUpdatedAt, intention } = timer;

  // Calculate remaining time
  const running = status === 'running';
  const timeLeft = Math.max(totalDuration - elapsedTime, 0);

  // Timer ticking effect
  useEffect(() => {
    if (!running) return;
    let animationFrame: number;
    const tick = () => {
      const now = getNow();
      const delta = Math.floor((now - (lastUpdatedAt || now)) / 1000);
      if (delta > 0) {
        const newElapsed = Math.min(elapsedTime + delta, totalDuration);
        dispatch(setElapsedTime(newElapsed));
        dispatch(setLastUpdatedAt(now));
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
  }, [running, lastUpdatedAt, elapsedTime, totalDuration, dispatch]);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Progress for circle
  const progress = totalDuration > 0 ? (totalDuration - timeLeft) / totalDuration : 0;
  const circumference = 2 * Math.PI * 200;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - progress * circumference;

  // Handlers
  const handleToggle = () => {
    if (status === 'running') {
      dispatch(setStatus('paused'));
    } else {
      dispatch(setStatus('running'));
      dispatch(setLastUpdatedAt(getNow()));
    }
  };

  const handleIntentionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setIntention(e.target.value));
  };

  return (
    <>
      {/* Timer Circle - fixed and centered in viewport */}
      <div className="fixed left-1/2 top-1/2 z-50" style={{ transform: 'translate(-50%, -50%)' }}>
        <div className="relative w-[420px] h-[420px] flex items-center justify-center">
          {/* Background circle */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 420 420">
            <circle
              cx="210"
              cy="210"
              r="200"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="8"
              fill="none"
            />
            {/* Progress circle */}
            <circle
              cx="210"
              cy="210"
              r="200"
              stroke="rgba(255, 255, 255, 0.8)"
              strokeWidth="8"
              fill="none"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out"
              strokeLinecap="round"
            />
            {/* Clock ticks (no numbers) */}
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30) * (Math.PI / 180);
              const x1 = 210 + 190 * Math.cos(angle);
              const y1 = 210 + 190 * Math.sin(angle);
              const x2 = 210 + 180 * Math.cos(angle);
              const y2 = 210 + 180 * Math.sin(angle);
              return (
                <g key={i}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="rgba(255, 255, 255, 0.6)"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
            {/* Clock arm - show when running or paused */}
            {(status === 'running' || status === 'paused') && (
              <line
                x1="210"
                y1="210"
                x2={210 + 156 * Math.cos((progress * 360) * (Math.PI / 180))}
                y2={210 + 156 * Math.sin((progress * 360) * (Math.PI / 180))}
                stroke="rgba(255, 255, 255, 0.8)"
                strokeWidth="5"
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            )}
          </svg>
          {/* Timer display above play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="mb-40 px-4 py-2 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg border border-white border-opacity-20">
              <div className="text-white text-3xl font-mono font-bold">
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>
          {/* Play/Pause Button in exact center */}
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <button
              onClick={handleToggle}
              className="w-12 h-12 bg-white bg-opacity-20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-opacity-30 transition-all duration-300 border-2 border-white border-opacity-40"
            >
              {status === 'running' ? (
                <Pause className="w-6 h-6 text-white" />
              ) : (
                <Play className="w-6 h-6 text-white ml-0.5" />
              )}
            </button>
            {/* Stop button: only show when not stopped, right of center */}
            {status !== 'stopped' && (
              <button
                onClick={() => {
                  dispatch(setStatus('stopped'));
                  dispatch(setElapsedTime(0));
                }}
                className="absolute left-1/2 top-1/2 translate-x-4 -translate-y-1/2 w-8 h-8 bg-white bg-opacity-20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-opacity-30 transition-all duration-300 border border-white border-opacity-40 shadow"
                style={{ marginLeft: '17px' }} // visually right of center
                title="Stop"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-square w-4 h-4 text-white"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
              </button>
            )}
          </div>
          {/* Mode display below play button */}
          {/* <div className="absolute inset-0 flex items-center justify-center">
            <div className="mt-36 px-4 py-2 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg border border-white border-opacity-20">
              <div className="text-white text-3xl font-semibold capitalize">
                Focus
              </div>
            </div>
          </div> */}
          {/* Focus text input below mode */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="mt-60">
              <input
                type="text"
                value={intention || ''}
                onChange={handleIntentionChange}
                placeholder="I will focus on..."
                className="bg-transparent text-white text-center text-lg placeholder-white placeholder-opacity-70 border-none outline-none w-64"
                style={{ caretColor: 'white' }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AnalogTimer;