import React from 'react';
import { Play, Pause, Square, Music, Video } from 'lucide-react';
import { BreakActivity } from '../services/BreaksService';

interface TimerPanelProps {
  activeTab: 'focus' | 'break';
  isPlaying: boolean;
  timeLeft: number;
  breakTimeLeft: number;
  selectedBreak: BreakActivity | null;
  onStartTimer: () => void;
  onPauseTimer: () => void;
  onResetTimer: () => void;
  onStartMediaPlayer: (type: 'audio' | 'video') => void;
}

const TimerPanel: React.FC<TimerPanelProps> = ({
  activeTab,
  isPlaying,
  timeLeft,
  breakTimeLeft,
  selectedBreak,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  onStartMediaPlayer
}) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-3">            
      <div className="text-center relative">
        {/* Circular Progress */}
        <div className="relative w-[270px] h-[270px] flex items-center justify-center">
          <svg className="w-[270px] h-[270px] transform -rotate-90" viewBox="0 0 100 100">
            {/* Background Circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              className="text-slate-200"
            />
            {/* Progress Circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              className={activeTab === 'focus' 
                ? 'text-indigo-500' 
                : 'text-purple-500'
              }
              style={{
                strokeDasharray: `${2 * Math.PI * 45}`,
                strokeDashoffset: `${2 * Math.PI * 45 * (1 - (
                  activeTab === 'focus' 
                    ? ((25 * 60 - timeLeft) / (25 * 60))
                    : ((5 * 60 - breakTimeLeft) / (5 * 60))
                ))}`,
                transition: 'stroke-dashoffset 1s ease-in-out'
              }}
            />
          </svg>
          
          {/* Timer Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-5xl font-bold text-slate-700 mb-2 font-mono">
              {activeTab === 'focus' ? formatTime(timeLeft) : formatTime(breakTimeLeft)}
            </div>
            <div className="text-slate-500 text-xs mb-3">
              {activeTab === 'focus' ? 'Focus Session' : selectedBreak ? selectedBreak.title : 'Break Time'}
            </div>
            
            {/* Play/Pause Button Inside Circle */}
            <div className="mb-2">
              {!isPlaying ? (
                <button 
                  onClick={onStartTimer}
                  className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white p-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                  aria-label="Start timer"
                >
                  <Play size={16} />
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button 
                    onClick={onPauseTimer}
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                    aria-label="Pause timer"
                  >
                    <Pause size={14} />
                  </button>
                  <button 
                    onClick={onResetTimer}
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                    aria-label="Reset timer"
                  >
                    <Square size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Audio and video buttons inside timer circle, under play button */}
            {selectedBreak && activeTab === 'break' && (
              <div className="flex justify-center space-x-2">
                <button 
                  onClick={() => onStartMediaPlayer('audio')}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-1.5 rounded-full shadow-md transition-all duration-200"
                  title="Audio Player"
                >
                  <Music size={12} />
                </button>
                <button 
                  onClick={() => onStartMediaPlayer('video')}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white p-1.5 rounded-full shadow-md transition-all duration-200"
                  title="Video Player"
                >
                  <Video size={12} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimerPanel; 