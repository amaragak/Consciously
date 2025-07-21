import React, { useState } from 'react';
import { Play, Pause, Volume2, Square } from 'lucide-react';

import { Break as BreakType } from "../break-library/types";

export interface VideoPlayerProps {
  breakItem: BreakType & { video_url?: string }
  onPlay: () => void
  onMinimize?: () => void
  onPlaybackEvent?: (event: string, position: number) => void
  onStop?: () => void
  currentPosition?: number
  isActuallyPlaying?: boolean
  mini?: boolean
  onDirectMediaPlay?: (breakItem: BreakType, mediaType: 'audio' | 'video') => void
  breakGoal?: number
}

const VideoPlayer2: React.FC<VideoPlayerProps> = ({
  breakItem,
  onPlay,
  onMinimize,
  onStop,
  currentPosition = 0,
  isActuallyPlaying = false,
  mini = false,
  onDirectMediaPlay,
  breakGoal = 90
}) => {
  const [progress, setProgress] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(12);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const totalTime = 240; // 4:00 in seconds

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseInt(e.target.value);
    setProgress(newProgress);
    setCurrentTime(Math.floor((newProgress / 100) * totalTime));
  };

  const skipBackward = () => {
    const newTime = Math.max(0, currentTime - 10);
    setCurrentTime(newTime);
    setProgress((newTime / totalTime) * 100);
  };

  const skipForward = () => {
    const newTime = Math.min(totalTime, currentTime + 10);
    setCurrentTime(newTime);
    setProgress((newTime / totalTime) * 100);
  };

  return (
    <div className="max-w-4xl w-full bg-white rounded-xl overflow-hidden shadow-2xl border border-gray-300">
      {/* Video Area with Black Background */}
      <div 
        className="aspect-video relative bg-black border-2 border-white rounded-xl"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Control Overlay - Shows always when paused, only on hover when playing */}
        <div className={`absolute inset-0 flex flex-col justify-end p-4 transition-transform duration-500 ease-in-out ${
          (!isPlaying || isHovering) ? 'transform translate-y-0' : 'transform translate-y-full'
        }`}>
          {/* Control Card */}
          <div className="bg-gray-200 bg-opacity-40 rounded-2xl px-8 py-6 shadow-xl border border-gray-300 border-opacity-30 backdrop-blur-md">
            {/* Progress Bar */}
            <div className="mb-6">
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleProgressChange}
                className="w-full h-2 bg-gray-300 bg-opacity-50 rounded-full appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #000000 0%, #000000 ${progress}%, rgba(209,213,219,0.5) ${progress}%, rgba(209,213,219,0.5) 100%)`
                }}
              />
            </div>

            {/* Controls Layout */}
            <div className="flex items-center justify-between">
              <div className="text-gray-800 font-medium text-xl">
                {formatTime(currentTime)} / {formatTime(totalTime)}
              </div>
              
              <div className="flex items-center space-x-8">
                <button 
                  onClick={skipBackward}
                  className="text-gray-800 font-medium text-2xl hover:text-gray-900 transition-colors px-3 py-1 rounded-lg"
                >
                  -10
                </button>
                
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-900 transition-all shadow-lg"
                >
                  {isPlaying ? (
                    <div className="flex space-x-1.5">
                      <div className="w-2.5 h-8 bg-white rounded"></div>
                      <div className="w-2.5 h-8 bg-white rounded"></div>
                    </div>
                  ) : (
                    <Play className="w-8 h-8 text-white ml-1" fill="currentColor" />
                  )}
                </button>
                
                <button 
                  onClick={skipForward}
                  className="text-gray-800 font-medium text-2xl hover:text-gray-900 transition-colors px-3 py-1 rounded-lg"
                >
                  +10
                </button>
              </div>
              
              <div className="flex items-center space-x-4">
                <button className="text-gray-800 hover:text-gray-900 transition-colors p-2 rounded-lg">
                  <Volume2 className="w-6 h-6" />
                </button>
                
                <button className="text-gray-800 hover:text-gray-900 transition-colors p-2 rounded-lg">
                  <Square className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          border: none;
        }
        
        .slider::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}

export default VideoPlayer2;