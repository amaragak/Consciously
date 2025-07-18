import React, { useRef, useCallback } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import SoundscapesPopup from './SoundscapesPopup';
import { Volume2, VolumeX } from 'lucide-react';
import { useSoundscape } from '@/hooks/useSoundscape';

const SoundscapesButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const soundscape = useSoundscape();
  
  const handleMuteClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    soundscape.toggleSoundMute();
  }, [soundscape]);

  const handleMuteMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
  }, []);

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="soundscapes"
        icon={
          <div className="flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
            <span className={`text-sm font-medium truncate max-w-24 ${!soundscape.activeSound ? 'hidden' : ''}`}>
              {soundscape.activeSound}
            </span>
            <button
              onClick={handleMuteClick}
              onMouseDown={handleMuteMouseDown}
              className={`p-1 rounded-lg hover:bg-white/20 transition-colors ${!soundscape.activeSound ? 'hidden' : ''}`}
            >
              {soundscape.soundMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>
        }
        tooltip="Soundscapes"
        tooltipPosition="top"
        className="p-4"
      />
      <SoundscapesPopup buttonRef={ref} />
    </>
  );
};

export default SoundscapesButton; 