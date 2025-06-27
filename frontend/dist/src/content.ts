// Content script for Conciously Extension
console.log('Conciously Extension content script loaded');

// Listen for messages from background script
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
});

// Play notification sound
function playNotificationSound() {
  try {
    // Create and play a simple notification sound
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
  } catch (error) {
    console.error('Error playing notification sound:', error);
  }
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

// Inject focus overlay for blocked sites (if site blocking is active)
function showBlockedSiteOverlay() {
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
          This site is currently blocked by Conciously to help you stay focused.
        </p>
        <button id="conciously-override-btn" style="
          background: rgba(255, 255, 255, 0.2);
          border: 2px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        ">
          Override (5 minutes)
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
    });
  }
}

// Check if current site should be blocked
chrome.storage.sync.get(['siteGroups', 'blockerMode', 'enabledSites'], (result) => {
  const currentDomain = window.location.hostname;
  const siteGroups = result.siteGroups || {};
  const blockerMode = result.blockerMode || 'blocker';
  const enabledSites = result.enabledSites || [];
  
  let shouldBlock = false;
  
  if (blockerMode === 'blocker') {
    // Check if current domain is in any enabled block group
    Object.values(siteGroups).forEach((group: any) => {
      if (group.enabled && group.sites.some((site: string) => currentDomain.includes(site))) {
        shouldBlock = true;
      }
    });
  } else {
    // Allow-only mode: block if not in enabled sites
    shouldBlock = !enabledSites.some((site: string) => currentDomain.includes(site));
  }
  
  if (shouldBlock) {
    // Check for temporary override
    chrome.storage.local.get([`override_${currentDomain}`], (overrideResult) => {
      const overrideTime = overrideResult[`override_${currentDomain}`];
      if (!overrideTime || Date.now() > overrideTime) {
        showBlockedSiteOverlay();
      }
    });
  }
});

export {}; 