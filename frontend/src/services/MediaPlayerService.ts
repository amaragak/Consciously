// Service for Media Player operations
// Handles audio and video playback for break activities

import { BreakActivity } from './BreaksService';

interface MediaPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLoading: boolean;
  error?: string;
}

interface PlaybackSession {
  breakActivity: BreakActivity;
  startTime: string;
  endTime?: string;
  completed: boolean;
}

export class MediaPlayerService {
  private static currentAudio: HTMLAudioElement | null = null;
  private static currentVideo: HTMLVideoElement | null = null;
  private static currentSession: PlaybackSession | null = null;
  private static stateListeners: ((state: MediaPlayerState) => void)[] = [];

  // Initialize media player
  static initialize(): void {
    // Clean up any existing media
    this.cleanup();
  }

  // Play audio for a break activity
  static async playAudio(breakActivity: BreakActivity): Promise<{ success: boolean; error?: string }> {
    try {
      this.cleanup();

      // Create new audio element
      this.currentAudio = new Audio();
      
      // Set audio source - use audioUrl from backend or fallback to generated URL
      const audioUrl = breakActivity.audioUrl || this.generateMediaUrl(breakActivity, 'audio');
      this.currentAudio.src = audioUrl;
      
      // Set up event listeners
      this.setupAudioListeners();
      
      // Start playback session
      this.currentSession = {
        breakActivity,
        startTime: new Date().toISOString(),
        completed: false
      };

      // Load and play
      await this.currentAudio.load();
      await this.currentAudio.play();

      this.notifyStateChange();
      return { success: true };
    } catch (error: any) {
      console.error('Error playing audio:', error);
      return { success: false, error: error.message };
    }
  }

  // Play video for a break activity
  static async playVideo(breakActivity: BreakActivity, videoElement: HTMLVideoElement): Promise<{ success: boolean; error?: string }> {
    try {
      this.cleanup();

      // Use provided video element
      this.currentVideo = videoElement;
      
      // Set video source - use videoUrl from backend or fallback to generated URL
      const videoUrl = breakActivity.videoUrl || this.generateMediaUrl(breakActivity, 'video');
      this.currentVideo.src = videoUrl;
      
      // Set up event listeners
      this.setupVideoListeners();
      
      // Start playback session
      this.currentSession = {
        breakActivity,
        startTime: new Date().toISOString(),
        completed: false
      };

      // Load and play
      await this.currentVideo.load();
      await this.currentVideo.play();

      this.notifyStateChange();
      return { success: true };
    } catch (error: any) {
      console.error('Error playing video:', error);
      return { success: false, error: error.message };
    }
  }

  // Pause current media
  static pause(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
    }
    if (this.currentVideo) {
      this.currentVideo.pause();
    }
    this.notifyStateChange();
  }

  // Resume current media
  static async resume(): Promise<void> {
    try {
      if (this.currentAudio) {
        await this.currentAudio.play();
      }
      if (this.currentVideo) {
        await this.currentVideo.play();
      }
      this.notifyStateChange();
    } catch (error) {
      console.error('Error resuming media:', error);
    }
  }

  // Stop current media
  static stop(): void {
    if (this.currentSession) {
      this.currentSession.endTime = new Date().toISOString();
      this.currentSession.completed = false;
    }
    
    this.cleanup();
    this.notifyStateChange();
  }

  // Complete current session
  static complete(): void {
    if (this.currentSession) {
      this.currentSession.endTime = new Date().toISOString();
      this.currentSession.completed = true;
    }
    
    this.cleanup();
    this.notifyStateChange();
  }

  // Seek to specific time
  static seekTo(time: number): void {
    if (this.currentAudio) {
      this.currentAudio.currentTime = time;
    }
    if (this.currentVideo) {
      this.currentVideo.currentTime = time;
    }
    this.notifyStateChange();
  }

  // Set volume (0-1)
  static setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    
    if (this.currentAudio) {
      this.currentAudio.volume = clampedVolume;
    }
    if (this.currentVideo) {
      this.currentVideo.volume = clampedVolume;
    }
    this.notifyStateChange();
  }

  // Get current state
  static getCurrentState(): MediaPlayerState {
    const media = this.currentAudio || this.currentVideo;
    
    if (!media) {
      return {
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        volume: 1,
        isLoading: false
      };
    }

    return {
      isPlaying: !media.paused,
      currentTime: media.currentTime,
      duration: media.duration || 0,
      volume: media.volume,
      isLoading: media.readyState < 3
    };
  }

  // Get current session
  static getCurrentSession(): PlaybackSession | null {
    return this.currentSession;
  }

  // Add state change listener
  static addStateListener(listener: (state: MediaPlayerState) => void): void {
    this.stateListeners.push(listener);
  }

  // Remove state change listener
  static removeStateListener(listener: (state: MediaPlayerState) => void): void {
    this.stateListeners = this.stateListeners.filter(l => l !== listener);
  }

  // Generate media URL based on break activity
  private static generateMediaUrl(breakActivity: BreakActivity, type: 'audio' | 'video'): string {
    // This would typically point to your media CDN or storage
    const baseUrl = import.meta.env.VITE_MEDIA_URL || 'https://your-media-cdn.amazonaws.com';
    const sanitizedName = breakActivity.title.toLowerCase().replace(/\s+/g, '-');
    const extension = type === 'audio' ? 'mp3' : 'mp4';
    
    return `${baseUrl}/${breakActivity.category}/${sanitizedName}.${extension}`;
  }

  // Set up audio event listeners
  private static setupAudioListeners(): void {
    if (!this.currentAudio) return;

    this.currentAudio.addEventListener('loadstart', () => this.notifyStateChange());
    this.currentAudio.addEventListener('canplay', () => this.notifyStateChange());
    this.currentAudio.addEventListener('play', () => this.notifyStateChange());
    this.currentAudio.addEventListener('pause', () => this.notifyStateChange());
    this.currentAudio.addEventListener('ended', () => this.complete());
    this.currentAudio.addEventListener('timeupdate', () => this.notifyStateChange());
    this.currentAudio.addEventListener('volumechange', () => this.notifyStateChange());
    this.currentAudio.addEventListener('error', (e) => {
      console.error('Audio error:', e);
      this.notifyStateChange();
    });
  }

  // Set up video event listeners
  private static setupVideoListeners(): void {
    if (!this.currentVideo) return;

    this.currentVideo.addEventListener('loadstart', () => this.notifyStateChange());
    this.currentVideo.addEventListener('canplay', () => this.notifyStateChange());
    this.currentVideo.addEventListener('play', () => this.notifyStateChange());
    this.currentVideo.addEventListener('pause', () => this.notifyStateChange());
    this.currentVideo.addEventListener('ended', () => this.complete());
    this.currentVideo.addEventListener('timeupdate', () => this.notifyStateChange());
    this.currentVideo.addEventListener('volumechange', () => this.notifyStateChange());
    this.currentVideo.addEventListener('error', (e) => {
      console.error('Video error:', e);
      this.notifyStateChange();
    });
  }

  // Notify all listeners of state change
  private static notifyStateChange(): void {
    const state = this.getCurrentState();
    this.stateListeners.forEach(listener => listener(state));
  }

  // Clean up current media
  private static cleanup(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.src = '';
      this.currentAudio = null;
    }
    
    if (this.currentVideo) {
      this.currentVideo.pause();
      this.currentVideo.src = '';
      this.currentVideo = null;
    }
  }

  // Format time for display
  static formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // Check if media is supported
  static isMediaSupported(breakActivity: BreakActivity): boolean {
    if (breakActivity.type === 'audio') {
      return !!document.createElement('audio').canPlayType('audio/mpeg');
    }
    if (breakActivity.type === 'video') {
      return !!document.createElement('video').canPlayType('video/mp4');
    }
    return false;
  }
}

export type { MediaPlayerState, PlaybackSession }; 