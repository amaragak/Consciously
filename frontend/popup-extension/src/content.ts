// Content script for conciously Extension
console.log('conciously Extension content script loaded');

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
      font-weight: 600;
      min-width: 280px;
      max-width: 400px;
      animation: slideInRight 0.3s ease-out;
      border: 2px solid rgba(255, 255, 255, 0.2);
    ">
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 24px;">${styles.icon}</span>
        <div>
          <div style="font-size: 18px; font-weight: 700; margin-bottom: 4px;">
            Conciously Reminder
          </div>
          <div style="font-size: 14px; opacity: 0.95;">
            ${message}
          </div>
        </div>
      </div>
    </div>
    <style>
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      @keyframes fadeOut {
        from {
          opacity: 1;
          transform: translateX(0);
        }
        to {
          opacity: 0;
          transform: translateX(100%);
        }
      }
    </style>
  `;
  
  document.body.appendChild(overlay);
  
  // Auto-remove after 5 seconds with fade out animation
  setTimeout(() => {
    const overlayElement = overlay.querySelector('div') as HTMLElement;
    if (overlayElement) {
      overlayElement.style.animation = 'fadeOut 0.3s ease-in forwards';
      setTimeout(() => {
        if (overlay && overlay.parentNode) {
          overlay.remove();
        }
      }, 300);
    }
  }, 5000);
  
  console.log(`Break reminder overlay shown: ${message}`);
  }); // Close the chrome.storage.sync.get callback
}

// Monitor page focus for productivity tracking
let focusStartTime = Date.now();
let totalFocusTime = 0;

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // Page lost focus
    totalFocusTime += Date.now() - focusStartTime;
  } else {
    // Page gained focus
    focusStartTime = Date.now();
  }
});

// Send focus data to extension storage periodically
setInterval(() => {
  if (!document.hidden) {
    totalFocusTime += Date.now() - focusStartTime;
    focusStartTime = Date.now();
  }
  
  // Store focus time data
  const domain = window.location.hostname;
  chrome.storage.local.get([`focusTime_${domain}`], (result) => {
    const currentTime = result[`focusTime_${domain}`] || 0;
    chrome.storage.local.set({
      [`focusTime_${domain}`]: currentTime + totalFocusTime
    });
  });
  
  totalFocusTime = 0;
}, 30000); // Update every 30 seconds

// Inject focus overlay for blocked sites
function showBlockedSiteOverlay() {
  // Remove existing overlay if present
  const existingOverlay = document.getElementById('conciously-blocked-overlay');
  if (existingOverlay) {
    existingOverlay.remove();
  }

  const overlay = document.createElement('div');
  overlay.id = 'conciously-blocked-overlay';
  overlay.innerHTML = `
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    ">
      <div style="text-align: center; max-width: 500px; padding: 2rem;">
        <h1 style="font-size: 3rem; margin-bottom: 1rem; font-weight: bold;">🔒</h1>
        <h2 style="font-size: 2rem; margin-bottom: 1rem; font-weight: 600;">Site Blocked</h2>
        <p style="font-size: 1.2rem; margin-bottom: 2rem; opacity: 0.9;">
          This site is currently blocked by conciously to help you stay focused.
        </p>
        <div style="margin-bottom: 1rem;">
          <p style="font-size: 1rem; opacity: 0.8;">Current domain: ${window.location.hostname}</p>
        </div>
        <button id="conciously-override-btn" style="
          background: rgba(255, 255, 255, 0.2);
          border: 2px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-right: 1rem;
        ">
          Override (5 minutes)
        </button>
        <button id="conciously-close-tab-btn" style="
          background: rgba(255, 255, 255, 0.1);
          border: 2px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        ">
          Close Tab
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  // Handle override button
  const overrideBtn = document.getElementById('conciously-override-btn');
  if (overrideBtn) {
    overrideBtn.addEventListener('click', () => {
      overlay.remove();
      // Set temporary override
      const domain = window.location.hostname;
      chrome.storage.local.set({
        [`override_${domain}`]: Date.now() + (5 * 60 * 1000) // 5 minutes from now
      });
      currentBlockingState.shouldBlock = false;
      console.log(`Override set for ${domain}`);
    });
  }

  // Handle close tab button
  const closeBtn = document.getElementById('conciously-close-tab-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      window.close();
    });
  }
}

// Function to remove blocking overlay
function removeBlockedSiteOverlay() {
  const overlay = document.getElementById('conciously-blocked-overlay');
  if (overlay) {
    overlay.remove();
  }
}

// Check if current site should be blocked with given settings
function checkAndApplyBlocking(siteGroups?: any, blockerMode?: string, enabledSites?: string[]) {
  const currentDomain = window.location.hostname;
  console.log('Checking blocking for domain:', currentDomain);

  // If parameters not provided, get from storage
  if (!siteGroups || !blockerMode || !enabledSites) {
    chrome.storage.sync.get(['siteGroups', 'blockerMode', 'enabledSites'], (result) => {
      checkAndApplyBlocking(
        result.siteGroups || {},
        result.blockerMode || 'blocker',
        result.enabledSites || []
      );
    });
    return;
  }

  let shouldBlock = false;
  
  if (blockerMode === 'blocker') {
    // Check if current domain is in any enabled block group
    Object.entries(siteGroups).forEach(([groupName, group]: [string, any]) => {
      if (group.enabled && group.sites) {
        const isBlocked = group.sites.some((site: string) => 
          currentDomain.includes(site) || site.includes(currentDomain)
        );
        if (isBlocked) {
          console.log(`Domain ${currentDomain} blocked by group: ${groupName}`);
          shouldBlock = true;
        }
      }
    });
  } else {
    // Allow-only mode: block if not in enabled sites
    const isAllowed = enabledSites.some((site: string) => 
      currentDomain.includes(site) || site.includes(currentDomain)
    );
    shouldBlock = !isAllowed;
    if (shouldBlock) {
      console.log(`Domain ${currentDomain} blocked - not in allowed sites`);
    }
  }
  
  currentBlockingState.shouldBlock = shouldBlock;
  currentBlockingState.checkedAt = Date.now();

  if (shouldBlock) {
    // Check for temporary override
    chrome.storage.local.get([`override_${currentDomain}`], (overrideResult) => {
      const overrideTime = overrideResult[`override_${currentDomain}`];
      if (!overrideTime || Date.now() > overrideTime) {
        console.log('Showing blocked site overlay');
        showBlockedSiteOverlay();
      } else {
        console.log('Override active, not blocking');
        removeBlockedSiteOverlay();
      }
    });
  } else {
    console.log('Site not blocked, removing overlay');
    removeBlockedSiteOverlay();
  }
}

// Initial check when content script loads
checkAndApplyBlocking();

// Periodic check for blocking changes (every 5 seconds)
setInterval(() => {
  // Only check if we haven't checked recently
  if (Date.now() - currentBlockingState.checkedAt > 4000) {
    checkAndApplyBlocking();
  }
}, 5000);

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && (changes.siteGroups || changes.blockerMode || changes.enabledSites)) {
    console.log('Storage changed, rechecking blocking');
    checkAndApplyBlocking();
  }
});

// Persistent audio functions for soundscapes
function playPersistentSoundscape(soundscapeUrl: string, volume: number = 0.5) {
  console.log('Starting persistent soundscape:', soundscapeUrl);
  
  // Stop current audio if playing
  if (persistentAudio) {
    persistentAudio.pause();
    persistentAudio = null;
  }
  
  // Create new audio element
  persistentAudio = new Audio(soundscapeUrl);
  persistentAudio.loop = true;
  persistentAudio.volume = Math.max(0, Math.min(1, volume));
  currentSoundscapeUrl = soundscapeUrl;
  audioVolume = volume;
  
  // Play the audio
  persistentAudio.play().then(() => {
    console.log('Persistent soundscape started successfully');
    
    // Extract sound name from URL and show overlay
    const soundName = extractSoundNameFromUrl(soundscapeUrl);
    if (soundName) {
      showSoundOverlay(soundName, false);
    }
  }).catch((error) => {
    console.error('Error playing persistent soundscape:', error);
  });
}

function stopPersistentSoundscape() {
  console.log('Stopping persistent soundscape');
  
  if (persistentAudio) {
    persistentAudio.pause();
    persistentAudio = null;
  }
  
  currentSoundscapeUrl = null;
  
  // Hide overlay when sound stops
  hideSoundOverlay();
}

// Helper function to extract sound name from URL
function extractSoundNameFromUrl(url: string): string | null {
  try {
    const urlParts = url.split('/');
    const filename = urlParts[urlParts.length - 1];
    const soundType = filename.replace(/\d+\.mp3$/, '');
    
    const typeToName: { [key: string]: string } = {
      'rain': 'Rain',
      'forest': 'Forest',
      'ocean': 'Ocean',
      'fire': 'Campfire',
      'wind': 'Wind',
      'birds': 'Birds',
      'stream': 'Stream'
    };
    
    return typeToName[soundType] || null;
  } catch (error) {
    console.error('Error extracting sound name from URL:', error);
    return null;
  }
}

function setPersistentSoundscapeVolume(volume: number) {
  audioVolume = Math.max(0, Math.min(1, volume));
  
  if (persistentAudio) {
    persistentAudio.volume = audioVolume;
    console.log('Persistent soundscape volume set to:', audioVolume);
  }
}

function pausePersistentSoundscape() {
  if (persistentAudio && !persistentAudio.paused) {
    persistentAudio.pause();
    console.log('Persistent soundscape paused');
    
    // Update overlay to show muted state
    updateSoundOverlayMuteState(true);
  }
}

function resumePersistentSoundscape() {
  if (persistentAudio && persistentAudio.paused) {
    persistentAudio.play().then(() => {
      console.log('Persistent soundscape resumed');
      
      // Update overlay to show playing state
      updateSoundOverlayMuteState(false);
    }).catch((error) => {
      console.error('Error resuming persistent soundscape:', error);
    });
  }
}

function getPersistentSoundscapeStatus() {
  return {
    isPlaying: persistentAudio ? !persistentAudio.paused : false,
    currentUrl: currentSoundscapeUrl,
    volume: audioVolume
  };
}

// Sound overlay management
let soundOverlay: HTMLElement | null = null;

function showSoundOverlay(soundName: string, isMuted: boolean = false) {
  console.log('🌐 showSoundOverlay called with:', { soundName, isMuted });
  
  // Remove existing overlay if present (multiple safety checks)
  if (soundOverlay) {
    console.log('🗑️ Removing existing overlay from variable');
    soundOverlay.remove();
    soundOverlay = null;
  }
  
  // Also check for any existing overlay by ID (in case variable is out of sync)
  const existingOverlay = document.getElementById('conciously-sound-overlay');
  if (existingOverlay) {
    console.log('🗑️ Removing existing overlay found by ID');
    existingOverlay.remove();
  }
  
  // Small delay to ensure DOM cleanup
  setTimeout(() => {
    // Get appropriate emoji for the sound
    const getSoundEmoji = (soundName: string) => {
      switch (soundName.toLowerCase()) {
        case 'rain': return '🌧️';
        case 'forest': return '🌲';
        case 'ocean': return '🌊';
        case 'campfire': return '🔥';
        default: return '🎵';
      }
    };

    soundOverlay = document.createElement('div');
    soundOverlay.id = 'conciously-sound-overlay';
    
    soundOverlay.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(99, 102, 241, 0.2);
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        z-index: 999998;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        padding: 12px;
        min-width: 140px;
        animation: slideInRight 0.3s ease-out;
      ">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 18px;">${getSoundEmoji(soundName)}</span>
            <div>
              <div style="font-size: 12px; font-weight: 600; color: #4338ca; margin: 0;">${soundName}</div>
              <div style="font-size: 10px; color: #6366f1; margin: 0;">${isMuted ? 'Muted' : 'Playing'}</div>
            </div>
          </div>
          
          <div style="display: flex; align-items: center; gap: 4px;">
            <button id="conciously-mute-btn" style="
              padding: 6px;
              border-radius: 8px;
              border: none;
              background: ${isMuted ? '#fecaca' : '#e0e7ff'};
              color: ${isMuted ? '#dc2626' : '#4338ca'};
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 0.2s;
              font-size: 14px;
            " title="${isMuted ? 'Unmute' : 'Mute'}">
              ${isMuted ? '🔇' : '🔊'}
            </button>
            
            <button id="conciously-stop-btn" style="
              padding: 6px;
              border-radius: 8px;
              border: none;
              background: #f1f5f9;
              color: #64748b;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 0.2s;
              font-size: 14px;
            " title="Stop sound">
              ❌
            </button>
          </div>
        </div>
        
        <!-- Playing indicator -->
        <div style="
          margin-top: 8px;
          width: 100%;
          background: #e0e7ff;
          height: 4px;
          border-radius: 2px;
          overflow: hidden;
        ">
          <div style="
            height: 100%;
            background: #4338ca;
            border-radius: 2px;
            animation: ${isMuted ? 'none' : 'pulse 2s infinite'};
          "></div>
        </div>
      </div>
      
      <style>
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        
        #conciously-mute-btn:hover {
          transform: scale(1.1);
        }
        
        #conciously-stop-btn:hover {
          transform: scale(1.1);
          background: #fee2e2 !important;
          color: #dc2626 !important;
        }
      </style>
    `;

    document.body.appendChild(soundOverlay);
    console.log('✅ Sound overlay added to DOM');

    // Add event listeners for buttons
    const muteBtn = soundOverlay.querySelector('#conciously-mute-btn');
    const stopBtn = soundOverlay.querySelector('#conciously-stop-btn');

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        // Send message to background to toggle mute
        chrome.runtime.sendMessage({
          action: 'pauseBackgroundSoundscape'
        });
        
        // Update overlay to show muted state
        updateSoundOverlayMuteState(true);
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        // Send message to background to stop sound
        chrome.runtime.sendMessage({
          action: 'stopBackgroundSoundscape'
        });
        
        // Remove overlay
        hideSoundOverlay();
      });
    }
  }, 0);
}

function updateSoundOverlayMuteState(isMuted: boolean) {
  if (!soundOverlay) return;

  const muteBtn = soundOverlay.querySelector('#conciously-mute-btn');
  const statusText = soundOverlay.querySelector('div > div:last-child');
  const progressBar = soundOverlay.querySelector('div[style*="animation"]');

  if (muteBtn) {
    muteBtn.innerHTML = isMuted ? '🔇' : '🔊';
    muteBtn.setAttribute('title', isMuted ? 'Unmute' : 'Mute');
    (muteBtn as HTMLElement).style.background = isMuted ? '#fecaca' : '#e0e7ff';
    (muteBtn as HTMLElement).style.color = isMuted ? '#dc2626' : '#4338ca';
  }

  if (statusText) {
    statusText.textContent = isMuted ? 'Muted' : 'Playing';
  }

  if (progressBar) {
    (progressBar as HTMLElement).style.animation = isMuted ? 'none' : 'pulse 2s infinite';
  }

  // Update click handler
  if (muteBtn) {
    const newMuteBtn = muteBtn.cloneNode(true);
    muteBtn.parentNode?.replaceChild(newMuteBtn, muteBtn);
    
    newMuteBtn.addEventListener('click', () => {
      if (isMuted) {
        chrome.runtime.sendMessage({ action: 'resumeBackgroundSoundscape' });
        updateSoundOverlayMuteState(false);
      } else {
        chrome.runtime.sendMessage({ action: 'pauseBackgroundSoundscape' });
        updateSoundOverlayMuteState(true);
      }
    });
  }
}

function hideSoundOverlay() {
  if (soundOverlay) {
    soundOverlay.remove();
    soundOverlay = null;
  }
}

export {}; 