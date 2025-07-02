// Offscreen document for persistent audio playback
// This runs in a hidden document that can maintain audio even when popup is closed

// Audio state
let persistentAudio: HTMLAudioElement | null = null;
let currentSoundscapeUrl: string | null = null;
let audioVolume: number = 0.5;
let isPlaying: boolean = false;

console.log('🎵 Offscreen document loaded and ready for audio playback');

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('🎵 Offscreen received message:', message.action, message);

  switch (message.action) {
    case 'playOffscreenSoundscape':
    case 'playBackgroundSoundscape': // Support both action names
      console.log('🎵 Playing soundscape:', message.soundscapeUrl, 'volume:', message.volume);
      playOffscreenSoundscape(message.soundscapeUrl, message.volume);
      sendResponse({ success: true });
      break;

    case 'stopOffscreenSoundscape':
    case 'stopBackgroundSoundscape': // Support both action names
      console.log('🎵 Stopping soundscape');
      stopOffscreenSoundscape();
      sendResponse({ success: true });
      break;

    case 'setOffscreenVolume':
    case 'setBackgroundSoundscapeVolume': // Support both action names
      console.log('🎵 Setting volume:', message.volume);
      setOffscreenVolume(message.volume);
      sendResponse({ success: true });
      break;

    case 'pauseOffscreenSoundscape':
    case 'pauseBackgroundSoundscape': // Support both action names
      console.log('🎵 Pausing soundscape');
      pauseOffscreenSoundscape();
      sendResponse({ success: true });
      break;

    case 'resumeOffscreenSoundscape':
    case 'resumeBackgroundSoundscape': // Support both action names
      console.log('🎵 Resuming soundscape');
      resumeOffscreenSoundscape();
      sendResponse({ success: true });
      break;

    case 'getOffscreenStatus':
      sendResponse(getOffscreenStatus());
      break;

    default:
      console.log('🎵 Unknown action:', message.action);
      sendResponse({ success: false, error: 'Unknown action' });
  }

  return true; // Keep message channel open
});

function playOffscreenSoundscape(soundscapeUrl: string, volume: number = 0.5) {
  console.log('🎵 playOffscreenSoundscape called with URL:', soundscapeUrl, 'volume:', volume);
  
  // Stop current audio if playing
  if (persistentAudio) {
    console.log('🎵 Stopping existing audio');
    persistentAudio.pause();
    persistentAudio.src = '';
    persistentAudio = null;
  }

  // Create new audio element
  console.log('🎵 Creating new Audio element');
  persistentAudio = new Audio(soundscapeUrl);
  persistentAudio.loop = true;
  persistentAudio.volume = Math.max(0, Math.min(1, volume));
  currentSoundscapeUrl = soundscapeUrl;
  audioVolume = volume;

  // Set up event listeners
  persistentAudio.addEventListener('play', () => {
    console.log('🎵 Audio started playing');
    isPlaying = true;
  });

  persistentAudio.addEventListener('pause', () => {
    console.log('🎵 Audio paused');
    isPlaying = false;
  });

  persistentAudio.addEventListener('error', (e) => {
    console.error('🎵 Audio error:', e);
    isPlaying = false;
  });

  persistentAudio.addEventListener('loadstart', () => {
    console.log('🎵 Audio load started');
  });

  persistentAudio.addEventListener('canplay', () => {
    console.log('🎵 Audio can play');
  });

  // Start playback
  console.log('🎵 Starting audio playback...');
  persistentAudio.play().then(() => {
    console.log('🎵 Audio playback started successfully');
    isPlaying = true;
  }).catch((error) => {
    console.error('🎵 Error starting audio playback:', error);
    isPlaying = false;
  });
}

function stopOffscreenSoundscape() {
  if (persistentAudio) {
    persistentAudio.pause();
    persistentAudio.src = '';
    persistentAudio = null;
  }

  currentSoundscapeUrl = null;
  isPlaying = false;
}

function setOffscreenVolume(volume: number) {
  audioVolume = Math.max(0, Math.min(1, volume));

  if (persistentAudio) {
    persistentAudio.volume = audioVolume;
  }
}

function pauseOffscreenSoundscape() {
  if (persistentAudio && !persistentAudio.paused) {
    persistentAudio.pause();
  }
}

function resumeOffscreenSoundscape() {
  if (persistentAudio && persistentAudio.paused) {
    persistentAudio.play().catch((error) => {
      // Silent error handling
    });
  }
}

function getOffscreenStatus() {
  return {
    isPlaying: persistentAudio ? !persistentAudio.paused : false,
    currentUrl: currentSoundscapeUrl,
    volume: audioVolume
  };
}

// Keep the offscreen document alive 