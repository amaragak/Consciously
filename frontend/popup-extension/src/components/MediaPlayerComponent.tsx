import React, { useEffect, useRef, useState } from 'react';
import { X, Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { BreakActivity } from '../services/BreaksService';
import { MediaPlayerState, MediaPlayerService } from '../services/MediaPlayerService';

interface MediaPlayerComponentProps {
  selectedBreak: BreakActivity;
  mediaPlayerType: 'audio' | 'video';
  mediaPlayerState: MediaPlayerState;
  onClose: () => void;
}

const MediaPlayerComponent: React.FC<MediaPlayerComponentProps> = ({
  selectedBreak,
  mediaPlayerType,
  mediaPlayerState,
  onClose
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const volumeControlRef = useRef<HTMLDivElement>(null);

  // Initialize video player when component mounts or type changes
  useEffect(() => {
    if (mediaPlayerType === 'video' && videoRef.current && selectedBreak) {
      MediaPlayerService.playVideo(selectedBreak, videoRef.current);
    }
  }, [mediaPlayerType, selectedBreak]);

  // Close volume slider when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (volumeControlRef.current && !volumeControlRef.current.contains(event.target as Node)) {
        setShowVolumeSlider(false);
      }
    };

    if (showVolumeSlider) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showVolumeSlider]);
  return (
    <>
      <style>{`
        .volume-slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #8b5cf6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .volume-slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #8b5cf6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .volume-slider {
          outline: none;
        }
      `}</style>
      <div className="w-[475px] h-[415px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col text-white relative overflow-hidden">
      {/* Background image for video player */}
      {mediaPlayerType === 'video' && (
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDc1IiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQ3NSA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0NzUiIGhlaWdodD0iNDAwIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMF8xKSIvPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDBfbGluZWFyXzBfMSIgeDE9IjAiIHkxPSIwIiB4Mj0iNDc1IiB5Mj0iNDAwIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiMyZDViNDIiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMWY0YjJmIi8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==")'
          }}
        />
      )}
      
      {/* Close button positioned absolutely */}
      <button 
        onClick={() => {
          MediaPlayerService.stop();
          onClose();
        }}
        className="absolute top-4 right-4 text-white hover:text-gray-300 z-20"
        aria-label="Close media player"
      >
        <X size={24} />
      </button>

      {/* Video Player Screen */}
      {mediaPlayerType === 'video' ? (
        <div className="flex-1 flex flex-col relative">
          {/* Video Screen Area */}
          <div className="flex-1 relative bg-black">
            {/* Actual video element */}
            <video 
              ref={videoRef}
              className="w-full h-full object-cover"
              controls={false}
              playsInline
              poster="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDc1IiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQ3NSAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0NzUiIGhlaWdodD0iMzAwIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMF8xKSIvPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDBfbGluZWFyXzBfMSIgeDE9IjAiIHkxPSIwIiB4Mj0iNDc1IiB5Mj0iMzAwIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiMyZDViNDIiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMWY0YjJmIi8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=="
            />
            
            {/* Video overlay with title */}
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
              <div className="text-center">
                <h3 className="text-2xl font-semibold mb-2">{selectedBreak.title}</h3>
                <p className="text-sm opacity-80">Video Content</p>
              </div>
            </div>
          </div>
          
          {/* Video Controls Bar */}
          <div className="bg-black bg-opacity-80 p-3 space-y-2">
            {/* Progress bar */}
            <div className="w-full">
              <div className="flex items-center justify-between mb-2 text-sm">
                <span>{MediaPlayerService.formatTime(mediaPlayerState.currentTime)}</span>
                <span>{MediaPlayerService.formatTime(mediaPlayerState.duration)}</span>
              </div>
              <div className="bg-gray-600 rounded-full h-1 cursor-pointer"
                   onClick={(e) => {
                     const rect = e.currentTarget.getBoundingClientRect();
                     const clickX = e.clientX - rect.left;
                     const percentage = clickX / rect.width;
                     const seekTime = percentage * mediaPlayerState.duration;
                     MediaPlayerService.seekTo(seekTime);
                   }}>
                <div 
                  className="h-1 rounded-full bg-purple-500"
                  style={{ 
                    width: `${mediaPlayerState.duration > 0 ? (mediaPlayerState.currentTime / mediaPlayerState.duration) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </div>
            
            {/* Control buttons */}
            <div className="flex items-center justify-center space-x-4">
              <button 
                onClick={() => MediaPlayerService.seekTo(Math.max(0, mediaPlayerState.currentTime - 10))}
                className="text-white hover:text-gray-300 transition-colors"
                aria-label="Skip backward 10 seconds"
              >
                <SkipBack size={20} />
              </button>
              <button 
                onClick={() => {
                  if (mediaPlayerState.isPlaying) {
                    MediaPlayerService.pause();
                  } else {
                    MediaPlayerService.resume();
                  }
                }}
                className="bg-purple-600 hover:bg-purple-700 p-3 rounded-full transition-colors"
                aria-label={mediaPlayerState.isPlaying ? 'Pause' : 'Play'}
              >
                {mediaPlayerState.isPlaying ? <Pause size={24} /> : <Play size={24} />}
              </button>
              <button 
                onClick={() => MediaPlayerService.seekTo(Math.min(mediaPlayerState.duration, mediaPlayerState.currentTime + 10))}
                className="text-white hover:text-gray-300 transition-colors"
                aria-label="Skip forward 10 seconds"
              >
                <SkipForward size={20} />
              </button>
              <div className="relative" ref={volumeControlRef}>
                <button 
                  onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                  className="text-white hover:text-gray-300 transition-colors"
                  aria-label="Volume control"
                >
                  {mediaPlayerState.volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
                {showVolumeSlider && (
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-80 p-2 rounded-lg">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={mediaPlayerState.volume}
                      onChange={(e) => MediaPlayerService.setVolume(parseFloat(e.target.value))}
                      className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer volume-slider"
                      style={{
                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${mediaPlayerState.volume * 100}%, #4b5563 ${mediaPlayerState.volume * 100}%, #4b5563 100%)`
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Audio Player */
        <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-10" 
             style={{ backgroundColor: '#1e293b' }}>
          
          {/* Audio visualization */}
          <div className="w-32 h-32 bg-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xl">
            <div className="text-center">
              <div className="w-16 h-1 bg-white/30 rounded-full mb-1 mx-auto"></div>
              <div className="w-12 h-1 bg-white/50 rounded-full mb-1 mx-auto"></div>
              <div className="w-8 h-1 bg-white/70 rounded-full mx-auto"></div>
            </div>
          </div>
          
          <h3 className="text-2xl font-semibold mb-2 text-center">{selectedBreak.title}</h3>
          
          {/* Progress bar */}
          <div className="w-full max-w-md mb-6">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span>{MediaPlayerService.formatTime(mediaPlayerState.currentTime)}</span>
              <span>{MediaPlayerService.formatTime(mediaPlayerState.duration)}</span>
            </div>
            <div className="bg-gray-400 rounded-full h-1 cursor-pointer"
                 onClick={(e) => {
                   const rect = e.currentTarget.getBoundingClientRect();
                   const clickX = e.clientX - rect.left;
                   const percentage = clickX / rect.width;
                   const seekTime = percentage * mediaPlayerState.duration;
                   MediaPlayerService.seekTo(seekTime);
                 }}>
              <div 
                className="h-1 rounded-full bg-purple-500"
                style={{ 
                  width: `${mediaPlayerState.duration > 0 ? (mediaPlayerState.currentTime / mediaPlayerState.duration) * 100 : 0}%` 
                }}
              ></div>
            </div>
          </div>
          
          {/* Control buttons */}
          <div className="flex items-center justify-center space-x-6 mb-6">
            <button 
              onClick={() => MediaPlayerService.seekTo(Math.max(0, mediaPlayerState.currentTime - 10))}
              className="text-white hover:text-gray-300 transition-colors"
              aria-label="Skip backward 10 seconds"
            >
              <SkipBack size={24} />
            </button>
            <button 
              onClick={() => {
                if (mediaPlayerState.isPlaying) {
                  MediaPlayerService.pause();
                } else {
                  MediaPlayerService.resume();
                }
              }}
              className="bg-purple-600 hover:bg-purple-700 p-4 rounded-full transition-colors"
              aria-label={mediaPlayerState.isPlaying ? 'Pause' : 'Play'}
            >
              {mediaPlayerState.isPlaying ? <Pause size={28} /> : <Play size={28} />}
            </button>
            <button 
              onClick={() => MediaPlayerService.seekTo(Math.min(mediaPlayerState.duration, mediaPlayerState.currentTime + 10))}
              className="text-white hover:text-gray-300 transition-colors"
              aria-label="Skip forward 10 seconds"
            >
              <SkipForward size={24} />
            </button>
          </div>
          
          {/* Volume Control */}
          <div className="flex items-center justify-center space-x-3">
            <div className="relative" ref={volumeControlRef}>
              <button 
                onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                className="text-white hover:text-gray-300 transition-colors"
                aria-label="Volume control"
              >
                {mediaPlayerState.volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              {showVolumeSlider && (
                <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-slate-800 bg-opacity-90 p-3 rounded-lg shadow-lg">
                  <div className="flex items-center space-x-2">
                    <VolumeX size={16} className="text-gray-400" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={mediaPlayerState.volume}
                      onChange={(e) => MediaPlayerService.setVolume(parseFloat(e.target.value))}
                                             className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer volume-slider"
                      style={{
                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${mediaPlayerState.volume * 100}%, #4b5563 ${mediaPlayerState.volume * 100}%, #4b5563 100%)`
                      }}
                    />
                    <Volume2 size={16} className="text-gray-400" />
                  </div>
                  <div className="text-center text-xs text-gray-400 mt-1">
                    {Math.round(mediaPlayerState.volume * 100)}%
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default MediaPlayerComponent; 