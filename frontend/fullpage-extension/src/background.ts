import { configureStore, Store } from '@reduxjs/toolkit';
import { rootReducer, RootState } from './store'; // Import your root reducer and type

// Message types
interface GetStateMessage {
  type: 'GET_STATE';
}

interface DispatchActionMessage {
  type: 'DISPATCH_ACTION';
  action: any;
}

type BackgroundMessage = GetStateMessage | DispatchActionMessage;

interface MessageResponse {
  success: boolean;
  state?: RootState;
  error?: string;
}

// Single source of truth - background script maintains the state
let backgroundStore: Store<RootState> | null = null;

// Initialize store in background
const initializeBackgroundStore = async (): Promise<void> => {
  try {
    // Load persisted state from storage
    const result = await new Promise<{reduxState?: RootState}>((resolve) => {
      chrome.storage.local.get(['reduxState'], (items) => {
        resolve(items as {reduxState?: RootState});
      });
    });
    const preloadedState: RootState | undefined = result.reduxState || undefined;
    
    backgroundStore = configureStore({
      reducer: rootReducer,
      preloadedState,
      // Remove your persistStateToStorage middleware - we'll handle persistence here
      middleware: (getDefaultMiddleware) => getDefaultMiddleware({
        serializableCheck: {
          // Ignore these action types for serialization checks
          ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        },
      })
    });
    
    // Persist state changes to storage
    backgroundStore.subscribe(() => {
      if (backgroundStore) {
        const state = backgroundStore.getState();
        chrome.storage.local.set({ reduxState: state }, () => {
          if (chrome.runtime.lastError) {
            console.error('[Background] Failed to persist state:', chrome.runtime.lastError);
          }
        });
      }
    });
    
    console.log('[Background] Store initialized with state:', backgroundStore.getState());
  } catch (error) {
    console.error('[Background] Failed to initialize store:', error);
  }
};

// Initialize on startup
initializeBackgroundStore();

// Handle messages from tabs
chrome.runtime.onMessage.addListener((
  message: BackgroundMessage, 
  sender: chrome.runtime.MessageSender, 
  sendResponse: (response: MessageResponse) => void
): boolean => {
  switch (message.type) {
    case 'GET_STATE':
      // Send current state to requesting tab
      if (backgroundStore) {
        sendResponse({ 
          success: true, 
          state: backgroundStore.getState() 
        });
      } else {
        sendResponse({ 
          success: false, 
          error: 'Store not initialized' 
        });
      }
      break;
      
    case 'DISPATCH_ACTION':
      // Dispatch action to background store
      if (backgroundStore) {
        try {
          console.log('[Background] Dispatching action:', message.action);
          backgroundStore.dispatch(message.action);
          
          const newState = backgroundStore.getState();
          
          // Broadcast state update to all tabs
          broadcastStateToAllTabs(newState, sender.tab?.id);
          
          sendResponse({ 
            success: true, 
            state: newState 
          });
        } catch (error) {
          console.error('[Background] Error dispatching action:', error);
          sendResponse({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      } else {
        sendResponse({ 
          success: false, 
          error: 'Store not initialized' 
        });
      }
      break;
      
    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }
  
  return true; // Keep message channel open for async response
});

// Broadcast state to all tabs except the sender
const broadcastStateToAllTabs = (state: RootState, senderTabId?: number): void => {
  chrome.tabs.query({}, (tabs: chrome.tabs.Tab[]) => {
    tabs.forEach(tab => {
      // Don't send back to the tab that triggered the action
      if (tab.id && tab.id !== senderTabId) {
        chrome.tabs.sendMessage(tab.id, {
          type: 'STATE_UPDATED',
          state: state
        }, () => {
          if (chrome.runtime.lastError) {
            // Tab might be closed or not ready, ignore errors
          }
        });
      }
    });
  });
};

// Handle tab visibility changes for rehydration
chrome.tabs.onActivated.addListener((activeInfo: chrome.tabs.TabActiveInfo) => {
  if (backgroundStore) {
    // Send fresh state when tab becomes active
    chrome.tabs.sendMessage(activeInfo.tabId, {
      type: 'STATE_UPDATED',
      state: backgroundStore.getState()
    }, () => {
      if (chrome.runtime.lastError) {
        // Tab might not be ready yet
      }
    });
  }
});

// Handle extension startup/install
chrome.runtime.onStartup.addListener(() => {
  console.log('[Background] Extension startup');
  if (!backgroundStore) {
    initializeBackgroundStore();
  }
});

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Background] Extension installed');
  if (!backgroundStore) {
    initializeBackgroundStore();
  }
});

let offscreenDocumentCreated = false;

async function createOffscreenDocument() {
  if (offscreenDocumentCreated) {
    return;
  }

  try {
    await (chrome as any).offscreen.createDocument({
      url: (chrome as any).runtime.getURL('offscreen.html'),
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Persistent soundscape audio playback for focus sessions'
    });
    offscreenDocumentCreated = true;
    console.log('Offscreen document created for audio playback');
    
    // Add a delay to ensure the offscreen document is ready
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Offscreen document should now be ready to receive messages');
  } catch (error) {
    console.error('Error creating offscreen document:', error);
  }
}

async function closeOffscreenDocument() {
  if (!offscreenDocumentCreated) {
    return;
  }

  try {
    await (chrome as any).offscreen.closeDocument();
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
console.log('🔧 Background script: Setting up message listener');
chrome.runtime.onMessage.addListener((request: any, sender: any, sendResponse: any): void => {
  (async () => {
    console.log('🔧 Background script: Message listener called');
    console.log('🔧 Background script received message:', request);
    console.log('🔧 Background script sender:', sender);
    
    // Check if request is valid
    if (!request) {
      console.error('🔧 Background script received undefined/null request');
      sendResponse({ success: false, error: 'Invalid request' });
      return;
    }
    
    console.log('🔧 Background script received action:', request.action);
    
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
        
        // Store stashed tabs in local storage (instant)
        chrome.storage.local.get(['stashedTabs'], (result) => {
          const currentStashed = result.stashedTabs || [];
          const stashedTabData = tabsToStash.map(tab => ({
            tabId: `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            title: tab.title || 'Untitled',
            url: tab.url || '',
            favicon: tab.favIconUrl || '',
            stashedAt: new Date().toISOString(),
            createdAt: new Date().toISOString()
          }));
          const newStashed = [...currentStashed, ...stashedTabData];
          chrome.storage.local.set({stashedTabs: newStashed});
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
    
    // Handle background soundscape playback using offscreen document
    if (request.action === 'playBackgroundSoundscape') {
      await ensureOffscreen();
      
      try {
        // Send message to offscreen document with correct action name
        await (chrome as any).runtime.sendMessage({
          action: 'playOffscreenSoundscape',
          soundscapeUrl: request.soundscapeUrl,
          volume: request.volume
        });
        console.log('🎵 Sent playOffscreenSoundscape message to offscreen document');
      } catch (error) {
        console.error('🎵 Error sending message to offscreen:', error);
      }
      
      sendResponse({ success: true });
      return true;
    }
    
    if (request.action === 'stopBackgroundSoundscape') {
      await ensureOffscreen();
      try {
        await (chrome as any).runtime.sendMessage({ action: 'stopOffscreenSoundscape' });
        console.log('🎵 Sent stopOffscreenSoundscape message to offscreen document');
      } catch (error) {
        console.error('🎵 Error sending stop message to offscreen:', error);
      }
      sendResponse({ success: true });
      return true;
    }
    
    if (request.action === 'pauseBackgroundSoundscape') {
      await ensureOffscreen();
      try {
        await (chrome as any).runtime.sendMessage({ action: 'pauseOffscreenSoundscape' });
        console.log('🎵 Sent pauseOffscreenSoundscape message to offscreen document');
      } catch (error) {
        console.error('🎵 Error sending pause message to offscreen:', error);
      }
      sendResponse({ success: true });
      return true;
    }
    
    if (request.action === 'resumeBackgroundSoundscape') {
      await ensureOffscreen();
      try {
        await (chrome as any).runtime.sendMessage({ action: 'resumeOffscreenSoundscape' });
        console.log('🎵 Sent resumeOffscreenSoundscape message to offscreen document');
      } catch (error) {
        console.error('🎵 Error sending resume message to offscreen:', error);
      }
      sendResponse({ success: true });
      return true;
    }
    
    if (request.action === 'setBackgroundSoundscapeVolume') {
      await ensureOffscreen();
      try {
        await (chrome as any).runtime.sendMessage({
          action: 'setOffscreenVolume',
          volume: request.volume
        });
        console.log('🎵 Sent setOffscreenVolume message to offscreen document');
      } catch (error) {
        console.error('🎵 Error sending volume message to offscreen:', error);
      }
      sendResponse({ success: true });
      return true;
    }
    
    if (request.action === 'checkOffscreenExists') {
      try {
        const exists = await (chrome as any).offscreen.hasDocument();
        sendResponse({ offscreenExists: exists });
      } catch (error) {
        console.error('Error checking offscreen document existence:', error);
        sendResponse({ offscreenExists: false });
      }
      return true;
    }
  })();
  // Do not return a Promise
});

// Update site blocking rules
function updateBlockingRules(siteGroups: any, blockerMode: string, enabledSites: string[]) {
  const rules: chrome.declarativeNetRequest.Rule[] = [];
  let ruleId = 1;
  const blockPageUrl = chrome.runtime.getURL('block.html');
  
  if (blockerMode === 'blocker') {
    // Block mode - block enabled site groups
    Object.entries(siteGroups).forEach(([groupName, group]: [string, any]) => {
      if (group.enabled) {
        group.sites.forEach((site: string) => {
          // Redirect base domain, all subdomains, and all paths to block.html
          rules.push({
            id: ruleId++,
            priority: 1,
            action: { type: chrome.declarativeNetRequest.RuleActionType.REDIRECT, redirect: { url: blockPageUrl } },
            condition: {
              urlFilter: `|http://` + site + `|https://` + site + `|http://*.` + site + `|https://*.` + site,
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
      action: { type: chrome.declarativeNetRequest.RuleActionType.REDIRECT, redirect: { url: blockPageUrl } },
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
// Remove any duplicate onChanged or onMessage listeners
// Use the correct signature for chrome.storage.onChanged.addListener
// @ts-ignore: Chrome's API expects (changes, namespace)
chrome.storage.onChanged.addListener(function(changes, namespace) {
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
        const result = await chrome.storage.local.get(['activeSound', 'overlayEnabled']);
        if (result.activeSound && result.overlayEnabled) {
          console.log('🎵 Showing overlay on new tab for active sound:', result.activeSound);
          // Wait a bit for the tab to fully load
          setTimeout(async () => {
            try {
              await chrome.tabs.sendMessage(tab.id!, {
                action: 'showSoundOverlay',
                soundName: result.activeSound,
                isMuted: false
              });
            } catch (error) {
              // Tab might not have content script yet, ignore
            }
          }, 1000);
        }
      } catch (error) {
        console.error('Error checking active sound for new tab:', error);
      }
    }
  }
});

// Check if we should show overlay when popup closes
async function checkAndShowOverlay() {
  try {
    const result = await chrome.storage.local.get(['activeSound', 'overlayEnabled']);
    if (result.activeSound && result.overlayEnabled) {
      console.log('🎵 Showing overlay for active sound:', result.activeSound);
      await showOverlayOnAllTabs(result.activeSound, false);
    }
  } catch (error) {
    console.error('Error checking overlay state:', error);
  }
}

// Helper functions for sound name extraction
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

function extractNewSoundNameFromUrl(url: string): string | null {
  try {
    // Extract from new sound URLs like /audio/soundscapes/Binaural/Alpha 129-141Hz.mp3
    const match = url.match(/\/audio\/soundscapes\/([^\/]+)\/([^\/]+)\.mp3$/);
    if (match) {
      return match[2]; // Return the filename without extension
    }
    return null;
  } catch (error) {
    return null;
  }
}

// Show overlay on all tabs
async function showOverlayOnAllTabs(soundName: string, isMuted: boolean): Promise<void> {
  try {
    const tabs = await chrome.tabs.query({});
    
    for (const tab of tabs) {
      if (tab.id && tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            action: 'showSoundOverlay',
            soundName: soundName,
            isMuted: isMuted
          });
        } catch (error) {
          // Tab might not have content script, ignore
        }
      }
    }
  } catch (error) {
    console.error('Error showing overlay on tabs:', error);
  }
}

// Hide overlay on all tabs
async function hideOverlayOnAllTabs(): Promise<void> {
  try {
    const tabs = await chrome.tabs.query({});
    
    for (const tab of tabs) {
      if (tab.id && tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            action: 'hideSoundOverlay'
          });
        } catch (error) {
          // Tab might not have content script, ignore
        }
      }
    }
  } catch (error) {
    console.error('Error hiding overlay on tabs:', error);
  }
}

// Update overlay mute state on all tabs
async function updateOverlayMuteStateOnAllTabs(isMuted: boolean): Promise<void> {
  try {
    const tabs = await chrome.tabs.query({});
    
    for (const tab of tabs) {
      if (tab.id && tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            action: 'updateSoundOverlayMuteState',
            isMuted: isMuted
          });
        } catch (error) {
          // Tab might not have content script, ignore
        }
      }
    }
  } catch (error) {
    console.error('Error updating overlay mute state on tabs:', error);
  }
}

async function ensureOffscreen() {
  try {
    const exists = await (chrome as any).offscreen.hasDocument();
    console.log('🔍 Offscreen document exists:', exists);
    if (!exists) {
      await createOffscreenDocument();
    }
  } catch (error) {
    console.error('Error ensuring offscreen document exists:', error);
    // Try to create it anyway
    await createOffscreenDocument();
  }
} 