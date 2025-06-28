// Content script for conciously Extension
console.log('conciously Extension content script loaded');

let currentBlockingState = {
  shouldBlock: false,
  checkedAt: 0
};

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

export {}; 