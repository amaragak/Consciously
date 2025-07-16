// Content script for conciously Extension
console.log('conciously Extension content script loaded');

// Check blocking rules on page load
window.addEventListener('load', () => {
  // Get current blocking rules from storage and apply them
  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.sync.get(['siteGroups', 'blockerMode', 'enabledSites'], (result) => {
      if (result.siteGroups || result.blockerMode || result.enabledSites) {
        console.log('Applying blocking rules on page load:', result);
        checkAndApplyBlocking(result.siteGroups, result.blockerMode, result.enabledSites);
      }
    });
  }
});

// Also check on DOM content loaded for faster response
document.addEventListener('DOMContentLoaded', () => {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.sync.get(['siteGroups', 'blockerMode', 'enabledSites'], (result) => {
      if (result.siteGroups || result.blockerMode || result.enabledSites) {
        console.log('Applying blocking rules on DOM ready:', result);
        checkAndApplyBlocking(result.siteGroups, result.blockerMode, result.enabledSites);
      }
    });
  }
});

let currentBlockingState = {
  shouldBlock: false,
  checkedAt: 0
};

// Persistent audio for soundscapes
let persistentAudio: HTMLAudioElement | null = null;
let currentSoundscapeUrl: string | null = null;
let audioVolume: number = 0.5;

// Listen for messages from background script and extension popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'playNotificationSound') {
    playNotificationSound();
    sendResponse({success: true});
  }
  
  if (request.action === 'checkSiteBlocked') {
    // Check if current site should be blocked
    const currentDomain = window.location.hostname;
    sendResponse({domain: currentDomain});
  }

  if (request.action === 'updateBlockingRules') {
    // Update blocking rules and check if current site should be blocked
    console.log('Received blocking rules update:', request);
    checkAndApplyBlocking(request.siteGroups, request.blockerMode, request.enabledSites);
    sendResponse({success: true});
  }

  if (request.action === 'showBreakReminder') {
    // Show break reminder overlay
    showBreakReminderOverlay(request.message, request.type);
    sendResponse({success: true});
  }

  // Handle persistent soundscape audio
  if (request.action === 'playPersistentSoundscape') {
    playPersistentSoundscape(request.soundscapeUrl, request.volume);
    sendResponse({success: true});
  }

  if (request.action === 'stopPersistentSoundscape') {
    stopPersistentSoundscape();
    sendResponse({success: true});
  }

  if (request.action === 'setPersistentSoundscapeVolume') {
    setPersistentSoundscapeVolume(request.volume);
    sendResponse({success: true});
  }

  if (request.action === 'pausePersistentSoundscape') {
    pausePersistentSoundscape();
    sendResponse({success: true});
  }

  if (request.action === 'resumePersistentSoundscape') {
    resumePersistentSoundscape();
    sendResponse({success: true});
  }

  if (request.action === 'getPersistentSoundscapeStatus') {
    const status = getPersistentSoundscapeStatus();
    sendResponse(status);
  }

  // Handle sound overlay messages
  if (request.action === 'showSoundOverlay') {
    console.log('🌐 Content script received showSoundOverlay:', request);
    showSoundOverlay(request.soundName, request.isMuted);
    sendResponse({success: true});
  }

  if (request.action === 'hideSoundOverlay') {
    console.log('🌐 Content script received hideSoundOverlay');
    hideSoundOverlay();
    sendResponse({success: true});
  }

  if (request.action === 'updateSoundOverlayMuteState') {
    console.log('🌐 Content script received updateSoundOverlayMuteState:', request);
    updateSoundOverlayMuteState(request.isMuted);
    sendResponse({success: true});
  }
});

// Play notification sound
function playNotificationSound() {
  // Check notification settings before playing sound
  chrome.storage.sync.get(['notificationsOn', 'chimeMuted'], (result) => {
    const notificationsOn = result.notificationsOn !== false; // Default to true
    const chimeMuted = result.chimeMuted === true; // Default to false
    
    // Only play sound if notifications are on and chime is not muted
    if (!notificationsOn || chimeMuted) {
      console.log('Sound muted by settings:', { notificationsOn, chimeMuted });
      return;
    }
    
    try {
      // Play the mp3 notification sound
      const audio = new Audio(chrome.runtime.getURL('notification.mp3'));
      audio.volume = 0.5;
      audio.play().catch((error) => {
        console.log('Audio play failed, falling back to generated sound:', error);
        
        // Fallback to generated audio if mp3 fails
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.3);
        } catch (fallbackError) {
          console.error('Both audio methods failed:', fallbackError);
        }
      });
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }
  });
}

// Show break reminder overlay notification
function showBreakReminderOverlay(message: string, type: string) {
  // Check notification settings before showing overlay
  chrome.storage.sync.get(['notificationsOn'], (result) => {
    const notificationsOn = result.notificationsOn !== false; // Default to true
    
    // Only show overlay if notifications are on
    if (!notificationsOn) {
      console.log('Overlay disabled by notification settings');
      return;
    }
    
    // Remove existing overlay if present
    const existingOverlay = document.getElementById('conciously-break-reminder');
    if (existingOverlay) {
      existingOverlay.remove();
    }

  const overlay = document.createElement('div');
  overlay.id = 'conciously-break-reminder';
  
  // Get appropriate colors based on type
  const getOverlayStyles = (type: string) => {
    switch (type) {
      case 'test':
        return {
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          icon: '🧪'
        };
      case '5min':
        return {
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          icon: '⏰'
        };
      case '1min':
        return {
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          icon: '🚨'
        };
      default:
        return {
          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
          icon: '📢'
        };
    }
  };

  const styles = getOverlayStyles(type);
  
  overlay.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${styles.background};
      color: white;
      padding: 16px 20px;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 16px;
      font-weight: 500;
      max-width: 300px;
      animation: slideInFromRight 0.3s ease-out;
    ">
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 24px;">${styles.icon}</span>
        <div>
          <div style="font-weight: 600; margin-bottom: 4px;">Break Reminder</div>
          <div style="opacity: 0.9; font-size: 14px;">${message}</div>
        </div>
      </div>
    </div>
  `;

  // Add CSS animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideInFromRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(overlay);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (overlay.parentNode) {
      overlay.style.animation = 'slideOutToRight 0.3s ease-in';
      overlay.style.animationFillMode = 'forwards';
      
      const slideOutStyle = document.createElement('style');
      slideOutStyle.textContent = `
        @keyframes slideOutToRight {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(100%);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(slideOutStyle);
      
      setTimeout(() => {
        if (overlay.parentNode) {
          overlay.remove();
        }
        if (style.parentNode) style.remove();
        if (slideOutStyle.parentNode) slideOutStyle.remove();
      }, 300);
    }
  }, 5000);
  });
}

function resolveThemeBackground(callback: (style: string) => void) {
  const fallback = 'linear-gradient(135deg, #1e293b 0%, #334155 100%)';

  const themeBackgrounds: Record<string, string | undefined> = {
    earth: '/themes/earth.png',
    nebula: '/themes/nebula.jpg',
    oceansun: '/themes/oceansun.jpg',
    foresthires: '/themes/foresthires.jpeg',
    mountains: '/themes/Mountains.png',
    nightmountain: '/themes/nightmountain.jpg',
    nightdesert: '/themes/nightdesert.jpg',
    ayahuasca: '/themes/ayahuasca.jpg',
    buddha: '/themes/buddha.jpg',
    tibetan: '/themes/tibetan.jpeg',
    sunsetbeach: '/themes/sunsetbeach.jpg',
    moon: '/themes/moon.jpg',
    sun: '/themes/sun.jpg',
    heaven: '/themes/heaven.jpg',
    'sistine-chapel': '/themes/sistine-chapel.jpg',
    suncartoon: '/themes/suncartoon.png',
    milkyway: '/themes/milkyway.jpg',
    'beatific-rivermonk': '/themes/rivermonk.jpeg',
    'beatific-borealis': '/themes/borealis.jpeg',
    'beatific-holymountain': '/themes/holymountain.jpeg',
    'beatific-divinepath': '/themes/divinepath.jpeg',
    'beatific-galaxy': '/themes/galaxy.jpeg',
    'misc-guid1': '/themes/91184cfe-8aa7-4310-9be8-be02261d73f0.jpeg',
    'misc-guid2': '/themes/06547a77-a041-4daf-a3a3-d6ef9ba20d09.jpeg',
    'misc-guid3': '/themes/f0a31413-4fb9-4c3d-a41a-824fdafe36b3.jpeg',
    'misc-guid4': '/themes/2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd.jpeg',
    'misc-guid5': '/themes/42a2c881-afc8-49bd-99bd-58b3da62dcb5.jpeg',
    'misc-guid6': '/themes/90150da8-0a33-4bf2-b933-512171514ab2.jpeg',
    'misc-guid7': '/themes/f1558d49-1c6f-4dec-9726-db5d44829c2c.jpeg',
    'misc-guid8': '/themes/8b442c63-6525-4108-a0a7-429ceed0bffa.jpeg',
    'misc-guid9': '/themes/9684d346-8592-4f2a-a634-e6da8d35eeee.jpeg',
    'misc-guid10': '/themes/eb6e2336-9a84-465a-8b8d-c3241c109c11.jpeg',
    'misc-guid11': '/themes/2eb7c9a3-61de-4dca-b503-06b5d0d9bb54.jpeg',
    'misc-guid12': '/themes/50a28a5b-4a88-468e-91a2-8ec0ed97a5ee.jpeg',
    'misc-guid13': '/themes/58bee624-5769-4f26-84b9-10807c84b246.jpeg',
    'misc-guid14': '/themes/45ea5c46-9bc0-4eaa-9e70-d4099ca892c7.jpeg',
    'misc-guid15': '/themes/6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f.jpeg',
    'misc-guid16': '/themes/lotusmountain.jpeg',
    'misc-guid17': '/themes/fisherman.jpeg',
    'misc-guid18': '/themes/aitrees.png',
    'misc-guid19': '/themes/aiblobs.png',
    'misc-guid20': '/themes/Mountains.png',
    'aura-orange-circle': '/themes/auras/orangecircle.jpeg',
    'aura-pink-red-circles': '/themes/auras/pinkredcircles.jpeg',
    'aura-orange-yellow': '/themes/auras/orangecircle-yellow.jpeg',
    'aura-blue-white': '/themes/auras/bluecircle-white.jpeg',
    'aura-orange-yellow-dot': '/themes/auras/orangecircle-yellowdot.jpeg',
    'aura-purple-blue': '/themes/auras/purplecircle-blue.jpeg',
    'aura-blue-green': '/themes/auras/bluecircle-green.jpeg',
    'aura-purple-strands': '/themes/auras/purplestrands.jpeg',
    'aura-green-blob': '/themes/auras/greenblob.jpeg',
    'aura-pink-white': '/themes/auras/pinkcircle-white.jpeg',
    'aura-yellow-circle': '/themes/auras/yellowcircle.jpeg',
    'aura-purple-circle': '/themes/auras/purplecircle.jpeg',
    'aura-yellow-green': '/themes/auras/yellowcircle-green.jpeg',
    'aura-orange-blue': '/themes/auras/orangecircle-blue.jpeg',
    'aura-white-green': '/themes/auras/whitecircle-green.jpeg',
    'aura-pink-drops': '/themes/auras/pinkdrops.jpeg',
    'aura-pink-circle': '/themes/auras/pinkcircle.jpeg',
    'aura-orange-drops': '/themes/auras/orangedrops.jpeg',
    'aura-aura': '/themes/auras/aura.jpeg',
    'aura-aura2': '/themes/auras/aura2.jpeg',
    'aura-aura3': '/themes/auras/aura3.jpeg',
    'aura-aura4': '/themes/auras/aura4.jpeg',
    'aura-aura5': '/themes/auras/aura5.jpeg'
  };

  try {
    chrome.storage.sync.get(['selectedTheme'], (result) => {
      const themeName = (result.selectedTheme || 'beatific-rivermonk') as string;
      console.log('Content script: Theme name:', themeName);
      const relativePath = themeBackgrounds[themeName];
      console.log('Content script: Relative path:', relativePath);
      if (relativePath) {
        const url = chrome.runtime.getURL(relativePath.startsWith('/') ? relativePath.slice(1) : relativePath);
        console.log('Content script: Full URL:', url);
        
        // Test if image loads
        const img = new Image();
        img.onload = () => {
          console.log('Content script: Image loaded successfully');
          callback(`url(${url}) center / cover no-repeat fixed`);
        };
        img.onerror = () => {
          console.log('Content script: Image failed to load, using fallback');
          callback(fallback);
        };
        img.src = url;
      } else {
        console.log('Content script: Using fallback gradient');
        callback(fallback);
      }
    });
  } catch {
    console.log('Content script: Error, using fallback gradient');
    callback(fallback);
  }
}

// Show blocked site overlay
function showBlockedSiteOverlay() {
  const existingOverlay = document.getElementById('conciously-blocked-site');
  if (existingOverlay) existingOverlay.remove();

  resolveThemeBackground((bgStyle) => {
    console.log('Content script: Final background style:', bgStyle);
    const overlay = document.createElement('div');
    overlay.id = 'conciously-blocked-site';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: ${bgStyle};
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      text-align: center;
      padding: 20px;
    `;

    overlay.innerHTML = `
      <div style="font-size: 64px; margin-bottom: 24px;">🚫</div>
      <h1 style="font-size: 28px; font-weight: 700; margin-bottom: 12px; max-width:80%; line-height:1.3;">Don't get distracted, you got this!</h1>
      <p style="font-size: 18px; opacity: 0.9; margin-bottom: 28px; max-width: 600px;">Stay focused and finish what matters most.</p>
      <div style="
        background: rgba(255, 255, 255, 0.15);
        padding: 14px 22px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.25);
      ">
        <div style="font-size: 14px; opacity: 0.8; margin-bottom: 6px;">Current Site</div>
        <div style="font-size: 16px; font-weight: 600;">${window.location.hostname}</div>
      </div>
      <div style="margin-top: 28px; font-size: 13px; opacity: 0.7;">Open the Consciously extension to manage your blockers.</div>
    `;

    document.body.appendChild(overlay);
  });
}

// Remove blocked site overlay
function removeBlockedSiteOverlay() {
  const overlay = document.getElementById('conciously-blocked-site');
  if (overlay) {
    overlay.remove();
  }
}

// Check and apply blocking rules
function checkAndApplyBlocking(siteGroups?: any, blockerMode?: string, enabledSites?: string[]) {
  const currentDomain = window.location.hostname;
  let shouldBlock = false;

  console.log('Content script: Checking blocking for domain:', currentDomain);
  console.log('Content script: Blocker mode:', blockerMode);
  console.log('Content script: Site groups:', siteGroups);
  console.log('Content script: Enabled sites:', enabledSites);

  if (blockerMode === 'blocker') {
    // Block mode - check if current site is in any enabled group
    if (siteGroups) {
      Object.values(siteGroups).forEach((group: any) => {
        if (group.enabled && group.sites) {
          group.sites.forEach((site: string) => {
            if (currentDomain.includes(site)) {
              shouldBlock = true;
              console.log('Content script: Site blocked by group:', site);
            }
          });
        }
      });
    }
  } else if (blockerMode === 'enabler') {
    // Enabler mode - block everything except enabled sites
    shouldBlock = true;
    if (enabledSites) {
      enabledSites.forEach((site: string) => {
        if (currentDomain.includes(site)) {
          shouldBlock = false;
          console.log('Content script: Site allowed:', site);
        }
      });
    }
  }

  console.log('Content script: Should block:', shouldBlock);

  // Apply blocking
  if (shouldBlock) {
    console.log('Content script: Showing blocked site overlay');
    showBlockedSiteOverlay();
  } else {
    console.log('Content script: Removing blocked site overlay');
    removeBlockedSiteOverlay();
  }

  // Update blocking state
  currentBlockingState = {
    shouldBlock,
    checkedAt: Date.now()
  };
}

// Play persistent soundscape
function playPersistentSoundscape(soundscapeUrl: string, volume: number = 0.5) {
  console.log('🎵 Content script: Playing persistent soundscape:', soundscapeUrl);
  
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
    console.log('🎵 Content script: Audio started playing');
  });

  persistentAudio.addEventListener('pause', () => {
    console.log('🎵 Content script: Audio paused');
  });

  persistentAudio.addEventListener('error', (e) => {
    console.error('🎵 Content script: Audio error:', e);
  });

  // Start playback
  persistentAudio.play().then(() => {
    console.log('🎵 Content script: Audio playback started successfully');
  }).catch((error) => {
    console.error('🎵 Content script: Error starting audio playback:', error);
  });
}

// Stop persistent soundscape
function stopPersistentSoundscape() {
  console.log('🎵 Content script: Stopping persistent soundscape');
  
  if (persistentAudio) {
    persistentAudio.pause();
    persistentAudio.src = '';
    persistentAudio = null;
  }

  currentSoundscapeUrl = null;
}

// Extract sound name from URL for original sounds
function extractSoundNameFromUrl(url: string): string | null {
  try {
    // Extract from original sound URLs like /audio/soundscapes/rain/rain3.mp3
    const match = url.match(/\/audio\/soundscapes\/([^\/]+)\/\1\d+\.mp3$/);
    if (match) {
      return match[1].charAt(0).toUpperCase() + match[1].slice(1);
    }
    return null;
  } catch (error) {
    return null;
  }
}

// Set persistent soundscape volume
function setPersistentSoundscapeVolume(volume: number) {
  audioVolume = Math.max(0, Math.min(1, volume));

  if (persistentAudio) {
    persistentAudio.volume = audioVolume;
  }
}

// Pause persistent soundscape
function pausePersistentSoundscape() {
  if (persistentAudio && !persistentAudio.paused) {
    persistentAudio.pause();
  }
}

// Resume persistent soundscape
function resumePersistentSoundscape() {
  if (persistentAudio && persistentAudio.paused) {
    persistentAudio.play().catch((error) => {
      console.error('🎵 Content script: Error resuming audio:', error);
    });
  }
}

// Get persistent soundscape status
function getPersistentSoundscapeStatus() {
  return {
    isPlaying: persistentAudio ? !persistentAudio.paused : false,
    currentUrl: currentSoundscapeUrl,
    volume: audioVolume
  };
}

// Show sound overlay
function showSoundOverlay(soundName: string, isMuted: boolean = false) {
  console.log('🌐 Content script: Showing sound overlay for:', soundName, 'Muted:', isMuted);
  
  // Remove existing overlay if present
  const existingOverlay = document.getElementById('conciously-sound-overlay');
  if (existingOverlay) {
    existingOverlay.remove();
  }

  const overlay = document.createElement('div');
  overlay.id = 'conciously-sound-overlay';
  
  // Get sound emoji
  const getSoundEmoji = (soundName: string) => {
    const lowerName = soundName.toLowerCase();
    
    // Original sounds
    if (lowerName.includes('rain')) return '🌧️';
    if (lowerName.includes('forest')) return '🌲';
    if (lowerName.includes('ocean')) return '🌊';
    if (lowerName.includes('campfire')) return '🔥';
    
    // Binaural sounds
    if (lowerName.includes('alpha')) return '🧘';
    if (lowerName.includes('beta')) return '⚡';
    if (lowerName.includes('delta')) return '😴';
    if (lowerName.includes('gamma')) return '✨';
    if (lowerName.includes('theta')) return '🌙';
    if (lowerName.includes('isochronic')) return '🌀';
    
    // Chakra sounds
    if (lowerName.includes('crown')) return '👑';
    if (lowerName.includes('heart')) return '💖';
    if (lowerName.includes('root')) return '🌱';
    if (lowerName.includes('solar')) return '☀️';
    if (lowerName.includes('third eye')) return '👁️';
    if (lowerName.includes('throat')) return '🗣️';
    if (lowerName.includes('navel')) return '🌀';
    if (lowerName.includes('kundalini')) return '🐍';
    
    // Fire sounds
    if (lowerName.includes('fire')) return '🔥';
    if (lowerName.includes('dancing')) return '💃';
    
    // Instrumental sounds
    if (lowerName.includes('drum')) return '🥁';
    if (lowerName.includes('tanpura')) return '🪕';
    if (lowerName.includes('instrumental')) return '🎸';
    
    // Nature sounds
    if (lowerName.includes('wave')) return '🌊';
    if (lowerName.includes('bird')) return '🐦';
    if (lowerName.includes('river')) return '🏞️';
    if (lowerName.includes('thunder')) return '⚡';
    
    // Noise sounds
    if (lowerName.includes('background')) return '🔊';
    if (lowerName.includes('noise')) return '📻';
    
    // Vinyl sounds
    if (lowerName.includes('crackle')) return '💿';
    
    return '🎵';
  };

  const soundEmoji = getSoundEmoji(soundName);
  
  overlay.innerHTML = `
    <div style="
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      padding: 12px 16px;
      border-radius: 12px;
      box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: slideInFromBottom 0.3s ease-out;
      cursor: pointer;
      transition: all 0.2s ease;
    " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
      <span style="font-size: 20px; ${isMuted ? 'opacity: 0.5;' : 'animation: pulse 2s infinite;'}">${soundEmoji}</span>
      <div>
        <div style="font-weight: 600; font-size: 13px;">${soundName}</div>
        <div style="opacity: 0.8; font-size: 11px;">${isMuted ? 'Paused' : 'Playing'}</div>
      </div>
    </div>
  `;

  // Add CSS animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideInFromBottom {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.7;
      }
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(overlay);

  // Auto-hide after 3 seconds
  setTimeout(() => {
    if (overlay.parentNode) {
      overlay.style.animation = 'slideOutToBottom 0.3s ease-in';
      overlay.style.animationFillMode = 'forwards';
      
      const slideOutStyle = document.createElement('style');
      slideOutStyle.textContent = `
        @keyframes slideOutToBottom {
          from {
            transform: translateY(0);
            opacity: 1;
          }
          to {
            transform: translateY(100%);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(slideOutStyle);
      
      setTimeout(() => {
        if (overlay.parentNode) {
          overlay.remove();
        }
        if (style.parentNode) style.remove();
        if (slideOutStyle.parentNode) slideOutStyle.remove();
      }, 300);
    }
  }, 3000);
}

// Update sound overlay mute state
function updateSoundOverlayMuteState(isMuted: boolean) {
  console.log('🌐 Content script: Updating sound overlay mute state:', isMuted);
  
  const overlay = document.getElementById('conciously-sound-overlay');
  if (overlay) {
    const statusText = overlay.querySelector('div > div:last-child');
    if (statusText) {
      statusText.textContent = isMuted ? 'Paused' : 'Playing';
    }
    
    const emoji = overlay.querySelector('span');
    if (emoji) {
      if (isMuted) {
        emoji.style.opacity = '0.5';
        emoji.style.animation = 'none';
      } else {
        emoji.style.opacity = '1';
        emoji.style.animation = 'pulse 2s infinite';
      }
    }
  }
}

// Hide sound overlay
function hideSoundOverlay() {
  console.log('🌐 Content script: Hiding sound overlay');
  
  const overlay = document.getElementById('conciously-sound-overlay');
  if (overlay) {
    overlay.style.animation = 'slideOutToBottom 0.3s ease-in';
    overlay.style.animationFillMode = 'forwards';
    
    const slideOutStyle = document.createElement('style');
    slideOutStyle.textContent = `
      @keyframes slideOutToBottom {
        from {
          transform: translateY(0);
          opacity: 1;
        }
        to {
          transform: translateY(100%);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(slideOutStyle);
    
    setTimeout(() => {
      if (overlay.parentNode) {
        overlay.remove();
      }
      if (slideOutStyle.parentNode) slideOutStyle.remove();
    }, 300);
  }
} 