// Offscreen document for persistent audio playback
// This runs in a hidden document that can maintain audio even when popup is closed

// Audio state
let persistentAudio: HTMLAudioElement | null = null;
let currentSoundscapeUrl: string | null = null;
let audioVolume: number = 0.5;
let isPlaying: boolean = false;

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  switch (message.action) {
    case 'playOffscreenSoundscape':
    case 'playBackgroundSoundscape': // Support both action names
      playOffscreenSoundscape(message.soundscapeUrl, message.volume);
      sendResponse({ success: true });
      break;

    case 'stopOffscreenSoundscape':
    case 'stopBackgroundSoundscape': // Support both action names
      stopOffscreenSoundscape();
      sendResponse({ success: true });
      break;

    case 'setOffscreenVolume':
    case 'setBackgroundSoundscapeVolume': // Support both action names
      setOffscreenVolume(message.volume);
      sendResponse({ success: true });
      break;

    case 'pauseOffscreenSoundscape':
    case 'pauseBackgroundSoundscape': // Support both action names
      pauseOffscreenSoundscape();
      sendResponse({ success: true });
      break;

    case 'resumeOffscreenSoundscape':
    case 'resumeBackgroundSoundscape': // Support both action names
      resumeOffscreenSoundscape();
      sendResponse({ success: true });
      break;

    case 'getOffscreenStatus':
      sendResponse(getOffscreenStatus());
      break;

    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }

  return true; // Keep message channel open
});

function playOffscreenSoundscape(soundscapeUrl: string, volume: number = 0.5) {
  // Stop current audio if playing
  if (persistentAudio) {
    persistentAudio.pause();
    persistentAudio.src = '';
    persistentAudio = null;
  }

  // Create new audio element
  persistentAudio = new Audio(soundscapeUrl);
  persistentAudio.loop = true;
  persistentAudio.volume = Math.max(0, Math.min(1, volume));
  currentSoundscapeUrl = soundscapeUrl;
  audioVolume = volume;

  // Set up event listeners
  persistentAudio.addEventListener('play', () => {
    isPlaying = true;
  });

  persistentAudio.addEventListener('pause', () => {
    isPlaying = false;
  });

  persistentAudio.addEventListener('error', (e) => {
    isPlaying = false;
  });

  // Start playback
  persistentAudio.play().then(() => {
    isPlaying = true;
  }).catch((error) => {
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