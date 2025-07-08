import React, { useState, useEffect, useRef } from "react"
import { Play, Pause, Volume2, Square, X } from "lucide-react"
import { Break as BreakType } from "../break-library/break-library"

export interface AudioPlayerProps {
  breakItem: BreakType & { audio_url?: string }
  onPlay: () => void
  onMinimize?: () => void
  onPlaybackEvent?: (event: string, position: number) => void
  onStop?: () => void
  currentPosition?: number
  isActuallyPlaying?: boolean
  mini?: boolean
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ 
  breakItem, 
  onPlay, 
  onMinimize, 
  onStop,
  currentPosition = 0,
  isActuallyPlaying = false,
  mini = false
}) => {
  // Debug: Log the break item to see what audio URL is available
  console.log('Audio Player - Break Item:', breakItem);
  console.log('Audio Player - Audio URL:', breakItem.audio_url);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [volume, setVolume] = useState(60)
  const [isPlaying, setIsPlaying] = useState(isActuallyPlaying)
  const [animationFrame, setAnimationFrame] = useState(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [currentTime, setCurrentTime] = useState(0)

  const totalDurationSeconds = breakItem.duration * 60
  const currentTimeSeconds = Math.min(currentPosition, totalDurationSeconds)
  const remainingSeconds = Math.max(0, totalDurationSeconds - currentTimeSeconds)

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

  // Fast forward 10s
  const handleFastForward = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = Math.min(audio.currentTime + 10, totalDurationSeconds);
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
    if (onStop) onStop();
  };
  // Snooze (pause)
  const handleSnooze = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
  };

  const handlePlay = () => {
    if (!isPlaying) {
      // Only trigger the onPlay callback (energy prompt) - don't start audio yet
      onPlay()
    } else {
      // Handle pause
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  }

  const handleSeek = (newPosition: number) => {
    const seekPosition = Math.max(0, Math.min(newPosition, totalDurationSeconds))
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
      <div className="flex items-center gap-2 p-2 w-full">
        <button onClick={isPlaying ? handlePlay : onPlay} className="bg-indigo-100 hover:bg-indigo-200 rounded-full p-2">
          {isPlaying ? <Pause className="w-5 h-5 text-indigo-700" /> : <Play className="w-5 h-5 text-indigo-700" />}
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
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8 relative">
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
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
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
          className="absolute top-4 left-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
          title="Minimize"
        >
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
      )}

      {/* Header Section */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {breakItem.title}
        </h1>
        <p className="text-gray-500 text-lg">
          Follow along with the audio
        </p>
      </div>

      {/* Waveform Section */}
      <div className="bg-gray-50 rounded-2xl p-6 mb-8">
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
              className="hover:bg-gray-100 rounded-full p-2 transition-colors"
            >
              <Volume2 className="w-5 h-5 text-gray-600" />
            </button>
            
            {/* Enhanced Vertical Volume Slider */}
            {showVolumeSlider && (
              <div className="absolute left-1/2 transform -translate-x-1/2 bottom-full mb-3 bg-white rounded-2xl shadow-xl p-4 z-20 border border-gray-100">
                {/* Volume Level Display */}
                <div className="text-center mb-3">
                  <span className="text-sm font-semibold text-gray-700">{Math.round(volume)}</span>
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
          <span className="text-sm font-medium text-gray-600">{formatTime(currentTime)}</span>
          <div className="flex-1 bg-gray-200 rounded-full h-2 relative">
            <div 
              className="bg-black h-2 rounded-full transition-all duration-300" 
              style={{ width: `${(currentTime / totalDurationSeconds) * 100}%` }}
            ></div>
            <input
              type="range"
              min="0"
              max={totalDurationSeconds}
              value={currentTime}
              onChange={(e) => {
                const audio = audioRef.current;
                if (audio) audio.currentTime = Number(e.target.value);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div 
              className="absolute top-1/2 transform -translate-y-1/2 w-4 h-4 bg-black rounded-full shadow-md pointer-events-none"
              style={{ left: `${(currentTime / totalDurationSeconds) * 100}%`, marginLeft: '-8px' }}
            ></div>
          </div>
          <span className="text-sm font-medium text-gray-600">-{formatTime(totalDurationSeconds - currentTime)}</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center space-x-4">
        {/* -10 Button */}
        <button 
          onClick={handleRewind}
          className="bg-gray-100 hover:bg-gray-200 transition-colors rounded-full w-12 h-12 flex items-center justify-center"
        >
          <span className="text-sm font-semibold text-gray-700">-10</span>
        </button>

        {/* Stop Button */}
        <button 
          onClick={handleStop}
          className="bg-gray-100 hover:bg-gray-200 transition-colors rounded-full w-12 h-12 flex items-center justify-center"
        >
          <Square className="w-5 h-5 text-gray-700 fill-current" />
        </button>

        {/* Play Button */}
        <button 
          onClick={handlePlay}
          className="bg-black hover:bg-gray-800 transition-colors rounded-full w-14 h-14 flex items-center justify-center"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 text-white fill-current" />
          ) : (
            <Play className="w-6 h-6 text-white fill-current ml-1" />
          )}
        </button>

        {/* +10 Button */}
        <button 
          onClick={handleFastForward}
          className="bg-gray-100 hover:bg-gray-200 transition-colors rounded-full w-12 h-12 flex items-center justify-center"
        >
          <span className="text-sm font-semibold text-gray-700">+10</span>
        </button>

        {/* Sleep/Snooze Button */}
        <button onClick={handleSnooze} className="bg-gray-100 hover:bg-gray-200 transition-colors rounded-full w-12 h-12 flex items-center justify-center">
          <span className="text-lg font-bold text-gray-700">Z</span>
        </button>
      </div>
    </div>
  )
}

export default AudioPlayer
