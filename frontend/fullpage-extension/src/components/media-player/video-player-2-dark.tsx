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

const VideoPlayer2Dark: React.FC<VideoPlayerProps> = ({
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
  const [progress, setProgress] = useState<number>(35);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(85);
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
          {/* Blurry Control Card */}
          <div 
            className="bg-white bg-opacity-20 rounded-2xl px-8 py-6 shadow-2xl border border-white border-opacity-30 backdrop-blur-xl"
            style={{
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              background: 'rgba(255, 255, 255, 0.15)',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            {/* Progress Bar */}
            <div className="mb-6">
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleProgressChange}
                className="w-full h-2 bg-white bg-opacity-20 rounded-full appearance-none cursor-pointer slider backdrop-blur-sm"
                style={{
                  background: `linear-gradient(to right, #ffffff 0%, #ffffff ${progress}%, rgba(255,255,255,0.2) ${progress}%, rgba(255,255,255,0.2) 100%)`,
                  backdropFilter: 'blur(10px)'
                }}
              />
            </div>

            {/* Controls Layout */}
            <div className="flex items-center justify-between">
              <div 
                className="text-white font-medium text-xl"
                style={{
                  textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                }}
              >
                {formatTime(currentTime)} / {formatTime(totalTime)}
              </div>
              
              <div className="flex items-center space-x-8">
                <button 
                  onClick={skipBackward}
                  className="text-white font-medium text-2xl hover:text-gray-200 transition-colors px-3 py-1 rounded-lg"
                  style={{
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                  }}
                >
                  -10
                </button>
                
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-20 h-20 rounded-full flex items-center justify-center hover:opacity-90 transition-all shadow-2xl"
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    backdropFilter: 'blur(25px)',
                    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
                  }}
                >
                  {isPlaying ? (
                    <div className="flex space-x-1.5">
                      <div 
                        className="w-2.5 h-8 rounded"
                        style={{
                          background: 'rgba(255, 255, 255, 0.9)'
                        }}
                      ></div>
                      <div 
                        className="w-2.5 h-8 rounded"
                        style={{
                          background: 'rgba(255, 255, 255, 0.9)'
                        }}
                      ></div>
                    </div>
                  ) : (
                    <Play 
                      className="w-8 h-8 text-white ml-1" 
                      fill="currentColor"
                      style={{
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
                      }}
                    />
                  )}
                </button>
                
                <button 
                  onClick={skipForward}
                  className="text-white font-medium text-2xl hover:text-gray-200 transition-colors px-3 py-1 rounded-lg"
                  style={{
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                  }}
                >
                  +10
                </button>
              </div>
              
              <div className="flex items-center space-x-4">
                <button 
                  className="text-white hover:text-gray-200 transition-colors p-2 rounded-lg"
                >
                  <Volume2 
                    className="w-6 h-6"
                    style={{
                      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
                    }}
                  />
                </button>
                
                <button 
                  className="text-white hover:text-gray-200 transition-colors p-2 rounded-lg"
                >
                  <Square 
                    className="w-5 h-5"
                    style={{
                      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
                    }}
                  />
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
          background: rgba(255, 255, 255, 0.9);
          cursor: pointer;
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
          border: 2px solid rgba(255, 255, 255, 0.5);
          backdrop-filter: blur(10px);
        }
        
        .slider::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.9);
          cursor: pointer;
          border: 2px solid rgba(255, 255, 255, 0.5);
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}

export default VideoPlayer2Dark;