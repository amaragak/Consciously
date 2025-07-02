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
      // Get active sound from chrome storage
      const result = await chrome.storage.local.get(['activeSound']);
      const storedSound = result.activeSound || '';
      
      if (storedSound) {
        setActiveSound(storedSound);
        setSoundMuted(false);
      } else {
        setActiveSound('');
      }
    } catch (error) {
      setActiveSound('');
    }
  };

  // Sound management functions
  const toggleSound = async (soundName: string, soundUrl?: string): Promise<void> => {
    if (activeSound === soundName) {
      // Turn off if same sound is clicked
      setActiveSound('');
      
      // Stop current audio
      if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
        setAudioPlayer(null);
      }
      
      // Clear from chrome storage
      await chrome.storage.local.remove(['activeSound']);
      
      // Save to preferences
      await UserPreferencesService.updateSoundPreferences({
        soundEnabled,
        volume,
        selectedSounds: []
      });
    } else {
      // Turn on new sound (turns off previous)
      // First, stop any currently playing sound
      if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
      }
      
      setActiveSound(soundName);
      setSoundMuted(false);
      
      // Save to chrome storage IMMEDIATELY
      await chrome.storage.local.set({ activeSound: soundName });
      
      // Save to preferences
      try {
        await UserPreferencesService.updateSoundPreferences({
          soundEnabled,
          volume,
          selectedSounds: [soundName]
        });
      } catch (prefError) {
        // Continue anyway - chrome storage is the primary source
      }
      
      // Determine the audio URL
      let audioUrl: string;
      if (soundUrl) {
        // Use the provided custom URL
        audioUrl = soundUrl;
        console.log('🎵 Using custom URL:', audioUrl);
      } else {
        // Generate the soundscape URL using the original logic
        const baseUrl = import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';
        const soundscapeType = determineSoundscapeType(soundName);
        audioUrl = `${baseUrl}/audio/soundscapes/${soundscapeType}/${soundscapeType}3.mp3`;
        console.log('🎵 Generated URL:', audioUrl, 'for sound:', soundName, 'type:', soundscapeType);
      }
      
      try {
        console.log('🎵 Creating new audio player for:', audioUrl);
        
        // Create new audio element
        const newAudio = new Audio(audioUrl);
        newAudio.loop = true;
        newAudio.volume = volume / 100;
        
        // Set up event listeners
        newAudio.addEventListener('play', () => {
          console.log('🎵 Audio started playing');
        });
        
        newAudio.addEventListener('error', (e) => {
          console.error('🎵 Audio error:', e);
          console.error('🎵 Failed to load audio from:', audioUrl);
        });
        
        newAudio.addEventListener('loadstart', () => {
          console.log('🎵 Audio load started');
        });
        
        newAudio.addEventListener('canplay', () => {
          console.log('🎵 Audio can play');
        });
        
        // Start playback
        console.log('🎵 Starting audio playback...');
        await newAudio.play();
        console.log('🎵 Audio playback started successfully');
        
        // Store the audio player
        setAudioPlayer(newAudio);
        
      } catch (error) {
        console.error('🎵 Error playing audio:', error);
        console.error('🎵 Audio URL that failed:', audioUrl);
        // Audio failed but keep UI state since it's saved
      }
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

  const toggleSoundMute = (): void => {
    setSoundMuted(prev => {
      const newMuted = !prev;
      if (audioPlayer) {
        if (newMuted) {
          audioPlayer.pause();
        } else {
          audioPlayer.play().catch(console.error);
        }
      }
      return newMuted;
    });
  };

  const clearActiveSound = async (): Promise<void> => {
    setActiveSound('');
    
    // Stop current audio
    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
      setAudioPlayer(null);
    }
    
    // Clear from chrome storage
    await chrome.storage.local.remove(['activeSound']);
    
    // Save to preferences
    await UserPreferencesService.updateSoundPreferences({
      soundEnabled,
      volume,
      selectedSounds: []
    });
  };

  const handleVolumeChange = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const newVolume = Number(event.target.value);
    setVolume(newVolume);
    
    // Update audio player volume
    if (audioPlayer) {
      audioPlayer.volume = newVolume / 100;
    }
    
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
    
    // Sync with stored state with multiple attempts to ensure proper sync
    const syncAttempts = [200, 800, 1500, 3000];
    
    syncAttempts.forEach((delay, index) => {
      setTimeout(async () => {
        await syncWithStoredState();
      }, delay);
    });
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
    clearActiveSound,
    handleVolumeChange,
    updatePassiveStashing,
    setExpandedGroups,
    loadInitialData,
    syncWithStoredState
  };
}; 