import React from 'react';
import { Menu } from '../ui/menu';
import SoundscapesMenu from './soundscapes-menu';
import { useUserDataContext } from '../../context/user-data-context';

interface SoundscapesPopupProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function SoundscapesPopup({
  isOpen,
  onClose,
  buttonRef,
}: SoundscapesPopupProps) {
  const userData = useUserDataContext();

  return (
    <Menu 
      isOpen={isOpen} 
      onClose={onClose}
      title="Ambient Sounds"
      content={
        <SoundscapesMenu
          isOpen={isOpen}
          onClose={onClose}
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