import React, { useState, useEffect, useRef } from "react"
import { Play, Pause, Volume2, Square, X } from "lucide-react"
import { Break as BreakType } from "../break-library/break-library"
import { useLightDarkMode } from "../../context/light-dark-context"
import { BreakStatsService } from "../../services/BreakStatsService"
import { useSessionTracking } from "../../hooks/use-session-tracking"
import { useAppSelector } from '@/store/hooks'

export interface AudioPlayerProps {
  breakItem: BreakType & { audio_url?: string }
  onPlay: () => void
  onMinimize?: () => void
  onPlaybackEvent?: (event: string, position: number) => void
  onStop?: () => void
  currentPosition?: number
  isActuallyPlaying?: boolean
  mini?: boolean
  onDirectMediaPlay?: (breakItem: BreakType, mediaType: 'audio' | 'video') => void
  // breakGoal?: number // Break goal in minutes
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ 
  breakItem, 
  onPlay, 
  onMinimize, 
  onStop,
  currentPosition = 0,
  isActuallyPlaying = false,
  mini = false,
  onDirectMediaPlay,
  // breakGoal = 90 // Default to 90 minutes if not provided
}) => {
  const theme = useLightDarkMode();
  const breakStatsService = BreakStatsService.getInstance();
  const { startBreakSession, completeSession, interruptSession } = useSessionTracking();
  
  // Debug: Log the break item to see what audio URL is available
  console.log('Audio Player - Break Item:', breakItem);
  console.log('Audio Player - Audio URL:', breakItem.audio_url);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [volume, setVolume] = useState(60)
  const [isPlaying, setIsPlaying] = useState(isActuallyPlaying)
  const [animationFrame, setAnimationFrame] = useState(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [audioDuration, setAudioDuration] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)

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
  const breakGoal = useAppSelector(state => state.break.breakGoal);
    
  // Update playing state when prop changes and handle audio playback
  useEffect(() => {
    setIsPlaying(isActuallyPlaying)
    
    // Start or pause audio based on the actual playing state
    if (audioRef.current) {
      if (isActuallyPlaying) {
        audioRef.current.play().catch(error => {
          console.error('Failed to play audio:', error);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isActuallyPlaying])

  // Animation loop for dynamic waveform
  useEffect(() => {
    let frameId: number
    
    if (isPlaying) {
      const animate = () => {
        setAnimationFrame(prev => prev + 1)
        frameId = requestAnimationFrame(animate)
      }
      frameId = requestAnimationFrame(animate)
    }
    
    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId)
      }
    }
  }, [isPlaying])

  // Add effect to update currentTime from audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const update = () => setCurrentTime(audio.currentTime);
    audio.addEventListener('timeupdate', update);
    return () => audio.removeEventListener('timeupdate', update);
  }, [audioRef.current]);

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

  // Fast forward 10s
  const handleFastForward = () => {
    const audio = audioRef.current;
    if (audio) {
      const maxTime = audioDuration || totalDurationSeconds;
      audio.currentTime = Math.min(audio.currentTime + 10, maxTime);
    }
  };
  
  // Rewind 10s
  const handleRewind = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = Math.max(audio.currentTime - 10, 0);
    }
  };
  
  // Stop
  const handleStop = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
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
        
        startBreakSession(breakGoal, mappedBreakType, 'audio');
        
        onPlay();
        setHasStarted(true);
        setSessionStartTime(new Date());
        setSessionId(`audio_${Date.now()}`);
        
        // Call onDirectMediaPlay if provided
        if (onDirectMediaPlay) {
          onDirectMediaPlay(breakItem, 'audio');
        }
      } else {
        // Resuming from pause
        if (pauseStartTime) {
          const pauseDuration = Math.floor((Date.now() - pauseStartTime.getTime()) / 1000);
          setTotalPauseTime(prev => prev + pauseDuration);
          setPauseStartTime(null);
        }
      }

      // Play the audio
      if (audioRef.current) {
        audioRef.current.play().catch(err => console.error('Audio play() failed:', err));
      }
    } else {
      // Pause
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      // Track pause start
      setPauseStartTime(new Date());
    }
  }

  // Handle volume change
  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume)
    // Update the audio volume if playing
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progressPercentage = totalDurationSeconds > 0 ? (currentTimeSeconds / totalDurationSeconds) * 100 : 0

  if (mini) {
    // Mini player UI
    return (
      <div className={`flex items-center gap-2 p-2 w-full ${!theme.light ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}>
        <button 
          onClick={handlePlay} 
          className={`rounded-full p-2 transition-colors ${
            !theme.light 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-700'
          }`}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <span className={`font-medium truncate max-w-[90px] ${!theme.light ? 'text-white' : 'text-gray-900'}`}>
          {breakItem.title}
        </span>
        <span className={`text-xs ${!theme.light ? 'text-gray-400' : 'text-gray-500'}`}>
          {formatTime(currentTime)} / {audioDuration ? formatTime(audioDuration) : formatTime(totalDurationSeconds)}
        </span>
        <input
          type="range"
          min={0}
          max={audioDuration || totalDurationSeconds}
          value={currentTime}
          onChange={e => {
            const audio = audioRef.current;
            if (audio) {
              const newTime = Number(e.target.value);
              audio.currentTime = newTime;
              setCurrentTime(newTime);
            }
          }}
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
    <div className={`max-w-md mx-auto rounded-2xl shadow-lg p-8 relative ${
      !theme.light ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
    }`}>
      {/* X Close Button */}
      <button
        onClick={handleStop}
        className="absolute top-4 right-4 z-20 bg-black/60 hover:bg-black/80 text-white rounded-full p-2"
        title="Close"
      >
        <X className="w-5 h-5" />
      </button>
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={breakItem.audio_url || `${import.meta.env.VITE_MEDIA_URL}/audio/paradise.mp3`}
        loop
        onLoadedData={() => {
          if (audioRef.current) {
            audioRef.current.volume = volume / 100;
            // Set duration when audio metadata is loaded
            const duration = audioRef.current.duration;
            if (duration && duration > 0) {
              setAudioDuration(duration);
            }
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onDurationChange={() => {
          if (audioRef.current) {
            const duration = audioRef.current.duration;
            if (duration && duration > 0) {
              setAudioDuration(duration);
            }
          }
        }}
        onError={(e) => {
          console.error('Audio playback error:', e);
          if (audioRef.current && !breakItem.audio_url) {
            audioRef.current.src = `${import.meta.env.VITE_MEDIA_URL}/audio/paradise.mp3`;
          }
        }}
      />
      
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

      {/* Header Section - with proper spacing to avoid button overlap */}
      <div className="text-center mb-8 pt-8">
        <h1 className={`text-3xl font-bold mb-2 ${!theme.light ? 'text-white' : 'text-gray-900'}`} style={{ fontFamily: 'Poppins, sans-serif' }}>
          {breakItem.title}
        </h1>
        <p className={`text-lg ${!theme.light ? 'text-gray-300' : 'text-gray-500'}`}>
          Follow along with the audio
        </p>
      </div>

      {/* Waveform Section */}
      <div className={`rounded-2xl p-6 mb-8 ${
        !theme.light ? 'bg-gray-700' : 'bg-gray-50'
      }`}>
        <div className="flex items-end justify-center space-x-1 h-24" style={{ perspective: '1000px' }}>
          {/* Dynamic 3D waveform bars */}
          {[20, 35, 25, 45, 30, 55, 25, 65, 40, 30, 50, 35, 70, 45, 25, 60, 35, 45, 30, 55, 25, 40, 35, 65, 30, 45, 25, 55, 35].map((baseHeight, index) => {
            const time = animationFrame * 0.1
            const dynamicHeight = isPlaying 
              ? Math.max(10, baseHeight + Math.sin(time + index * 0.5) * 20)
              : baseHeight
            const rotationY = isPlaying 
              ? Math.sin(time * 0.3 + index * 0.2) * 8 
              : 0
            const verticalMovement = isPlaying 
              ? Math.sin(time * 0.4 + index * 0.3) * 8 
              : 0
            
            return (
              <div
                key={index}
                className="rounded-sm transition-all duration-100 transform-gpu"
                style={{
                  width: '5px',
                  height: `${dynamicHeight}%`,
                  minHeight: '8px',
                  transformStyle: 'preserve-3d',
                  transform: `translateY(${verticalMovement}px) rotateY(${rotationY}deg) rotateX(${isPlaying ? Math.sin(time + index) * 3 : 0}deg) scaleZ(${isPlaying ? 1.3 : 1})`,
                  boxShadow: isPlaying 
                    ? `0 ${4 + Math.sin(time + index) * 2}px ${8 + Math.sin(time + index) * 4}px rgba(${Math.sin(time + index) * 127 + 127}, ${Math.cos(time + index) * 127 + 127}, ${Math.sin(time + index * 2) * 127 + 127}, 0.4)` 
                    : '0 2px 4px rgba(37, 99, 235, 0.1)',
                  background: isPlaying 
                    ? `linear-gradient(${45 + Math.sin(time + index) * 60}deg, 
                        hsl(${(time * 20 + index * 15) % 360}, 70%, 60%), 
                        hsl(${(time * 25 + index * 20 + 60) % 360}, 80%, 65%), 
                        hsl(${(time * 30 + index * 25 + 120) % 360}, 75%, 70%))` 
                    : `hsl(${(index * 12) % 360}, 60%, 55%)`,
                  filter: isPlaying ? `saturate(1.5) brightness(1.1)` : 'none'
                }}
              />
            )
          })}
        </div>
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
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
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
            if (audioRef.current) {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const percentage = clickX / rect.width;
              const newTime = percentage * (audioDuration || totalDurationSeconds);
              audioRef.current.currentTime = newTime;
              setCurrentTime(newTime);
            }
          }}>
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                !theme.light ? 'bg-blue-400' : 'bg-black'
              }`}
              style={{ 
                width: audioDuration 
                  ? `${(currentTime / audioDuration) * 100}%` 
                  : `${(currentTime / totalDurationSeconds) * 100}%` 
              }}
            ></div>
            <input
              type="range"
              min="0"
              max={audioDuration || totalDurationSeconds}
              value={currentTime}
              onChange={(e) => {
                const audio = audioRef.current;
                if (audio) {
                  const newTime = Number(e.target.value);
                  audio.currentTime = newTime;
                  setCurrentTime(newTime);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div 
              className={`absolute top-1/2 transform -translate-y-1/2 w-4 h-4 rounded-full shadow-md pointer-events-none ${
                !theme.light ? 'bg-blue-400' : 'bg-black'
              }`}
              style={{ 
                left: audioDuration 
                  ? `${(currentTime / audioDuration) * 100}%` 
                  : `${(currentTime / totalDurationSeconds) * 100}%`, 
                marginLeft: '-8px' 
              }}
            ></div>
          </div>
          <span className={`text-sm font-medium ${!theme.light ? 'text-gray-300' : 'text-gray-600'}`}>
            {audioDuration ? formatTime(audioDuration) : formatTime(totalDurationSeconds)}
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
              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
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

export default AudioPlayer
