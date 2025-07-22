import React, { useState, useEffect, useRef } from "react"
import { Play, Pause, Volume2, VolumeX, Square, X, Maximize2, Minimize2, ChevronLeft, SkipBack, SkipForward } from "lucide-react"
import { Break as BreakType } from "../break-library/types"
import { useLightDarkMode } from "../../context/light-dark-context"
import { BreakStatsService } from "../../services/BreakStatsService"
import { useSessionTracking } from "../../hooks/use-session-tracking"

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
  breakGoal?: number // Break goal in minutes
  showDescription?: boolean
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  breakItem, 
  onPlay, 
  onMinimize,
  onStop,
  currentPosition = 0,
  isActuallyPlaying = false,
  mini = false,
  onDirectMediaPlay,
  breakGoal = 90, // Default to 90 minutes if not provided
  showDescription = true
}) => {
  const theme = useLightDarkMode();
  const breakStatsService = BreakStatsService.getInstance();
  const { startBreakSession, completeSession, interruptSession } = useSessionTracking();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoBlob, setVideoBlob] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  // Debug: Log the break item to see what video URL is available
  console.log('Video Player - Break Item:', breakItem);
  console.log('Video Player - Video URL:', breakItem.video_url);
  const [volume, setVolume] = useState(75)
  const [muted, setMuted] = useState(false)
  const lastVolume = useRef(75)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [isPlaying, setIsPlaying] = useState(isActuallyPlaying)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [showCenterIcon, setShowCenterIcon] = useState<null | 'play' | 'pause'>(null);
  const centerIconTimeout = useRef<NodeJS.Timeout | null>(null);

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
        // First time starting - start break session
        // Map break types from break library to break stats
        const breakTypeMap: Record<string, string> = {
          'Physical': 'Movement',
          'Mindfulness': 'Mindfulness',
          'Creative': 'Creative',
          'Reset': 'Reset'
        };
        
        const mappedBreakType = breakItem.breakType 
          ? (breakTypeMap[breakItem.breakType] as any || 'Other')
          : 'Other';
        
        startBreakSession(breakGoal, mappedBreakType, 'video');
        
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
    
    // Interrupt the session
    interruptSession();
    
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

  // Show center icon for play/pause
  const showPlayPauseCenterIcon = (type: 'play' | 'pause') => {
    setShowCenterIcon(type);
    if (centerIconTimeout.current) clearTimeout(centerIconTimeout.current);
    centerIconTimeout.current = setTimeout(() => setShowCenterIcon(null), 600);
  };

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
      className={`mx-auto rounded-2xl shadow-lg relative flex flex-col text-white`}
      style={{
        borderRadius: '2rem',
        overflow: 'visible',
        transition: 'all 0.3s cubic-bezier(.4,0,.2,1)',
        background: 'transparent',
        width: '100%',
        height: '100%',
      }}
    >
      {/* Header Section */}
      <div className="flex items-center w-full mt-4" style={{ minHeight: '2.5rem' }}>
        <div style={{ width: '2.5rem', minWidth: '2.5rem' }} className="flex items-center justify-center">
          <button
            onClick={onStop}
            className="flex items-center justify-center"
            style={{ height: '2.5rem', width: '2.5rem' }}
            title="Back to Break Library"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <h1 className={`text-2xl font-bold text-center truncate ${!theme.light ? 'text-white' : 'text-gray-900'}`} style={{ fontFamily: 'Poppins, sans-serif', width: '100%', marginBottom: '0.5rem' }}>
            {breakItem.title}
          </h1>
        </div>
        <div style={{ width: '2.5rem', minWidth: '2.5rem' }} />
      </div>
      {/* Video Container */}
      <div className="relative mt-4 group" style={{ background: 'transparent' }}>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
            height: '100%'
          }}
          onClick={e => {
            // Only toggle play/pause if not clicking on a control
            if ((e.target as HTMLElement).tagName === 'VIDEO') {
              if (isPlaying) {
                handlePlay();
                showPlayPauseCenterIcon('pause');
              } else {
                handlePlay();
                showPlayPauseCenterIcon('play');
              }
            }
          }}
        >
          <video
            ref={videoRef}
            src={videoBlob || breakItem.video_url || `${import.meta.env.VITE_MEDIA_URL}/video/paradise.mp4`}
            className={`object-contain transition-opacity duration-500`}
            style={{
              background: 'transparent',
              borderRadius: '1rem',
              margin: 0,
              padding: 0,
              display: 'block',
              width: 640*0.8,
              height: 360*0.8,
              objectFit: 'contain',
              opacity: showDescription ? 1 : 0,
              pointerEvents: showDescription ? 'auto' : 'none',
              visibility: showDescription ? 'visible' : 'hidden',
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
          {/* YouTube-style controls overlay */}
          <div
            className="absolute left-1/2 -translate-x-1/2 bottom-2 w-[92%] bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex flex-col rounded-lg"
            style={{ pointerEvents: 'none' }}
          >
            <div style={{ pointerEvents: 'auto' }}>
              {/* Progress Bar above controls */}
              <div className="w-full px-4 pt-2 pb-1">
                <div className="relative w-full h-2 bg-gray-700 rounded cursor-pointer"
                  onClick={e => {
                    if (videoRef.current) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const clickX = e.clientX - rect.left;
                      const percentage = clickX / rect.width;
                      const newTime = percentage * (videoDuration || totalDurationSeconds);
                      videoRef.current.currentTime = newTime;
                      setCurrentTime(newTime);
                    }
                  }}
                >
                  <div className="absolute top-0 left-0 h-2 bg-white rounded" style={{ width: videoDuration ? `${(currentTime / videoDuration) * 100}%` : `${(currentTime / totalDurationSeconds) * 100}%` }}></div>
                  <input type="range" min={0} max={videoDuration || totalDurationSeconds} value={currentTime} onChange={e => { const video = videoRef.current; if (video) { const newTime = Number(e.target.value); video.currentTime = newTime; setCurrentTime(newTime); } }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </div>
              </div>
              {/* Control Buttons - YouTube style, centered */}
              <div className="relative flex items-center px-4 pb-2 w-full">
                {/* Centered skip/play/skip group */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
                  {/* Skip Back Button */}
                  <button onClick={handleRewind} className={`transition-colors w-10 h-10 flex items-center justify-center bg-gray-900/80 text-white hover:bg-gray-800 focus:outline-none`} style={{ borderRadius: '6px' }}>
                    <SkipBack className="w-6 h-6 fill-white" />
                  </button>
                  {/* Play/Pause Button */}
                  <button onClick={handlePlay} className={`transition-colors w-10 h-10 flex items-center justify-center bg-gray-900/80 text-white hover:bg-gray-800 focus:outline-none`} style={{ borderRadius: '6px' }}>
                    {isPlaying ? (<Pause className="w-6 h-6 fill-white" />) : (<Play className="w-6 h-6 ml-1 fill-white" />)}
                  </button>
                  {/* Skip Forward Button */}
                  <button onClick={handleFastForward} className={`transition-colors w-10 h-10 flex items-center justify-center bg-gray-900/80 text-white hover:bg-gray-800 focus:outline-none`} style={{ borderRadius: '6px' }}>
                    <SkipForward className="w-6 h-6 fill-white" />
                  </button>
                </div>
                {/* Volume Control on the right, with horizontal slider */}
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    onClick={() => {
                      if (videoRef.current) {
                        if (!muted) {
                          setMuted(true);
                          videoRef.current.muted = true;
                          lastVolume.current = volume;
                        } else {
                          setMuted(false);
                          videoRef.current.muted = false;
                          videoRef.current.volume = lastVolume.current / 100;
                        }
                      }
                    }}
                    className={`transition-colors w-10 h-10 flex items-center justify-center bg-gray-900/80 text-white hover:bg-gray-800 focus:outline-none`} style={{ borderRadius: '6px' }}
                  >
                    {muted ? (
                      <VolumeX className="w-5 h-5 fill-white" />
                    ) : (
                      <Volume2 className="w-5 h-5 fill-white" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={e => {
                      const newVolume = Number(e.target.value);
                      setVolume(newVolume);
                      lastVolume.current = newVolume;
                      if (videoRef.current) {
                        videoRef.current.volume = newVolume / 100;
                        if (muted && newVolume > 0) {
                          setMuted(false);
                          videoRef.current.muted = false;
                        } else if (newVolume === 0) {
                          setMuted(true);
                          videoRef.current.muted = true;
                        }
                      }
                    }}
                    className={`w-24 h-2 ${muted ? 'accent-gray-400 bg-gray-500' : 'accent-white bg-gray-700'} rounded-full cursor-pointer`}
                    style={{ verticalAlign: 'middle' }}
                  />
                  <style>{`
                    input[type='range']::-webkit-slider-thumb {
                      background: ${muted ? '#9ca3af' : '#fff'};
                    }
                    input[type='range']::-moz-range-thumb {
                      background: ${muted ? '#9ca3af' : '#fff'};
                    }
                    input[type='range']::-ms-thumb {
                      background: ${muted ? '#9ca3af' : '#fff'};
                    }
                  `}</style>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Center Play/Pause Icon Animation */}
        {showCenterIcon && (
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-30" style={{ transform: 'translate(-50%, -50%)' }}>
            <div className="flex items-center justify-center w-24 h-24 rounded-full bg-black/40 animate-fadein-center">
              {showCenterIcon === 'play' ? (
                <Play className="w-16 h-16 fill-current text-white" />
              ) : (
                <Pause className="w-16 h-16 fill-current text-white" />
              )}
            </div>
          </div>
        )}
        <style>{`
          @keyframes fadein-center {
            0% { opacity: 0; transform: scale(0.5); }
            99% { opacity: 1; transform: scale(1); }
            100% { opacity: 0; transform: scale(1); }
          }
          .animate-fadein-center {
            animation: fadein-center 0.3s forwards;
          }
        `}</style>
      </div>
      {showDescription && (
        <div
          className={`text-center text-base text-white mt-4 mb-8 animate-fadein`}
          style={{ animation: 'fadein 0.5s' }}
        >
          {breakItem.description}
        </div>
      )}
    </div>
  )
}

export default VideoPlayer