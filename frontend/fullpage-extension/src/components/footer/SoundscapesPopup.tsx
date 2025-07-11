import React from 'react';
import { Menu } from '../ui/menu';
import SoundscapesMenu from './soundscapes-menu';
import { useSoundscape } from '@/hooks/useSoundscape';

interface SoundscapesPopupProps {
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function SoundscapesPopup({
  buttonRef,
}: SoundscapesPopupProps) {
  const soundscape = useSoundscape();

  return (
    <Menu
      id="soundscapes"
      title="Ambient Sounds"
      content={
        <SoundscapesMenu
          activeSound={soundscape.activeSound}
          onToggleSound={soundscape.toggleSound}
          onToggleSoundEnabled={soundscape.toggleSoundMute}
          onClearActiveSound={soundscape.clearActiveSound}
        />
      }
      position="bottom-left"
      buttonRef={buttonRef}
      fixedHeight={true}
      customWidth="480px"
    />
  );
} 