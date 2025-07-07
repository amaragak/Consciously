import { useState, useEffect } from 'react';
import { BreaksService, BreakActivity } from '../services/BreaksService';
import { UserPreferencesService, UserPreferences } from '../services/UserPreferencesService';
import { AuthService } from '../services/AuthService';
import { MediaPlayerService } from '../services/MediaPlayerService';
import { BackgroundAudioService } from '../services/BackgroundAudioService';

export const useUserData = () => {
  const [breakLibrary, setBreakLibrary] = useState<BreakActivity[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sound-related state from preferences
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(50);
  const [activeSound, setActiveSound] = useState<string>('');
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [activeSoundIndex, setActiveSoundIndex] = useState<number>(0);
  const [expandedSoundCard, setExpandedSoundCard] = useState<number | null>(null);

  // UI preferences
  const [passiveStashing, setPassiveStashing] = useState<boolean>(false);
  const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({});

  // Simple audio player state
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);

  const loadInitialData = async () => {
    setIsLoading(true);
    
    try {
      // Load break library
      const breaksResult = await BreaksService.getAllBreaks();

      if (breaksResult.success && breaksResult.data) {
        setBreakLibrary(breaksResult.data);
      }

      // Load user preferences
      const preferencesResult = await UserPreferencesService.getUserPreferences();
      if (preferencesResult.success && preferencesResult.data) {
        setUserPreferences(preferencesResult.data);
        // Apply preferences to state
        setSoundEnabled(preferencesResult.data.soundEnabled);
        setVolume(preferencesResult.data.volume);
        setPassiveStashing(preferencesResult.data.passiveStashing);
        setExpandedSoundCard(preferencesResult.data.expandedSoundCard);
        setExpandedGroups(preferencesResult.data.expandedGroups);
      }

      // Sync with offscreen document status to get actual playing state
      // Add a small delay to ensure storage is ready
      setTimeout(async () => {
        await syncWithStoredState();
      }, 100);
      
      // Also sync again after a longer delay as backup
      setTimeout(async () => {
        await syncWithStoredState();
      }, 1000);

      // Load user name
      const name = await AuthService.getCurrentUserName();
      setUserName(name);
    } catch (error) {
      // Silent error handling
    } finally {
      setIsLoading(false);
    }
  };

  // Sync UI state from chrome storage (popup is main state manager)
  const syncWithStoredState = async () => {
    try {
      // Get active sound and mute state from chrome storage
      const result = await chrome.storage.local.get(['activeSound', 'soundMuted']);
      const storedSound = result.activeSound || '';
      const storedMuted = result.soundMuted || false;
      
      if (storedSound) {
        setActiveSound(storedSound);
        setSoundMuted(storedMuted);
      } else {
        setActiveSound('');
        setSoundMuted(false);
      }
    } catch (error) {
      setActiveSound('');
      setSoundMuted(false);
    }
  };

  // Sound management functions
  const toggleSound = async (soundName: string, soundUrl?: string): Promise<void> => {
    if (activeSound === soundName) {
      setActiveSound('');
      setSoundMuted(false);
      await BackgroundAudioService.stopBackgroundSoundscape();
      await chrome.storage.local.remove(['activeSound', 'soundMuted']);
      await UserPreferencesService.updateSoundPreferences({
        soundEnabled,
        volume,
        selectedSounds: []
      });
    } else {
      setActiveSound(soundName);
      setSoundMuted(false);
      await chrome.storage.local.set({ 
        activeSound: soundName,
        soundMuted: false 
      });
      try {
        await UserPreferencesService.updateSoundPreferences({
          soundEnabled,
          volume,
          selectedSounds: [soundName]
        });
      } catch {}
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
    setSoundMuted(newMuted);
    
    // Store the mute state in chrome storage for cross-tab sync
    await chrome.storage.local.set({ soundMuted: newMuted });
    
    if (newMuted) {
      await BackgroundAudioService.pauseBackgroundSoundscape();
    } else {
      await BackgroundAudioService.resumeBackgroundSoundscape();
    }
  };

  const clearActiveSound = async (): Promise<void> => {
    setActiveSound('');
    setSoundMuted(false);
    await BackgroundAudioService.stopBackgroundSoundscape();
    await chrome.storage.local.remove(['activeSound', 'soundMuted']);
    await UserPreferencesService.updateSoundPreferences({
      soundEnabled,
      volume,
      selectedSounds: []
    });
  };

  const handleVolumeChange = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const newVolume = Number(event.target.value);
    setVolume(newVolume);
    await BackgroundAudioService.setBackgroundSoundscapeVolume(newVolume / 100);
    await UserPreferencesService.updateSoundPreferences({
      soundEnabled,
      volume: newVolume,
      selectedSounds: activeSound ? [activeSound] : []
    });
  };

  const updatePassiveStashing = async (enabled: boolean): Promise<void> => {
    setPassiveStashing(enabled);
    
    // Save to backend
    await UserPreferencesService.updateUIPreferences({
      passiveStashing: enabled,
      expandedSoundCard,
      expandedGroups
    });
  };

  // Load data on mount
  useEffect(() => {
    loadInitialData();
    
    // Sync with stored state with multiple attempts to ensure proper sync
    const syncAttempts = [200, 800, 1500, 3000];
    
    syncAttempts.forEach((delay, index) => {
      setTimeout(async () => {
        await syncWithStoredState();
      }, delay);
    });
    
    // Listen for chrome storage changes for cross-tab sync
    const handleStorageChange = (changes: { [key: string]: any }) => {
      if (changes.activeSound) {
        console.log('🎵 Storage change detected for activeSound:', changes.activeSound);
        const newActiveSound = changes.activeSound.newValue || '';
        setActiveSound(newActiveSound);
        if (newActiveSound) {
          // Keep existing mute state when sound changes
          const currentMuted = soundMuted;
          setSoundMuted(currentMuted);
        } else {
          setSoundMuted(false);
        }
      }
      if (changes.soundMuted) {
        console.log('🎵 Storage change detected for soundMuted:', changes.soundMuted);
        const newMuted = changes.soundMuted.newValue || false;
        setSoundMuted(newMuted);
      }
    };
    
    chrome.storage.onChanged.addListener(handleStorageChange);
    
    // Cleanup listener on unmount
    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [soundMuted]); // Include soundMuted in dependencies to avoid stale closure

  // Update active sound index for animation
  useEffect(() => {
    setActiveSoundIndex(0);
  }, [activeSound]);

  return {
    // State
    breakLibrary,
    userPreferences,
    userName,
    isLoading,
    soundEnabled,
    volume,
    activeSound,
    soundMuted,
    activeSoundIndex,
    expandedSoundCard,
    passiveStashing,
    expandedGroups,
    
    // Actions
    setSoundEnabled,
    setVolume,
    setActiveSound,
    toggleSound,
    toggleSoundMute,
    clearActiveSound,
    handleVolumeChange,
    updatePassiveStashing,
    setExpandedGroups,
    loadInitialData,
    syncWithStoredState
  };
}; 