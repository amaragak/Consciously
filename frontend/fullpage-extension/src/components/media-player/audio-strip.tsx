
import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { Break as BreakType } from "../break-library/types";
import { useLightDarkMode } from '../../context/light-dark-context';

export interface AudioStripProps {
  breakItem: BreakType & { audio_url?: string };
  onPlay: () => void;
  onStop?: () => void;
  isActuallyPlaying?: boolean;
  currentPosition?: number;
  onRequestClose?: () => void;
}

const AudioStrip: React.FC<AudioStripProps> = ({
  breakItem,
  onPlay,
  onStop,
  isActuallyPlaying = false,
  currentPosition = 0,
  onRequestClose,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(isActuallyPlaying);
  const [currentTime, setCurrentTime] = useState(currentPosition);
  const [audioDuration, setAudioDuration] = useState(0);
  const [volume, setVolume] = useState(75);
  const [muted, setMuted] = useState(false);
  const lastVolume = useRef(75);
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(true);
  // Fade in on mount, fade out on prop
  useEffect(() => {
    setVisible(true);
  }, []);

  // Listen for fade-out request from parent
  useEffect(() => {
    if (!shouldRender) {
      setVisible(false);
      const timeout = setTimeout(() => {
        if (onRequestClose) onRequestClose();
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [shouldRender, onRequestClose]);

  useEffect(() => {
    setIsPlaying(isActuallyPlaying);
    if (audioRef.current) {
      if (isActuallyPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isActuallyPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const update = () => setCurrentTime(audio.currentTime);
    audio.addEventListener("timeupdate", update);
    return () => audio.removeEventListener("timeupdate", update);
  }, [audioRef.current]);

  // Update audio element volume/muted when state changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  const handlePlayPause = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
      onPlay();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const theme = useLightDarkMode();
  
  const handleClose = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    if (onStop) onStop();
    if (onRequestClose) onRequestClose();
  };

  return (
    <div
      className={`fixed left-1/2 bottom-6 z-50 w-[600px] max-w-[98vw] -translate-x-1/2 rounded-xl shadow-lg text-white flex flex-col px-4 py-2 gap-1 transition-opacity duration-200 relative ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={{ backdropFilter: "blur(8px)", background: theme.cardColor }}
    >
      {/* Close Button - Top Right */}
      <button
        onClick={handleClose}
        className="absolute top-1 right-1 p-0.5 rounded-full hover:bg-white/20 transition-colors z-10"
        aria-label="Close audio player"
      >
        <X size={14} className="text-white" />
      </button>

      {/* Progress Bar */}
      <div className="w-full flex items-center mb-1">
        <span className="text-xs opacity-70 min-w-[48px] text-right pr-2">{formatTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={audioDuration || 1}
          value={currentTime}
          onChange={handleProgressChange}
          className="flex-1 accent-white h-1 mx-2"
        />
        <span className="text-xs opacity-70 min-w-[48px] text-left pl-2">{audioDuration ? formatTime(audioDuration) : "--:--"}</span>
      </div>
      {/* Controls Row: 3-column flex */}
      <div className="w-full flex items-center gap-3">
        {/* Left: Break Name */}
        <span className="font-bold truncate max-w-[220px] text-lg text-left flex-1">{breakItem.title}</span>
        {/* Center: Controls */}
        <div className="flex items-center gap-3 justify-center flex-1">
          <button
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 10, 0);
              }
            }}
            className="rounded-full bg-white/10 hover:bg-white/20 p-1 transition-colors flex items-center justify-center"
            aria-label="Skip Back 10s"
          >
            <SkipBack className="w-4 h-4 fill-white" />
          </button>
          <button
            onClick={handlePlayPause}
            className="rounded-full bg-white/10 hover:bg-white/20 p-2 transition-colors flex items-center justify-center"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying
              ? <Pause className="w-6 h-6 fill-white" />
              : <Play className="w-6 h-6 fill-white" />}
          </button>
          <button
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.currentTime = Math.min(audioRef.current.currentTime + 10, audioDuration || audioRef.current.duration || 0);
              }
            }}
            className="rounded-full bg-white/10 hover:bg-white/20 p-1 transition-colors flex items-center justify-center"
            aria-label="Skip Forward 10s"
          >
            <SkipForward className="w-4 h-4 fill-white" />
          </button>
        </div>
        {/* Right: Volume Control */}
        <div className="flex items-center gap-2 justify-end flex-1">
          <button
            onClick={() => {
              if (audioRef.current) {
                if (!muted) {
                  setMuted(true);
                  audioRef.current.muted = true;
                  lastVolume.current = volume;
                } else {
                  setMuted(false);
                  audioRef.current.muted = false;
                  audioRef.current.volume = lastVolume.current / 100;
                }
              }
            }}
            className="transition-colors w-8 h-8 flex items-center justify-center bg-black/30 text-white hover:bg-black/50 focus:outline-none rounded-full"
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
              if (audioRef.current) {
                audioRef.current.volume = newVolume / 100;
                if (muted && newVolume > 0) {
                  setMuted(false);
                  audioRef.current.muted = false;
                } else if (newVolume === 0) {
                  setMuted(true);
                  audioRef.current.muted = true;
                }
              }
            }}
            className={`w-24 h-2 ${muted ? 'accent-gray-400 bg-gray-500' : 'accent-white bg-gray-700'} rounded-full cursor-pointer`}
            style={{ verticalAlign: 'middle' }}
          />
        </div>
      </div>
      <audio
        ref={audioRef}
        src={breakItem.audio_url || `${import.meta.env.VITE_MEDIA_URL}/audio/paradise.mp3`}
        onLoadedData={() => {
          if (audioRef.current) {
            setAudioDuration(audioRef.current.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          if (onStop) onStop();
        }}
      />
    </div>
  );
};

export default AudioStrip; 