import React from 'react';
import { Menu } from '../ui/menu';
import SoundscapesMenu from './soundscapes-menu';
import { useUserDataContext } from '../../context/user-data-context';

interface SoundscapesPopupProps {
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function SoundscapesPopup({
  buttonRef,
}: SoundscapesPopupProps) {
  const userData = useUserDataContext();

  return (
    <Menu
      id="soundscapes"
      title="Ambient Sounds"
      content={
        <SoundscapesMenu
          soundEnabled={userData.soundEnabled}
          activeSound={userData.activeSound}
          onToggleSound={userData.toggleSound}
          onToggleSoundEnabled={userData.toggleSoundMute}
          onClearActiveSound={userData.clearActiveSound}
        />
      }
      position="bottom-left"
      buttonRef={buttonRef}
      fixedHeight={true}
      customWidth="480px"
    />
  );
} 