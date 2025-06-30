import { useState, useEffect } from 'react';

export const useNotifications = () => {
  const [notificationsOn, setNotificationsOn] = useState<boolean>(true);
  const [chimeMuted, setChimeMuted] = useState<boolean>(false);
  const [soundscapeMuted, setSoundscapeMuted] = useState<boolean>(false);

  // Save notification settings to Chrome storage
  const saveNotificationSettings = async () => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      try {
        await chrome.storage.sync.set({
          notificationsOn,
          chimeMuted,
          soundscapeMuted
        });
        console.log('Notification settings saved:', { notificationsOn, chimeMuted, soundscapeMuted });
      } catch (error) {
        console.error('Failed to save notification settings:', error);
      }
    }
  };

  // Load notification settings from Chrome storage
  const loadNotificationSettings = async () => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      try {
        const result = await chrome.storage.sync.get(['notificationsOn', 'chimeMuted', 'soundscapeMuted']);
        if (result.notificationsOn !== undefined) setNotificationsOn(result.notificationsOn);
        if (result.chimeMuted !== undefined) setChimeMuted(result.chimeMuted);
        if (result.soundscapeMuted !== undefined) setSoundscapeMuted(result.soundscapeMuted);
        console.log('Notification settings loaded:', result);
      } catch (error) {
        console.error('Failed to load notification settings:', error);
      }
    }
  };

  // Audio notification function
  const playChimeNotification = () => {
    if (notificationsOn && !chimeMuted) {
      const audio = new Audio('/notification.mp3');
      audio.play().catch(error => {
        console.log('Could not play chime notification:', error);
      });
    }
  };

  // Save notification settings whenever they change
  useEffect(() => {
    saveNotificationSettings();
  }, [notificationsOn, chimeMuted, soundscapeMuted]);

  return {
    // State
    notificationsOn,
    chimeMuted,
    soundscapeMuted,
    
    // Actions
    setNotificationsOn,
    setChimeMuted,
    setSoundscapeMuted,
    playChimeNotification,
    loadNotificationSettings
  };
}; 