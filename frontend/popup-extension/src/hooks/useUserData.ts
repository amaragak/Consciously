import { useState, useEffect } from 'react';
import { BreaksService, BreakActivity } from '../services/BreaksService';
import { UserPreferencesService, UserPreferences } from '../services/UserPreferencesService';
import { AuthService } from '../services/AuthService';
import { MediaPlayerService } from '../services/MediaPlayerService';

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

  const loadInitialData = async () => {
    setIsLoading(true);
    
    try {
      // Load break library
      const breaksResult = await BreaksService.getAllBreaks();
      console.log('breaksResult', breaksResult);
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
        setActiveSound(preferencesResult.data.selectedSounds[0] || '');
        setPassiveStashing(preferencesResult.data.passiveStashing);
        setExpandedSoundCard(preferencesResult.data.expandedSoundCard);
        setExpandedGroups(preferencesResult.data.expandedGroups);
      }

      // Load user name
      const name = await AuthService.getCurrentUserName();
      setUserName(name);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Sound management functions
  const toggleSound = async (soundName: string): Promise<void> => {
    if (activeSound === soundName) {
      // Turn off if same sound is clicked
      setActiveSound('');
      MediaPlayerService.stop();
    } else {
      // Turn on new sound (turns off previous)
      setActiveSound(soundName);
      setSoundMuted(false);
      
      // Create a mock break activity for the soundscape
      const soundscapeBreak: BreakActivity = {
        breakId: `soundscape-${soundName.toLowerCase()}`,
        title: `${soundName} Soundscape`,
        description: `Ambient ${soundName.toLowerCase()} sounds`,
        duration: 30, // 30 minutes default
        type: 'audio',
        breakType: 'Mindfulness',
        category: 'Ambient',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Play the soundscape using MediaPlayerService
      await MediaPlayerService.playAudio(soundscapeBreak);
    }
  };

  const toggleSoundMute = (): void => {
    setSoundMuted(prev => {
      const newMuted = !prev;
      if (newMuted) {
        MediaPlayerService.pause();
      } else {
        MediaPlayerService.resume();
      }
      return newMuted;
    });
  };

  const handleVolumeChange = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const newVolume = Number(event.target.value);
    setVolume(newVolume);
    
    // Save to backend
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
  }, []);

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
    handleVolumeChange,
    updatePassiveStashing,
    setExpandedGroups,
    loadInitialData
  };
}; 