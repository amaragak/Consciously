import React, { useRef, useEffect } from 'react'
import { Play, Pause, Square, Volume2, Video, Clock, XCircle } from 'lucide-react'
import { useLightDarkMode } from '../../context/light-dark-context'
import { Button } from '../ui/button'
import FocusButton from '../ui/focus-button'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setShowBreakLibrary } from '@/store/slices/pageSlice'

type FocusMode = "FOCUS" | "BREAK"

interface TimerProps {
  time: number
  progress: number
  isRunning: boolean
  // selectedBreak: any
  selectedMediaType: string | null
  showCompleteTaskButton: boolean
  currentTask: any
  onPlayPauseClick: () => void
  onStop: () => void
  onCompleteTask: () => void
  onSnooze: () => void
  onPlayerStop: () => void
}

export default function Timer({
  time,
  progress,
  isRunning,
  // selectedBreak,
  selectedMediaType,
  showCompleteTaskButton,
  currentTask,
  onPlayPauseClick,
  onStop,
  onCompleteTask,
  onSnooze,
  onPlayerStop,
}: TimerProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const dispatch = useAppDispatch();
  const currentPage = useAppSelector(state => state.page.currentPage);
  const selectedBreak = useAppSelector(state => state.break.selectedBreak);

  return (
    <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-2xl px-8 py-6 min-h-screen">
      {/* Timer Circle - Absolutely positioned in center */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center relative z-20">
          <div className="relative inline-block">
            {/* Static Conic Gradient Progress Ring */}
            <svg width="420" height="420" className="absolute top-0 left-0 pointer-events-none select-none z-10">
              <defs>
                <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffb347" />
                  <stop offset="100%" stopColor="#8e54e9" />
                </linearGradient>
              </defs>
              <circle
                cx="210"
                cy="210"
                r="200"
                fill="none"
                stroke="#ffffff22"
                strokeWidth="18"
              />
              <path
                d="M210,10
                  a200,200 0 1,1 0,400
                  a200,200 0 1,1 0,-400"
                fill="none"
                stroke="#d3d3d3"
                strokeWidth="18"
                strokeLinecap="round"
                transform="rotate(190 210 210)"
                style={{
                  strokeDasharray: `${1256}`,
                  strokeDashoffset: `${1256 - (progress / 100) * 1256}`,
                  transition: progress === 0 ? 'none' : 'stroke-dashoffset 1s linear'
                }}
              />
            </svg>
            <div className="w-[420px] h-[420px] relative">
              {/* Mode text - fixed position above timer */}
              <div className="absolute left-1/2 -translate-x-1/2 top-[111px] text-3xl font-bold tracking-widest text-white drop-shadow-lg">{currentPage.toUpperCase()}</div>
              
              {/* Timer number - fixed center position */}
              <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 text-white text-8xl font-extrabold tracking-tight leading-none drop-shadow-2xl pb-[11px]">{formatTime(time)}</div>
              
              {/* I will focus on text - fixed position below timer */}
              {currentPage === "focus" && (
                <div className="absolute left-1/2 -translate-x-1/2 top-[293px] text-white text-2xl">
                  I will focus on...
                </div>
              )}
              
              {/* Selected break name - fixed position below timer */}
              {currentPage === "break" && selectedBreak && (
                <div className="absolute left-1/2 -translate-x-1/2 top-[293px] text-white text-2xl cursor-pointer hover:text-white/80 transition-colors whitespace-nowrap" onClick={onPlayPauseClick}>
                  {selectedBreak.title}
                </div>
              )}
              
              {/* Choose Break button - fixed position below timer */}
              {currentPage === "break" && !selectedBreak && (
                <div className="absolute left-1/2 -translate-x-1/2 top-[285px]">
                  <FocusButton
                    // onClick={onPlayPauseClick}
                    onClick={() => dispatch(setShowBreakLibrary(true))}
                  >
                    Choose Break
                  </FocusButton>
                </div>
              )}
              
              {/* Optional thumbnail for video breaks */}
              {currentPage === "break" && selectedBreak && selectedMediaType === 'video' && (selectedBreak as any).thumbnail_url && (
                <img src={(selectedBreak as any).thumbnail_url} alt="thumbnail" className="absolute inset-0 w-full h-full object-cover rounded-full opacity-20 pointer-events-none" />
              )}

              {/* Central Action Button - Show in both FOCUS and BREAK modes */}
              <div
                className="absolute left-1/2 -translate-x-1/2 bottom-[-33px] w-24 h-24 z-30"
              >
                <button
                  id="timer-play-button"
                  onClick={onPlayPauseClick}
                  className={`
                    w-full h-full rounded-full 
                    border-[4px] border-[conic-gradient(from_0deg,_#ffb347,_#8e54e9)]
                    backdrop-blur-md flex items-center justify-center
                    hover:scale-105 shadow-lg
                  `}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transition: 'transform 300ms ease-in-out'
                  }}
                >
                  <div className="flex items-center justify-center">
                    {isRunning ? (
                      <Pause className="w-10 h-10 text-white" fill="currentColor" />
                    ) : (
                      <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
                    )}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Focus Mode Controls - Positioned below center */}
      {currentPage === "focus" && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-4">
          <div className="flex items-center gap-6">
            {/* <button
              onClick={onPlayPauseClick}
              className="bg-white/20 hover:bg-white/30 text-white rounded-full w-20 h-20 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              {isRunning ? <Pause className="w-8 h-8"/> : <Play className="w-8 h-8" />}
            </button> */}
            {isRunning && (
              <button
                onClick={onStop}
                className="bg-gray-500/20 hover:bg-gray-500/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                title="Stop"
              >
                <Square className="w-6 h-6" />
              </button>
            )}
          </div>
          {showCompleteTaskButton && currentTask && (
            <button
              onClick={onCompleteTask}
              className="bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 px-6 py-2 rounded-full text-sm font-medium shadow-lg transition-colors"
            >
              Complete Task
            </button>
          )}
        </div>
      )}

      {/* Break Mode Controls - Removed audio/video buttons */}

      {/* Break Mode Running Controls - Positioned below center */}
      {isRunning && currentPage === 'break' && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-4">
          <button onClick={onSnooze} className="flex items-center gap-2 p-2 bg-white/20 rounded-full">
            <Clock size={16} /> +2 min
          </button>
          <button onClick={onPlayerStop} className="flex items-center gap-2 p-2 bg-white/20 rounded-full">
            <XCircle size={16} /> Stop
          </button>
        </div>
      )}

      {/* Focus Intention Input */}
      {/* {mode === "FOCUS" && (
        <div className="relative cursor-text mt-4" onClick={onFocusIntention}>
          <input
            ref={intentionInputRef}
            type="text"
            value={currentTask?.text || intention}
            onChange={(e) => onIntentionChange(e.target.value)}
            placeholder={currentTask?.text || "I will focus on..."}
            className="bg-transparent border-none outline-none text-white/90 text-2xl text-center w-80 placeholder:text-white/70 focus:border-b focus:border-white/30"
            onBlur={onIntentionBlur}
          />
          {isFocused && <span className="absolute -left-2 top-0 h-full w-0.5 bg-white/70 animate-pulse"></span>}
        </div>
      )} */}
    </div>
  )
} 