// Background script for Chrome extension
// Offscreen document management for persistent audio
let offscreenDocumentCreated = false;

async function createOffscreenDocument() {
  if (offscreenDocumentCreated) {
    return;
  }

  try {
    await chrome.offscreen.createDocument({
      url: chrome.runtime.getURL('offscreen.html'),
      reasons: [chrome.offscreen.Reason.AUDIO_PLAYBACK],
      justification: 'Persistent soundscape audio playback for focus sessions'
    });
    offscreenDocumentCreated = true;
    console.log('Offscreen document created for audio playback');
  } catch (error) {
    console.error('Error creating offscreen document:', error);
  }
}

async function closeOffscreenDocument() {
  if (!offscreenDocumentCreated) {
    return;
  }

  try {
    await chrome.offscreen.closeDocument();
    offscreenDocumentCreated = false;
    console.log('Offscreen document closed');
  } catch (error) {
    console.error('Error closing offscreen document:', error);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('conciously Extension installed');
  
  // Initialize storage with default values
  chrome.storage.sync.set({
    focusTime: 25 * 60, // 25 minutes in seconds
    breakTime: 5 * 60,  // 5 minutes in seconds
    soundEnabled: false,
    selectedSounds: [],
    siteGroups: {
      Social: { 
        sites: ['facebook.com', 'instagram.com', 'twitter.com', 'linkedin.com', 'reddit.com', 'tiktok.com'], 
        enabled: false 
      },
      Entertainment: { 
        sites: ['youtube.com', 'netflix.com', 'twitch.tv', 'hulu.com', 'disney.com'], 
        enabled: false 
      },
      News: { 
        sites: ['cnn.com', 'bbc.com', 'reuters.com', 'nytimes.com', 'washingtonpost.com'], 
        enabled: false 
      },
      Shopping: { 
        sites: ['amazon.com', 'ebay.com', 'etsy.com', 'walmart.com', 'target.com'], 
        enabled: false 
      },
      Gaming: { 
        sites: ['steam.com', 'twitch.tv', 'ign.com', 'gamespot.com', 'polygon.com'], 
        enabled: false 
      }
    },
    blockerMode: 'blocker',
    enabledSites: ['github.com', 'stackoverflow.com'],
    stashedTabs: [],
    notificationsOn: true,
    chimeMuted: false,
    soundscapeMuted: false
  });
});

// Handle timer alarms
chrome.alarms.onAlarm.addListener((alarm) => {
  console.log('Alarm triggered:', alarm.name);
  
  if (alarm.name === 'focusTimer' || alarm.name === 'breakTimer') {
    // Show notification when timer completes
    chrome.notifications.create({
      type: 'basic',
      iconUrl: '/icons/icon-48.png',
      title: 'conciously Timer',
      message: alarm.name === 'focusTimer' ? 'Focus session complete! Time for a break.' : 'Break time over! Ready to focus?'
    });
    
    // Play notification sound
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, {action: 'playNotificationSound'});
      }
    });
  }
  
  // Handle break reminder alarms
  if (alarm.name === 'breakReminder1Min') {
    // Check notification settings before showing overlay
    chrome.storage.sync.get(['notificationsOn'], (result) => {
      if (result.notificationsOn !== false) { // Default to true if not set
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs[0]?.id) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'showBreakReminder',
              message: 'Take a break in 1 minute',
              type: '1min'
            });
            chrome.tabs.sendMessage(tabs[0].id, {action: 'playNotificationSound'});
          }
        });
      }
    });
  }
  
  if (alarm.name === 'breakReminder5Min') {
    // Check notification settings before showing overlay
    chrome.storage.sync.get(['notificationsOn'], (result) => {
      if (result.notificationsOn !== false) { // Default to true if not set
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs[0]?.id) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'showBreakReminder',
              message: 'Take a break in 5 minutes',
              type: '5min'
            });
            chrome.tabs.sendMessage(tabs[0].id, {action: 'playNotificationSound'});
          }
        });
      }
    });
  }
  
  if (alarm.name === 'testReminder1Min') {
    // Check notification settings before showing test reminder
    chrome.storage.sync.get(['notificationsOn'], (result) => {
      if (result.notificationsOn !== false) { // Default to true if not set
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs[0]?.id) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'showBreakReminder',
              message: 'Test: 1 minute has passed!',
              type: 'test'
            });
            chrome.tabs.sendMessage(tabs[0].id, {action: 'playNotificationSound'});
          }
        });
      }
    });
  }
});

// Handle tab stashing
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
  console.log('🔧 Background script received message:', request.action);
  
  if (request.action === 'stashTabs') {
    chrome.tabs.query({currentWindow: true}, (tabs) => {
      const tabsToStash = tabs.filter(tab => 
        !tab.pinned && 
        tab.url && 
        !tab.url.startsWith('chrome://') &&
        !tab.url.startsWith('chrome-extension://') &&
        !tab.url.startsWith('moz-extension://') &&
        !tab.url.startsWith('edge-extension://')
      );
      const stashedTabData = tabsToStash.map(tab => ({
        title: tab.title || 'Untitled',
        url: tab.url || '',
        favicon: tab.favIconUrl || ''
      }));
      
      // Store stashed tabs
      chrome.storage.sync.get(['stashedTabs'], (result) => {
        const currentStashed = result.stashedTabs || [];
        const newStashed = [...currentStashed, ...stashedTabData];
        chrome.storage.sync.set({stashedTabs: newStashed});
      });
      
      // Close the tabs
      const tabIds = tabsToStash.map(tab => tab.id).filter(id => id !== undefined) as number[];
      chrome.tabs.remove(tabIds);
      
      sendResponse({success: true, stashedCount: tabsToStash.length});
    });
    return true; // Keep message channel open for async response
  }
  
  if (request.action === 'restoreTab') {
    chrome.tabs.create({url: request.url});
    sendResponse({success: true});
  }
  
  if (request.action === 'updateBlockingRules') {
    updateBlockingRules(request.siteGroups, request.blockerMode, request.enabledSites);
    sendResponse({success: true});
  }
  
  if (request.action === 'startFocusTimer') {
    // Clear any existing alarms
    chrome.alarms.clearAll();
    
    // Set up break reminder alarms for 25-minute focus timer
    chrome.alarms.create('testReminder1Min', { delayInMinutes: 1 }); // Test at 1 minute
    chrome.alarms.create('breakReminder5Min', { delayInMinutes: 20 }); // 20 minutes = 5 minutes left
    chrome.alarms.create('breakReminder1Min', { delayInMinutes: 24 }); // 24 minutes = 1 minute left
    chrome.alarms.create('focusTimer', { delayInMinutes: 25 }); // Timer completion
    
    console.log('Focus timer alarms set: 1min (test), 20min (5min warning), 24min (1min warning), 25min (complete)');
    sendResponse({success: true});
  }
  
  if (request.action === 'startBreakTimer') {
    // Clear any existing alarms
    chrome.alarms.clearAll();
    
    // Set up break timer (5 minutes)
    chrome.alarms.create('breakTimer', { delayInMinutes: 5 });
    
    console.log('Break timer alarm set: 5min (complete)');
    sendResponse({success: true});
  }
  
  if (request.action === 'stopTimer') {
    // Clear all alarms when timer is stopped/paused
    chrome.alarms.clearAll();
    console.log('All timer alarms cleared');
    sendResponse({success: true});
  }
  
  // Handle offscreen soundscape playback
  if (request.action === 'playBackgroundSoundscape') {
    await createOffscreenDocument();
    
    try {
      // Send message directly to offscreen document
      const response = await chrome.runtime.sendMessage({
        action: 'playOffscreenSoundscape',
        soundscapeUrl: request.soundscapeUrl,
        volume: request.volume || 0.5
      });
      
      // If successful, store sound info for overlay management
      if (response.success) {
        // Extract sound name from URL for original sounds, or use provided name for new sounds
        let soundName = extractSoundNameFromUrl(request.soundscapeUrl);
        console.log('🔍 Original sound extraction result:', soundName, 'for URL:', request.soundscapeUrl);
        
        // If no sound name extracted (new sounds), try to get it from the URL path
        if (!soundName) {
          soundName = extractNewSoundNameFromUrl(request.soundscapeUrl);
          console.log('🔍 New sound extraction result:', soundName, 'for URL:', request.soundscapeUrl);
        }
        
        console.log('🎵 Final sound name to be stored:', soundName);
        
        if (soundName) {
          // Clear any existing sound data first
          await chrome.storage.local.remove(['currentPlayingSound', 'activeSound', 'overlayEnabled']);
          
          // Store current sound in chrome storage (both keys for consistency)
          await chrome.storage.local.set({ 
            currentPlayingSound: soundName,
            activeSound: soundName,
            overlayEnabled: true 
          });
          
          console.log('💾 Stored new sound in storage:', soundName);
          
          // Update extension badge for debugging
          chrome.action.setBadgeText({ text: soundName.substring(0, 3) });
          chrome.action.setBadgeBackgroundColor({ color: '#4338ca' });
          
          // Show overlay immediately if popup is not open
          console.log('🔍 Current popup state:', isPopupOpen);
          if (!isPopupOpen) {
            console.log('🎵 Popup not open, showing overlay immediately');
            await showOverlayOnAllTabs(soundName, false);
          } else {
            console.log('🎵 Popup is open, overlay will show when popup closes');
          }
        }
      }
      
      sendResponse(response);
    } catch (error: any) {
      sendResponse({success: false, error: error.message});
    }
    return true;
  }
  
  if (request.action === 'stopBackgroundSoundscape') {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'stopOffscreenSoundscape'
      });
      
      // If successful, hide overlay on all tabs and clear storage
      if (response.success) {
        await hideOverlayOnAllTabs();
        // Clear sound data from storage
        await chrome.storage.local.remove(['currentPlayingSound', 'activeSound', 'overlayEnabled']);
        // Clear badge
        chrome.action.setBadgeText({ text: '' });
      }
      
      sendResponse(response);
    } catch (error: any) {
      sendResponse({success: false, error: error.message});
    }
    return true;
  }
  
  if (request.action === 'setBackgroundSoundscapeVolume') {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'setOffscreenVolume',
        volume: request.volume
      });
      sendResponse(response);
    } catch (error: any) {
      sendResponse({success: false, error: error.message});
    }
    return true;
  }
  
  if (request.action === 'pauseBackgroundSoundscape') {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'pauseOffscreenSoundscape'
      });
      
      // If successful, update overlay mute state on all tabs
      if (response.success) {
        await updateOverlayMuteStateOnAllTabs(true);
      }
      
      sendResponse(response);
    } catch (error: any) {
      sendResponse({success: false, error: error.message});
    }
    return true;
  }
  
  if (request.action === 'resumeBackgroundSoundscape') {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'resumeOffscreenSoundscape'
      });
      
      // If successful, update overlay mute state on all tabs
      if (response.success) {
        await updateOverlayMuteStateOnAllTabs(false);
      }
      
      sendResponse(response);
    } catch (error: any) {
      sendResponse({success: false, error: error.message});
    }
    return true;
  }
  
  if (request.action === 'checkOffscreenExists') {
    try {
      const exists = await chrome.offscreen.hasDocument();
      sendResponse({ offscreenExists: exists });
    } catch (error) {
      sendResponse({ offscreenExists: false });
    }
    return true;
  }
});

// Update site blocking rules
function updateBlockingRules(siteGroups: any, blockerMode: string, enabledSites: string[]) {
  const rules: chrome.declarativeNetRequest.Rule[] = [];
  let ruleId = 1;
  
  if (blockerMode === 'blocker') {
    // Block mode - block enabled site groups
    Object.entries(siteGroups).forEach(([groupName, group]: [string, any]) => {
      if (group.enabled) {
        group.sites.forEach((site: string) => {
          rules.push({
            id: ruleId++,
            priority: 1,
            action: { type: chrome.declarativeNetRequest.RuleActionType.BLOCK },
            condition: {
              urlFilter: `*://*.${site}/*`,
              resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
            }
          });
        });
      }
    });
  } else {
    // Allow-only mode - block everything except enabled sites
    rules.push({
      id: ruleId++,
      priority: 1,
      action: { type: chrome.declarativeNetRequest.RuleActionType.BLOCK },
      condition: {
        urlFilter: '*://*/*',
        resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME],
        excludedRequestDomains: enabledSites
      }
    });
  }
  
  // Update the rules
  chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: Array.from({length: 1000}, (_, i) => i + 1), // Remove all existing rules
    addRules: rules
  }).catch(console.error);
}

// Track popup state
let isPopupOpen = false;

// Handle extension icon click
chrome.action.onClicked.addListener(() => {
  console.log('🔍 Extension icon clicked - setting popup open');
  isPopupOpen = true;
  // Hide overlay when popup opens
  hideOverlayOnAllTabs();
});

// Detect when popup closes
chrome.runtime.onConnect.addListener((port) => {
  if (port.name === 'popup') {
    console.log('🔍 Popup connected - setting popup open');
    isPopupOpen = true;
    // Hide overlay when popup connects
    hideOverlayOnAllTabs();
    
    port.onDisconnect.addListener(() => {
      console.log('🔍 Popup disconnected - setting popup closed');
      isPopupOpen = false;
      // Show overlay when popup disconnects (after a small delay)
      setTimeout(() => checkAndShowOverlay(), 500);
    });
  }
});

// Listen for storage changes to handle popup sound updates
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.activeSound) {
    console.log('🔍 Storage change detected for activeSound:', changes.activeSound);
    
    // If popup is not open and there's a new active sound, show overlay
    if (!isPopupOpen && changes.activeSound.newValue) {
      console.log('🎵 New active sound detected, showing overlay:', changes.activeSound.newValue);
      setTimeout(() => showOverlayOnAllTabs(changes.activeSound.newValue, false), 100);
    } else if (!isPopupOpen && !changes.activeSound.newValue) {
      console.log('🎵 Active sound cleared, hiding overlay');
      setTimeout(() => hideOverlayOnAllTabs(), 100);
    }
  }
});

// Listen for new tab creation to show overlay on new tabs
chrome.tabs.onCreated.addListener(async (tab) => {
  if (tab.id && tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://') && !tab.url.startsWith('moz-extension://')) {
    console.log('🆕 New tab created:', tab.id, tab.url);
    
    // Check if there's an active sound and popup is not open
    if (!isPopupOpen) {
      try {
        const result = await chrome.storage.local.get(['activeSound', 'currentPlayingSound']);
        const soundName = result.activeSound || result.currentPlayingSound;
        
        if (soundName) {
          console.log('🎵 Showing overlay on new tab for sound:', soundName);
          // Wait a bit for the content script to load, then show overlay
          setTimeout(() => {
            chrome.tabs.sendMessage(tab.id, {
              action: 'showSoundOverlay',
              soundName,
              isMuted: false
            }).catch(error => {
              console.log('⚠️ Could not show overlay on new tab immediately, will retry later:', error);
            });
          }, 1000);
        }
      } catch (error) {
        console.error('❌ Error checking sound for new tab:', error);
      }
    }
  }
});

// Listen for tab updates to show overlay when pages finish loading
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://') && !tab.url.startsWith('moz-extension://')) {
    console.log('📄 Tab finished loading:', tabId, tab.url);
    
    // Check if there's an active sound and popup is not open
    if (!isPopupOpen) {
      try {
        const result = await chrome.storage.local.get(['activeSound', 'currentPlayingSound']);
        const soundName = result.activeSound || result.currentPlayingSound;
        
        if (soundName) {
          console.log('🎵 Showing overlay on loaded tab for sound:', soundName);
          // Wait a bit for the content script to be ready, then show overlay
          setTimeout(() => {
            chrome.tabs.sendMessage(tabId, {
              action: 'showSoundOverlay',
              soundName,
              isMuted: false
            }).catch(error => {
              console.log('⚠️ Could not show overlay on loaded tab:', error);
            });
          }, 500);
        }
      } catch (error) {
        console.error('❌ Error checking sound for loaded tab:', error);
      }
    }
  }
});

// Function to check if overlay should be shown
async function checkAndShowOverlay() {
  if (!isPopupOpen) {
    try {
      const result = await chrome.storage.local.get(['currentPlayingSound', 'activeSound', 'overlayEnabled']);
      console.log('🔍 checkAndShowOverlay - Storage result:', result);
      
      // Check both currentPlayingSound (from background) and activeSound (from popup)
      const soundName = result.currentPlayingSound || result.activeSound;
      
      if (soundName && result.overlayEnabled !== false) {
        console.log('🎵 Showing overlay for sound:', soundName);
        await showOverlayOnAllTabs(soundName, false);
      }
    } catch (error) {
      console.error('❌ Error in checkAndShowOverlay:', error);
    }
  }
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
    return null;
  }
}

// Helper function to extract new sound name from URL
function extractNewSoundNameFromUrl(url: string): string | null {
  try {
    const urlParts = url.split('/');
    const filename = urlParts[urlParts.length - 1];
    
    // Remove .mp3 extension
    const soundName = filename.replace(/\.mp3$/, '');
    
    // Return the actual sound name from the filename
    return soundName || null;
  } catch (error) {
    return null;
  }
}

// Helper function to show overlay on all tabs
async function showOverlayOnAllTabs(soundName: string, isMuted: boolean): Promise<void> {
  try {
    console.log('🌐 Getting all tabs for overlay injection...');
    const tabs = await chrome.tabs.query({});
    console.log(`📋 Found ${tabs.length} tabs`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const tab of tabs) {
      if (tab.id && tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://') && !tab.url.startsWith('moz-extension://')) {
        try {
          console.log(`📤 Sending overlay message to tab ${tab.id}: ${tab.url}`);
          
          // Try to send message to content script with retry mechanism
          let messageSent = false;
          let retryCount = 0;
          const maxRetries = 3;
          
          while (!messageSent && retryCount < maxRetries) {
            try {
              await chrome.tabs.sendMessage(tab.id, {
                action: 'showSoundOverlay',
                soundName,
                isMuted
              });
              
              messageSent = true;
              successCount++;
              console.log(`✅ Overlay message sent successfully to tab ${tab.id} (attempt ${retryCount + 1})`);
            } catch (error) {
              retryCount++;
              console.log(`🔄 Attempt ${retryCount} failed for tab ${tab.id}, retrying in ${retryCount * 500}ms...`);
              
              if (retryCount < maxRetries) {
                // Wait before retry, with increasing delay
                await new Promise(resolve => setTimeout(resolve, retryCount * 500));
              } else {
                errorCount++;
                console.log(`⚠️ Could not send overlay message to tab ${tab.id} after ${maxRetries} attempts:`, error);
              }
            }
          }
        } catch (error) {
          errorCount++;
          console.log(`⚠️ Could not send overlay message to tab ${tab.id} (${tab.url}):`, error);
        }
      } else {
        console.log(`⏭️ Skipping tab ${tab.id}: ${tab.url} (system tab)`);
      }
    }
    
    console.log(`🎯 Overlay message summary: ${successCount} success, ${errorCount} errors`);
  } catch (error) {
    console.error('❌ Error showing overlay on all tabs:', error);
  }
}

// Helper function to hide overlay on all tabs
async function hideOverlayOnAllTabs(): Promise<void> {
  try {
    const tabs = await chrome.tabs.query({});
    
    for (const tab of tabs) {
      if (tab.id) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            action: 'hideSoundOverlay'
          });
        } catch (error) {
          // Ignore errors for tabs that don't have content script
          console.log(`Could not send hide overlay message to tab ${tab.id}`);
        }
      }
    }
  } catch (error) {
    console.error('Error hiding overlay on all tabs:', error);
  }
}

// Helper function to update overlay mute state on all tabs
async function updateOverlayMuteStateOnAllTabs(isMuted: boolean): Promise<void> {
  try {
    const tabs = await chrome.tabs.query({});
    
    for (const tab of tabs) {
      if (tab.id) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            action: 'updateSoundOverlayMuteState',
            isMuted
          });
        } catch (error) {
          // Ignore errors for tabs that don't have content script
          console.log(`Could not send mute state update to tab ${tab.id}`);
        }
      }
    }
  } catch (error) {
    console.error('Error updating overlay mute state on all tabs:', error);
  }
}

export {}; 