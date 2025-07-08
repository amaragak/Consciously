import React, { useState, useEffect, useRef } from "react"
import { Play, Pause, Volume2, Square, X } from "lucide-react"
import { Break as BreakType } from "../break-library/break-library"

export interface VideoPlayerProps {
  breakItem: BreakType & { video_url?: string }
  onPlay: () => void
  onMinimize?: () => void
  onPlaybackEvent?: (event: string, position: number) => void
  onStop?: () => void
  currentPosition?: number
  isActuallyPlaying?: boolean
  mini?: boolean
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  breakItem, 
  onPlay, 
  onMinimize,
  onStop,
  currentPosition = 0,
  isActuallyPlaying = false,
  mini = false
}) => {
  // Debug: Log the break item to see what video URL is available
  console.log('Video Player - Break Item:', breakItem);
  console.log('Video Player - Video URL:', breakItem.video_url);
  const [volume, setVolume] = useState(75)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [isPlaying, setIsPlaying] = useState(isActuallyPlaying)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [currentTime, setCurrentTime] = useState(0)

  const totalDurationSeconds = breakItem.duration * 60
  const currentTimeSeconds = Math.min(currentPosition, totalDurationSeconds)
  const remainingSeconds = Math.max(0, totalDurationSeconds - currentTimeSeconds)

  // Update playing state when prop changes and handle video playback
  useEffect(() => {
    setIsPlaying(isActuallyPlaying)
    
    // Start or pause video based on the actual playing state
    if (videoRef.current) {
      if (isActuallyPlaying) {
        videoRef.current.play().catch(error => {
          console.error('Failed to play video:', error);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isActuallyPlaying])

  // Whenever internal isPlaying becomes true, ensure the video element starts
  useEffect(() => {
    if (isPlaying && videoRef.current && videoRef.current.paused) {
      videoRef.current.play().catch(err => console.error('Autoplay failed:', err));
    }
  }, [isPlaying]);

  // Add effect to update currentTime from video element
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const update = () => setCurrentTime(video.currentTime);
    video.addEventListener('timeupdate', update);
    return () => video.removeEventListener('timeupdate', update);
  }, [videoRef.current]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progressPercentage = totalDurationSeconds > 0 ? (currentTimeSeconds / totalDurationSeconds) * 100 : 0

  const handlePlay = () => {
    if (!isPlaying) {
      // Inform parent to start break session (energy prompt etc.)
      onPlay();

      // Immediately play the video locally so the user sees playback begin
      if (videoRef.current) {
        videoRef.current.play().catch(err => console.error('Video play() failed:', err));
      }

      // Update local state so UI swaps to video element right away
      setIsPlaying(true);
    } else {
      // Handle pause
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
  }

  const handleSeek = (newPosition: number) => {
    const seekPosition = Math.max(0, Math.min(newPosition, totalDurationSeconds))
  }

  // Fast forward 10s
  const handleFastForward = () => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = Math.min(video.currentTime + 10, totalDurationSeconds);
    }
  };
  // Rewind 10s
  const handleRewind = () => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = Math.max(video.currentTime - 10, 0);
    }
  };
  // Stop
  const handleStop = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    if (onStop) onStop();
  };
  // Snooze (pause)
  const handleSnooze = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
  };

  if (mini) {
    // Mini player UI
    return (
      <div className="flex items-center gap-2 p-2 w-full">
        <button onClick={isPlaying ? handlePlay : onPlay} className="bg-purple-100 hover:bg-purple-200 rounded-full p-2">
          {isPlaying ? <Pause className="w-5 h-5 text-purple-700" /> : <Play className="w-5 h-5 text-purple-700" />}
        </button>
        <span className="font-medium text-gray-900 truncate max-w-[90px]">{breakItem.title}</span>
        <span className="text-xs text-gray-500">{formatTime(currentTimeSeconds)} / {formatTime(totalDurationSeconds)}</span>
        <input
          type="range"
          min={0}
          max={totalDurationSeconds}
          value={currentTimeSeconds}
          onChange={e => handleSeek(Number(e.target.value))}
          className="flex-1 mx-2"
        />
        <button onClick={onMinimize} className="ml-2 bg-gray-200 hover:bg-gray-300 rounded-full p-1" title="Restore">
          <Square className="w-4 h-4 text-gray-700" />
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-lg p-8 relative">
      {/* X Close Button */}
      <button
        onClick={handleStop}
        className="absolute top-4 right-4 z-20 bg-black/60 hover:bg-black/80 text-white rounded-full p-2"
        title="Close"
      >
        <X className="w-5 h-5" />
      </button>
      {/* Minimize button */}
      {onMinimize && (
        <button
          onClick={onMinimize}
          className="absolute top-4 left-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
          title="Minimize"
        >
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
      )}

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 font-sans">
          {breakItem.title}
        </h1>
        <p className="text-gray-600 text-base font-sans">
          Follow along with the guided video
        </p>
      </div>

      {/* Video Player Area */}
      <div className="bg-gray-100 rounded-2xl aspect-video mb-6 flex items-center justify-center relative overflow-hidden">
        {isPlaying ? (
          <video
            ref={videoRef}
            className="w-full h-full object-cover rounded-2xl"
            loop
            muted={false}
            controls={false}
            playsInline
            autoPlay={true}
            onLoadedData={() => {
              if (videoRef.current) {
                videoRef.current.volume = volume / 100;
              }
            }}
            onError={(e) => {
              console.error('Video playback error:', e);
              // Fallback to default video if the break-specific video fails (any error)
              if (videoRef.current) {
                const fallback = `${import.meta.env.VITE_MEDIA_URL}/video/rain.mp4`;
                if (videoRef.current.src !== fallback) {
                  videoRef.current.src = fallback;
                  videoRef.current.load();
                  videoRef.current.play().catch(console.error);
                }
              }
            }}
            onTimeUpdate={() => {
              if (videoRef.current) {
                // onPlaybackEvent?.('timeupdate', videoRef.current.currentTime); // Removed as per edit hint
              }
            }}
          >
            <source src={breakItem.video_url || `${import.meta.env.VITE_MEDIA_URL}/video/rain.mp4`} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          <button 
            onClick={handlePlay}
            className="bg-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow duration-200 group"
          >
            <Play className="w-6 h-6 text-gray-700 ml-1 group-hover:text-gray-900 transition-colors" fill="currentColor" />
          </button>
        )}
      </div>
      
      {/* Progress Bar with Time Labels */}
      <div className="flex items-center space-x-3 mb-8">
        <div className="relative">
          <button 
            onClick={() => setShowVolumeSlider(!showVolumeSlider)}
            className="p-1 rounded hover:bg-gray-100 transition-colors"
          >
            <Volume2 className="w-5 h-5 text-gray-600" />
          </button>
          
          {/* Vertical Volume Slider */}
          {showVolumeSlider && (
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white rounded-full shadow-lg px-3 py-4 z-10 w-12">
              <div className="h-20 flex flex-col items-center justify-end relative">
                <div className="w-1 h-full bg-gray-200 rounded-full relative">
                  <div 
                    className="w-1 bg-black rounded-full absolute bottom-0 transition-all duration-150"
                    style={{ height: `${volume}%` }}
                  ></div>
                  <div 
                    className="w-3 h-3 bg-black rounded-full absolute left-1/2 transform -translate-x-1/2 cursor-pointer transition-all duration-150"
                    style={{ bottom: `calc(${volume}% - 6px)` }}
                  ></div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={100 - volume}
                  onChange={(e) => {
                    const newVolume = 100 - parseInt(e.target.value);
                    setVolume(newVolume);
                    if (videoRef.current) {
                      videoRef.current.volume = newVolume / 100;
                    }
                  }}
                  className="absolute w-full h-full opacity-0 cursor-pointer transform rotate-180"
                />
              </div>
              <div className="text-xs text-gray-600 text-center mt-2 font-mono">{volume}</div>
            </div>
          )}
        </div>
        <span className="text-sm text-gray-600 font-mono leading-none">{formatTime(currentTime)}</span>
        <div className="flex-1 flex items-center">
          <input
            type="range"
            min="0"
            max={totalDurationSeconds}
            value={currentTime}
            onChange={(e) => {
              const video = videoRef.current;
              if (video) video.currentTime = Number(e.target.value);
            }}
            className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #000000 0%, #000000 ${(currentTime / totalDurationSeconds) * 100}%, #e5e7eb ${(currentTime / totalDurationSeconds) * 100}%, #e5e7eb 100%)`
            }}
          />
        </div>
        <span className="text-sm text-gray-600 font-mono leading-none">-{formatTime(totalDurationSeconds - currentTime)}</span>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center space-x-6">
        <button 
          onClick={handleRewind}
          className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          -10
        </button>
        
        <button 
          onClick={handleStop}
          className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <Square className="w-5 h-5 text-gray-700" fill="currentColor" />
        </button>
        
        <button 
          onClick={handlePlay}
          className="p-4 bg-black rounded-full hover:bg-gray-800 transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 text-white" fill="currentColor" />
          ) : (
            <Play className="w-6 h-6 text-white ml-0.5" fill="currentColor" />
          )}
        </button>
        
        <button 
          onClick={handleFastForward}
          className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          +10
        </button>
        
        <button onClick={handleSnooze} className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors">
          Z
        </button>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  )
}

export default VideoPlayer
