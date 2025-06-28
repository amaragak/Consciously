// Background script for Chrome extension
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
    stashedTabs: []
  });
});

// Handle timer alarms
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'focusTimer' || alarm.name === 'breakTimer') {
    // Show notification when timer completes
    chrome.notifications.create({
      type: 'basic',
      iconUrl: '/icons/icon-48.png',
      title: 'conciously Timer',
      message: alarm.name === 'focusTimer' ? 'Focus session complete! Time for a break.' : 'Break time over! Ready to focus?'
    });
    
    // Play notification sound
    chrome.storage.sync.get(['soundEnabled'], (result) => {
      if (result.soundEnabled) {
        // Create audio notification
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs[0]?.id) {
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