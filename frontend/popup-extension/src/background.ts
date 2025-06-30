// Background script for Chrome extension
// Global audio element for persistent playback
let backgroundAudio: HTMLAudioElement | null = null;
let currentSoundscapeUrl: string | null = null;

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
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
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
  
  // Handle background soundscape playback
  if (request.action === 'playBackgroundSoundscape') {
    const { soundscapeUrl, volume } = request;
    
    // Stop current audio if playing
    if (backgroundAudio) {
      backgroundAudio.pause();
      backgroundAudio = null;
    }
    
    // Create new audio element for background playback
    backgroundAudio = new Audio(soundscapeUrl);
    backgroundAudio.loop = true;
    backgroundAudio.volume = volume || 0.5;
    currentSoundscapeUrl = soundscapeUrl;
    
    backgroundAudio.play().then(() => {
      console.log('Background soundscape started:', soundscapeUrl);
      sendResponse({success: true});
    }).catch((error) => {
      console.error('Error playing background soundscape:', error);
      sendResponse({success: false, error: error.message});
    });
    
    return true; // Keep message channel open for async response
  }
  
  if (request.action === 'stopBackgroundSoundscape') {
    if (backgroundAudio) {
      backgroundAudio.pause();
      backgroundAudio = null;
      currentSoundscapeUrl = null;
      console.log('Background soundscape stopped');
    }
    sendResponse({success: true});
  }
  
  if (request.action === 'setBackgroundSoundscapeVolume') {
    if (backgroundAudio) {
      backgroundAudio.volume = Math.max(0, Math.min(1, request.volume));
      console.log('Background soundscape volume set to:', request.volume);
    }
    sendResponse({success: true});
  }
  
  if (request.action === 'pauseBackgroundSoundscape') {
    if (backgroundAudio) {
      backgroundAudio.pause();
      console.log('Background soundscape paused');
    }
    sendResponse({success: true});
  }
  
  if (request.action === 'resumeBackgroundSoundscape') {
    if (backgroundAudio) {
      backgroundAudio.play().then(() => {
        console.log('Background soundscape resumed');
        sendResponse({success: true});
      }).catch((error) => {
        console.error('Error resuming background soundscape:', error);
        sendResponse({success: false, error: error.message});
      });
    } else {
      sendResponse({success: false, error: 'No background audio to resume'});
    }
    return true; // Keep message channel open for async response
  }
  
  if (request.action === 'getBackgroundSoundscapeStatus') {
    sendResponse({
      isPlaying: backgroundAudio ? !backgroundAudio.paused : false,
      currentUrl: currentSoundscapeUrl,
      volume: backgroundAudio ? backgroundAudio.volume : 0
    });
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

// Handle extension icon click
chrome.action.onClicked.addListener(() => {
  // This is handled by the popup, but we can add additional logic here if needed
  console.log('Extension icon clicked');
});

export {}; 