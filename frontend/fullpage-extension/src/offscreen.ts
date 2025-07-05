// Offscreen document for persistent audio playback
// This runs in a hidden document that can maintain audio even when popup is closed

let audio = new Audio();

console.log('🎵 Offscreen document loaded and ready for audio playback');

// Listen for messages from background script
(chrome as any).runtime.onMessage.addListener((msg: any, sender: any, sendResponse: any) => {
  console.log('🎵 Offscreen received message:', msg);
  
  if (msg.action === 'playOffscreenSoundscape') {
    console.log('🎵 Playing soundscape:', msg.soundscapeUrl);
    audio.src = msg.soundscapeUrl;
    audio.loop = true; // Soundscapes typically loop
    audio.volume = msg.volume ?? 0.5;
    audio.play().then(() => {
      console.log('🎵 Soundscape started playing');
      sendResponse({ status: "playing" });
    }).catch((error) => {
      console.error('🎵 Error playing soundscape:', error);
      sendResponse({ status: "error", error: error.message });
    });
    return true; // Keep the message channel open for async response
  }

  if (msg.action === 'stopOffscreenSoundscape') {
    console.log('🎵 Stopping soundscape');
    audio.pause();
    audio.currentTime = 0;
    sendResponse({ status: "stopped" });
  }

  if (msg.action === 'pauseOffscreenSoundscape') {
    console.log('🎵 Pausing soundscape');
    audio.pause();
    sendResponse({ status: "paused" });
  }

  if (msg.action === 'resumeOffscreenSoundscape') {
    console.log('🎵 Resuming soundscape');
    audio.play().then(() => {
      console.log('🎵 Soundscape resumed');
      sendResponse({ status: "playing" });
    }).catch((error) => {
      console.error('🎵 Error resuming soundscape:', error);
      sendResponse({ status: "error", error: error.message });
    });
    return true; // Keep the message channel open for async response
  }

  if (msg.action === 'setOffscreenVolume') {
    console.log('🎵 Setting volume:', msg.volume);
    audio.volume = msg.volume;
    sendResponse({ status: "volume_set" });
  }

  // Also handle the generic PLAY_AUDIO and STOP_AUDIO types for compatibility
  if (msg.type === "PLAY_AUDIO") {
    console.log('🎵 Playing audio:', msg.url);
    audio.src = msg.url;
    audio.loop = msg.loop || false;
    audio.volume = msg.volume ?? 1.0;
    audio.play().then(() => {
      console.log('🎵 Audio started playing');
      sendResponse({ status: "playing" });
    }).catch((error) => {
      console.error('🎵 Error playing audio:', error);
      sendResponse({ status: "error", error: error.message });
    });
    return true; // Keep the message channel open for async response
  }

  if (msg.type === "STOP_AUDIO") {
    console.log('🎵 Stopping audio');
    audio.pause();
    audio.currentTime = 0;
    sendResponse({ status: "stopped" });
  }
});

// Keep the offscreen document alive
setInterval(() => {
  // This prevents the page from being unloaded
}, 30000); 