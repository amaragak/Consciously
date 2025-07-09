import React, { useState, useEffect, useRef } from "react"
import { Play, Pause, Volume2, Square, X, Maximize2, Minimize2 } from "lucide-react"
import { Break as BreakType } from "../break-library/break-library"
import { useLightDarkMode } from "../../context/light-dark-context"
import { BreakStatsService } from "../../services/BreakStatsService"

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
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  breakItem, 
  onPlay, 
  onMinimize,
  onStop,
  currentPosition = 0,
  isActuallyPlaying = false,
  mini = false,
  onDirectMediaPlay
}) => {
  const theme = useLightDarkMode();
  const breakStatsService = BreakStatsService.getInstance();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoBlob, setVideoBlob] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  // Debug: Log the break item to see what video URL is available
  console.log('Video Player - Break Item:', breakItem);
  console.log('Video Player - Video URL:', breakItem.video_url);
  const [volume, setVolume] = useState(75)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [isPlaying, setIsPlaying] = useState(isActuallyPlaying)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [currentTime, setCurrentTime] = useState(0)

  // Break stats tracking
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [totalPlayTime, setTotalPlayTime] = useState(0);
  const [totalPauseTime, setTotalPauseTime] = useState(0);
  const [pauseStartTime, setPauseStartTime] = useState<Date | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [statsRecorded, setStatsRecorded] = useState(false);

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

  // Track play time for stats
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && sessionStartTime) {
      interval = setInterval(() => {
        setTotalPlayTime(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, sessionStartTime]);

  // Track pause time for stats
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (!isPlaying && pauseStartTime) {
      interval = setInterval(() => {
        setTotalPauseTime(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, pauseStartTime]);

  // Record break stats
  const recordBreakStats = async (action: string, duration?: number) => {
    if (statsRecorded) return;
    
    try {
      const actualDuration = duration || totalPlayTime;
      const breakType = breakItem.category as any || 'Other';
      
      await breakStatsService.trackBreakSession(
        actualDuration,
        breakType,
        'completed',
        {
          breakGoal: breakItem.duration,
          notes: `Video player - ${action}. Play time: ${totalPlayTime}s, Pause time: ${totalPauseTime}s, Total duration: ${actualDuration}s`
        }
      );
      
      setStatsRecorded(true);
      console.log('Break stats recorded:', { action, duration: actualDuration, breakType });
    } catch (error) {
      console.error('Failed to record break stats:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progressPercentage = totalDurationSeconds > 0 ? (currentTimeSeconds / totalDurationSeconds) * 100 : 0

  const handlePlay = () => {
    if (!isPlaying) {
      // Start playing
      if (!hasStarted) {
        // First time starting
        onPlay();
        setHasStarted(true);
        setSessionStartTime(new Date());
        setSessionId(`video_${Date.now()}`);
        
        // Call onDirectMediaPlay if provided
        if (onDirectMediaPlay) {
          onDirectMediaPlay(breakItem, 'video');
        }
      } else {
        // Resuming from pause
        if (pauseStartTime) {
          const pauseDuration = Math.floor((Date.now() - pauseStartTime.getTime()) / 1000);
          setTotalPauseTime(prev => prev + pauseDuration);
          setPauseStartTime(null);
        }
      }

      // Play the video
      if (videoRef.current) {
        videoRef.current.play().catch(err => console.error('Video play() failed:', err));
      }

      // Update local state
      setIsPlaying(true);
    } else {
      // Handle pause
      if (videoRef.current) {
        videoRef.current.pause();
      }
      
      // Track pause start
      setPauseStartTime(new Date());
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
    setHasStarted(false);
    
    // Record stats for stop action
    if (sessionStartTime && !statsRecorded) {
      recordBreakStats('stopped', totalPlayTime);
    }
    
    // Reset stats tracking
    setSessionStartTime(null);
    setTotalPlayTime(0);
    setTotalPauseTime(0);
    setPauseStartTime(null);
    setSessionId(null);
    setStatsRecorded(false);
    
    if (onStop) onStop();
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Download and cache video locally
  const downloadAndCacheVideo = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      setVideoBlob(blobUrl);
      setVideoLoaded(true);
    } catch (error) {
      console.error('Failed to download video:', error);
      // Fallback to original URL if download fails
      setVideoLoaded(true);
    }
  };

  // Cleanup video blob on unmount
  useEffect(() => {
    return () => {
      if (videoBlob) {
        URL.revokeObjectURL(videoBlob);
      }
    };
  }, [videoBlob]);

  if (mini) {
    // Mini player UI
    return (
      <div className={`flex items-center gap-2 p-2 w-full ${!theme.light ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}>
        <button 
          onClick={handlePlay} 
          className={`rounded-full p-2 transition-colors ${
            !theme.light 
              ? 'bg-purple-700 hover:bg-purple-600 text-white' 
              : 'bg-purple-100 hover:bg-purple-200 text-purple-700'
          }`}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <span className={`font-medium truncate max-w-[90px] ${!theme.light ? 'text-white' : 'text-gray-900'}`}>
          {breakItem.title}
        </span>
        <span className={`text-xs ${!theme.light ? 'text-gray-400' : 'text-gray-500'}`}>
          {formatTime(currentTimeSeconds)} / {formatTime(totalDurationSeconds)}
        </span>
        <input
          type="range"
          min={0}
          max={totalDurationSeconds}
          value={currentTimeSeconds}
          onChange={e => handleSeek(Number(e.target.value))}
          className="flex-1 mx-2"
        />
        <button 
          onClick={onMinimize} 
          className={`ml-2 rounded-full p-1 transition-colors ${
            !theme.light 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`} 
          title="Restore"
        >
          <Square className="w-4 h-4" />
        </button>
      </div>
    )
  }

  return (
    <div
      className={`mx-auto rounded-2xl shadow-lg p-8 relative flex flex-col ${!theme.light ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}
      style={{
        width: '445px',
        height: '445px',
        maxWidth: '445px',
        minHeight: '445px',
        borderRadius: '2rem',
        overflow: 'visible',
        transition: 'all 0.3s cubic-bezier(.4,0,.2,1)'
      }}
    >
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
          className={`absolute top-4 left-4 z-10 rounded-full p-2 transition-colors ${
            !theme.light 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
          }`}
          title="Minimize"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
      )}
      {/* Header Section */}
      <div className="text-center mb-2 pt-4">
        <h1 className={`text-2xl font-bold mb-1 ${!theme.light ? 'text-white' : 'text-gray-900'}`} style={{ fontFamily: 'Poppins, sans-serif' }}>
          {breakItem.title}
        </h1>
        <p className={`text-base ${!theme.light ? 'text-gray-300' : 'text-gray-500'}`}>Watch and follow along</p>
      </div>
      {/* Video Container */}
      <div
        className={`rounded-2xl overflow-hidden w-full mb-4`}
        style={{
          height: '210px', // more space for video in the square
          background: '#111',
        }}
      >
        <video
          ref={videoRef}
          src={videoBlob || breakItem.video_url || `${import.meta.env.VITE_MEDIA_URL}/video/paradise.mp4`}
          className={`w-full h-full object-contain`}
          style={{
            background: '#111',
            borderRadius: '1rem',
            margin: 0,
            padding: 0,
            display: 'block',
            maxHeight: '100%',
            maxWidth: '100%',
          }}
          onLoadedData={() => {
            if (videoRef.current) {
              videoRef.current.volume = volume / 100;
              const duration = videoRef.current.duration;
              if (duration && duration > 0) {
                setVideoDuration(duration);
              }
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={() => {
            if (videoRef.current) {
              setCurrentTime(videoRef.current.currentTime);
            }
          }}
          onDurationChange={() => {
            if (videoRef.current) {
              const duration = videoRef.current.duration;
              if (duration && duration > 0) {
                setVideoDuration(duration);
              }
            }
          }}
          onError={(e) => {
            console.error('Video playback error:', e);
            if (videoRef.current && !breakItem.video_url) {
              videoRef.current.src = `${import.meta.env.VITE_MEDIA_URL}/video/paradise.mp4`;
            }
          }}
          onLoadStart={() => {
            if (breakItem.video_url && !videoBlob) {
              downloadAndCacheVideo(breakItem.video_url);
            }
          }}
        />
      </div>

      {/* Time and Progress */}
      <div className="mb-6">
        <div className="flex items-center space-x-3">
          {/* Volume Control */}
          <div className="relative">
            <button 
              onClick={() => setShowVolumeSlider(!showVolumeSlider)}
              className={`hover:bg-gray-100 rounded-full p-2 transition-colors ${
                !theme.light ? 'hover:bg-gray-600' : 'hover:bg-gray-100'
              }`}
            >
              <Volume2 className={`w-5 h-5 ${!theme.light ? 'text-gray-300' : 'text-gray-600'}`} />
            </button>
            
            {/* Enhanced Vertical Volume Slider */}
            {showVolumeSlider && (
              <div className={`absolute left-1/2 transform -translate-x-1/2 bottom-full mb-3 rounded-2xl shadow-xl p-4 z-20 border ${
                !theme.light 
                  ? 'bg-gray-800 border-gray-600' 
                  : 'bg-white border-gray-100'
              }`}>
                {/* Volume Level Display */}
                <div className="text-center mb-3">
                  <span className={`text-sm font-semibold ${!theme.light ? 'text-white' : 'text-gray-700'}`}>
                    {Math.round(volume)}
                  </span>
                </div>
                
                {/* Vertical Slider Track */}
                <div className="relative h-32 w-6 bg-gray-200 rounded-full mx-auto">
                  {/* Fill */}
                  <div 
                    className="absolute bottom-0 bg-black rounded-full transition-all duration-200 ease-out"
                    style={{ 
                      height: `${volume}%`,
                      width: '100%'
                    }}
                  />
                  
                  {/* Slider Handle */}
                  <div 
                    className="absolute w-5 h-5 bg-white border-2 border-black rounded-full shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:scale-110 transition-transform"
                    style={{ 
                      left: '50%',
                      bottom: `${volume}%`
                    }}
                  />
                  
                  {/* Hidden input for mouse/touch interaction */}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => {
                      const newVolume = Number(e.target.value);
                      setVolume(newVolume);
                      if (videoRef.current) {
                        videoRef.current.volume = newVolume / 100;
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                
                {/* Volume Icon at Bottom */}
                <div className="flex justify-center mt-3">
                  <Volume2 className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            )}
          </div>
          
          {/* Progress Bar with Time Labels */}
          <span className={`text-sm font-medium ${!theme.light ? 'text-gray-300' : 'text-gray-600'}`}>
            {formatTime(currentTime)}
          </span>
          <div className={`flex-1 rounded-full h-2 relative cursor-pointer ${
            !theme.light ? 'bg-gray-600' : 'bg-gray-200'
          }`}
          onClick={(e) => {
            if (videoRef.current) {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const percentage = clickX / rect.width;
              const newTime = percentage * (videoDuration || totalDurationSeconds);
              videoRef.current.currentTime = newTime;
              setCurrentTime(newTime);
            }
          }}>
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                !theme.light ? 'bg-purple-400' : 'bg-black'
              }`}
              style={{ 
                width: videoDuration 
                  ? `${(currentTime / videoDuration) * 100}%` 
                  : `${(currentTime / totalDurationSeconds) * 100}%` 
              }}
            ></div>
            <input
              type="range"
              min={0}
              max={videoDuration || totalDurationSeconds}
              value={currentTime}
              onChange={(e) => {
                const video = videoRef.current;
                if (video) {
                  const newTime = Number(e.target.value);
                  video.currentTime = newTime;
                  setCurrentTime(newTime);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div 
              className={`absolute top-1/2 transform -translate-y-1/2 w-4 h-4 rounded-full shadow-md pointer-events-none ${
                !theme.light ? 'bg-purple-400' : 'bg-black'
              }`}
              style={{ 
                left: videoDuration 
                  ? `${(currentTime / videoDuration) * 100}%` 
                  : `${(currentTime / totalDurationSeconds) * 100}%`, 
                marginLeft: '-8px' 
              }}
            ></div>
          </div>
          <span className={`text-sm font-medium ${!theme.light ? 'text-gray-300' : 'text-gray-600'}`}>
            {videoDuration ? formatTime(videoDuration) : formatTime(totalDurationSeconds)}
          </span>
        </div>
      </div>
      {/* Control Buttons - Centered horizontally */}
      <div className="flex items-center justify-center space-x-4">
        {/* -10 Button */}
        <button 
          onClick={handleRewind}
          className={`transition-colors rounded-full w-12 h-12 flex items-center justify-center ${
            !theme.light 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <span className="text-sm font-semibold">-10</span>
        </button>
        {/* Stop Button */}
        <button 
          onClick={handleStop}
          className={`transition-colors rounded-full w-12 h-12 flex items-center justify-center ${
            !theme.light 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <Square className="w-5 h-5 fill-current" />
        </button>
        {/* Play/Pause Button */}
        <button 
          onClick={handlePlay}
          className={`transition-colors rounded-full w-14 h-14 flex items-center justify-center ${
            !theme.light 
              ? 'bg-purple-600 hover:bg-purple-700 text-white' 
              : 'bg-black hover:bg-gray-800 text-white'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current ml-1" />
          )}
        </button>
        {/* +10 Button */}
        <button 
          onClick={handleFastForward}
          className={`transition-colors rounded-full w-12 h-12 flex items-center justify-center ${
            !theme.light 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <span className="text-sm font-semibold">+10</span>
        </button>
      </div>
    </div>
  )
}

export default VideoPlayer