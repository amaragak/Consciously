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

const VideoPlayer4Dark: React.FC<VideoPlayerProps> = ({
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
  const [progress, setProgress] = useState<number>(25);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(25);
  const totalTime = 225; // 3:45 in seconds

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
    <div className="max-w-4xl w-full bg-gray-800 rounded-3xl overflow-hidden shadow-2xl border border-gray-700">
      {/* Video Area with Black Background */}
      <div className="aspect-video relative bg-black">
      </div>

      {/* Control Bar */}
      <div className="bg-gray-800 p-4 border-t border-gray-700">
        {/* Progress Bar */}
        <div className="mb-3">
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleProgressChange}
            className="w-full h-2 bg-gray-600 rounded-full appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #10b981 0%, #10b981 ${progress}%, #4b5563 ${progress}%, #4b5563 100%)`
            }}
          />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="text-gray-200 font-medium text-lg">
            {formatTime(currentTime)} / {formatTime(totalTime)}
          </div>
          
          <div className="flex items-center space-x-6">
            <button 
              onClick={skipBackward}
              className="text-gray-200 font-medium text-lg hover:text-green-400 transition-colors"
            >
              -10
            </button>
            
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-14 h-14 bg-green-600 rounded-full flex items-center justify-center hover:bg-green-500 transition-colors shadow-lg"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-white" fill="currentColor" />
              ) : (
                <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
              )}
            </button>
            
            <button 
              onClick={skipForward}
              className="text-gray-200 font-medium text-lg hover:text-green-400 transition-colors"
            >
              +10
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="text-gray-200 hover:text-green-400 transition-colors">
              <Volume2 className="w-6 h-6" />
            </button>
            
            <button className="text-gray-200 hover:text-green-400 transition-colors">
              <Square className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #10b981;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          border: 2px solid #065f46;
        }
        
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #10b981;
          cursor: pointer;
          border: 2px solid #065f46;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}

export default VideoPlayer4Dark;