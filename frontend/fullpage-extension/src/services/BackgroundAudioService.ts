// Service for managing persistent audio playback via background script
// This allows soundscapes to continue playing even when popup is closed

export class BackgroundAudioService {
  
  // Start playing a soundscape in the background via background script
  static async playBackgroundSoundscape(soundscapeUrl: string, volume: number = 0.5): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('🎵 BackgroundAudioService: Checking if chrome.runtime is available');
      if (typeof chrome === 'undefined' || !chrome.runtime) {
        console.error('🎵 BackgroundAudioService: chrome.runtime is not available');
        return { success: false, error: 'Chrome runtime not available' };
      }
      
      const message = {
        action: 'playBackgroundSoundscape',
        soundscapeUrl,
        volume
      };
      
      console.log('🎵 BackgroundAudioService: Sending message:', message);
      const response = await chrome.runtime.sendMessage(message);
      
      console.log('🎵 BackgroundAudioService: Received response:', response);
      return response || { success: false, error: 'No response received' };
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
  
  // Check if background audio is active (simplified since popup manages state)
  static async isBackgroundAudioActive(): Promise<boolean> {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'checkOffscreenExists'
      });
      return response?.offscreenExists || false;
    } catch (error: any) {
      console.error('❌ BackgroundAudioService: Error checking if active:', error);
      return false;
    }
  }


} 