import { useState, useEffect } from 'react';
import { MediaPlayerService, MediaPlayerState } from '../services/MediaPlayerService';
import { BreakActivity } from '../services/BreaksService';

type MediaPlayerType = 'audio' | 'video' | null;

export const useMediaPlayer = () => {
  const [showMediaPlayer, setShowMediaPlayer] = useState<boolean>(false);
  const [mediaPlayerType, setMediaPlayerType] = useState<MediaPlayerType>(null);
  const [mediaPlayerState, setMediaPlayerState] = useState<MediaPlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isLoading: false
  });

  const startMediaPlayer = async (type: 'audio' | 'video', selectedBreak: BreakActivity | null): Promise<void> => {
    if (!selectedBreak) return;
    
    setMediaPlayerType(type);
    setShowMediaPlayer(true);
    
    // Initialize media service - video will be handled by the component
    if (type === 'audio') {
      await MediaPlayerService.playAudio(selectedBreak);
    }
    // Video playback is handled in MediaPlayerComponent useEffect
  };

  const closeMediaPlayer = () => {
    setShowMediaPlayer(false);
    setMediaPlayerType(null);
  };

  // Initialize media player and set up listener
  useEffect(() => {
    MediaPlayerService.initialize();
    MediaPlayerService.addStateListener(setMediaPlayerState);

    // Cleanup on unmount
    return () => {
      MediaPlayerService.removeStateListener(setMediaPlayerState);
    };
  }, []);

  return {
    // State
    showMediaPlayer,
    mediaPlayerType,
    mediaPlayerState,
    
    // Actions
    startMediaPlayer,
    closeMediaPlayer,
    setShowMediaPlayer,
    setMediaPlayerType
  };
}; 