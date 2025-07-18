import { useEffect } from 'react';
import { BackgroundAudioService } from '../services/BackgroundAudioService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setActiveSound, setActiveSoundIndex, setSoundMuted } from '@/store/slices/soundscapeSlice';

export const useSoundscape = () => {
  const dispatch = useAppDispatch();
  const activeSound = useAppSelector(state => state.soundscape.activeSound);
  const soundMuted = useAppSelector(state => state.soundscape.soundMuted);
  const activeSoundIndex = useAppSelector(state => state.soundscape.activeSoundIndex);

  const volume = 100;

  // Sound management functions
  const toggleSound = async (soundName: string, soundUrl?: string): Promise<void> => {
    if (activeSound === soundName) {
      dispatch(setActiveSound(''));
      dispatch(setSoundMuted(false));
      await BackgroundAudioService.stopBackgroundSoundscape();
    } else {
      dispatch(setActiveSound(soundName));
      dispatch(setSoundMuted(false));
      let audioUrl: string;
      if (soundUrl) {
        audioUrl = soundUrl.trim();
        if (!audioUrl.startsWith('http')) {
          const baseUrl = import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';
          audioUrl = `${baseUrl}${audioUrl.startsWith('/') ? '' : '/'}${audioUrl}`;
        }
      } else {
        const baseUrl = import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';
        const soundscapeType = determineSoundscapeType(soundName);
        audioUrl = `${baseUrl}/audio/soundscapes/${soundscapeType}/${soundscapeType}3.mp3`;
      }
      await BackgroundAudioService.playBackgroundSoundscape(audioUrl, volume / 100);
    }
  };

  // Helper function to determine soundscape type
  const determineSoundscapeType = (soundName: string): string => {
    const lowerName = soundName.toLowerCase();
    
    if (lowerName.includes('rain')) return 'rain';
    if (lowerName.includes('forest')) return 'forest';
    if (lowerName.includes('ocean') || lowerName.includes('sea')) return 'ocean';
    if (lowerName.includes('campfire') || lowerName.includes('fire')) return 'fire';
    if (lowerName.includes('wind')) return 'wind';
    if (lowerName.includes('bird')) return 'birds';
    if (lowerName.includes('stream') || lowerName.includes('water')) return 'stream';
    
    // Default to rain if no specific type found
    return 'rain';
  };

  const toggleSoundMute = async (): Promise<void> => {
    const newMuted = !soundMuted;
    dispatch(setSoundMuted(newMuted));
    
    // Store the mute state in chrome storage for cross-tab sync
    await chrome.storage.local.set({ soundMuted: newMuted });
    
    if (newMuted) {
      await BackgroundAudioService.pauseBackgroundSoundscape();
    } else {
      await BackgroundAudioService.resumeBackgroundSoundscape();
    }
  };

  const clearActiveSound = async (): Promise<void> => {
    dispatch(setActiveSound(''));
    dispatch(setSoundMuted(false));
    await BackgroundAudioService.stopBackgroundSoundscape();
  };

  // Update active sound index for animation - only when activeSound changes
  useEffect(() => {
    if (activeSound) {
      dispatch(setActiveSoundIndex(0));
    }
  }, [activeSound, dispatch]);
  
  return {
    volume,
    activeSound,
    soundMuted,
    activeSoundIndex,
    
    // Actions
    setActiveSound,
    toggleSound,
    toggleSoundMute,
    clearActiveSound
  };
}; 