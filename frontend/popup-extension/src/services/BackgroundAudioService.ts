// Service for managing background audio playback
// This allows soundscapes to continue playing even when popup is closed

export class BackgroundAudioService {
  
  // Start playing a soundscape in the background
  static async playBackgroundSoundscape(soundscapeUrl: string, volume: number = 0.5): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'playBackgroundSoundscape',
        soundscapeUrl,
        volume
      });
      
      return response;
    } catch (error: any) {
      console.error('Error starting background soundscape:', error);
      return { success: false, error: error.message };
    }
  }
  
  // Stop background soundscape
  static async stopBackgroundSoundscape(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'stopBackgroundSoundscape'
      });
      
      return response;
    } catch (error: any) {
      console.error('Error stopping background soundscape:', error);
      return { success: false, error: error.message };
    }
  }
  
  // Set volume of background soundscape
  static async setBackgroundSoundscapeVolume(volume: number): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'setBackgroundSoundscapeVolume',
        volume: Math.max(0, Math.min(1, volume))
      });
      
      return response;
    } catch (error: any) {
      console.error('Error setting background soundscape volume:', error);
      return { success: false, error: error.message };
    }
  }
  
  // Pause background soundscape
  static async pauseBackgroundSoundscape(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'pauseBackgroundSoundscape'
      });
      
      return response;
    } catch (error: any) {
      console.error('Error pausing background soundscape:', error);
      return { success: false, error: error.message };
    }
  }
  
  // Resume background soundscape
  static async resumeBackgroundSoundscape(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'resumeBackgroundSoundscape'
      });
      
      return response;
    } catch (error: any) {
      console.error('Error resuming background soundscape:', error);
      return { success: false, error: error.message };
    }
  }
  
  // Get current status of background soundscape
  static async getBackgroundSoundscapeStatus(): Promise<{
    isPlaying: boolean;
    currentUrl: string | null;
    volume: number;
  }> {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'getBackgroundSoundscapeStatus'
      });
      
      return response;
    } catch (error: any) {
      console.error('Error getting background soundscape status:', error);
      return {
        isPlaying: false,
        currentUrl: null,
        volume: 0
      };
    }
  }
} 