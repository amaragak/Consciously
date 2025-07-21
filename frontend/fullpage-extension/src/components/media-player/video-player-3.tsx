import React, { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Square } from 'lucide-react';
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

const VideoPlayer3: React.FC<VideoPlayerProps> = ({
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
  const [progress, setProgress] = useState<number>(10);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(10);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const totalTime = 200; // 3:20 in seconds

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
    <div className="min-h-screen bg-gray-200 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl">
        {/* Video Area with Background */}
        <div 
          className="aspect-video relative bg-black"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Control Overlay - Only shows on hover */}
          {isHovering && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-end p-6 transition-opacity duration-300">
              {/* Progress Bar */}
              <div className="mb-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={handleProgressChange}
                  className="w-full h-1 bg-white bg-opacity-40 rounded-full appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, #ffffff 0%, #ffffff ${progress}%, rgba(255,255,255,0.4) ${progress}%, rgba(255,255,255,0.4) 100%)`
                  }}
                />
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between">
                <div className="text-white font-medium text-lg">
                  {formatTime(currentTime)} / {formatTime(totalTime)}
                </div>
                
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={skipBackward}
                    className="px-3 py-2 bg-white bg-opacity-30 rounded-lg text-white font-medium hover:bg-opacity-50 transition-all backdrop-blur-sm"
                  >
                    -10
                  </button>
                  
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-16 h-16 bg-white bg-opacity-40 rounded-full flex items-center justify-center hover:bg-opacity-60 transition-all backdrop-blur-sm"
                  >
                    {isPlaying ? (
                      <Pause className="w-7 h-7 text-white" fill="currentColor" />
                    ) : (
                      <Play className="w-7 h-7 text-white ml-1" fill="currentColor" />
                    )}
                  </button>
                  
                  <button 
                    onClick={skipForward}
                    className="px-3 py-2 bg-white bg-opacity-30 rounded-lg text-white font-medium hover:bg-opacity-50 transition-all backdrop-blur-sm"
                  >
                    +10
                  </button>
                </div>
                
                <button className="w-10 h-10 bg-white bg-opacity-30 rounded hover:bg-opacity-50 transition-all backdrop-blur-sm flex items-center justify-center">
                  <Square className="w-5 h-5 text-white" fill="currentColor" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        
        .slider::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}

export default VideoPlayer3;