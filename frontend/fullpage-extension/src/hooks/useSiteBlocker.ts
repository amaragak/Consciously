import { useState, useEffect } from 'react';
import { SitePreferencesService } from '../services/SitePreferencesService';

interface SiteGroup {
  sites: string[];
  enabled: boolean;
}

interface SiteGroups {
  [key: string]: SiteGroup;
}

type BlockerMode = 'blocker' | 'enabler';

const defaultSiteGroups: SiteGroups = {
  Social: { sites: ['facebook.com', 'instagram.com', 'twitter.com', 'linkedin.com', 'reddit.com', 'tiktok.com'], enabled: false },
  Entertainment: { sites: ['youtube.com', 'netflix.com', 'twitch.tv', 'hulu.com', 'disney.com'], enabled: false },
  News: { sites: ['cnn.com', 'bbc.com', 'reuters.com', 'nytimes.com', 'washingtonpost.com'], enabled: false },
  Shopping: { sites: ['amazon.com', 'ebay.com', 'etsy.com', 'walmart.com', 'target.com'], enabled: false },
  Gaming: { sites: ['steam.com', 'twitch.tv', 'ign.com', 'gamespot.com', 'polygon.com'], enabled: false }
};

export const useSiteBlocker = () => {
  const [blockerMode, setBlockerMode] = useState<BlockerMode>('blocker');
  const [siteGroups, setSiteGroups] = useState<SiteGroups>(defaultSiteGroups);
  const [enabledSites, setEnabledSites] = useState<string[]>(['github.com', 'stackoverflow.com']);
  const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({});

  // Function to notify all tabs about blocking rule changes
  const notifyTabsOfBlockingChanges = (siteGroups: SiteGroups, blockerMode: BlockerMode, enabledSites: string[]) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          if (tab.id && tab.url && !tab.url.startsWith('chrome://')) {
            chrome.tabs.sendMessage(tab.id, {
              action: 'updateBlockingRules',
              siteGroups,
              blockerMode,
              enabledSites
            }).catch(() => {
              // Ignore errors for tabs that don't have content script
            });
          }
        });
      });
    }
  };

  // Helper function to save site preferences to backend
  const saveSitePreferences = async (updates: {
    siteGroups?: SiteGroups;
    blockerMode?: BlockerMode;
    enabledSites?: string[];
  }) => {
    const updatedPrefs = {
      siteGroups: updates.siteGroups || siteGroups,
      blockerMode: updates.blockerMode || blockerMode,
      enabledSites: updates.enabledSites || enabledSites
    };
    
    // Update Chrome storage immediately for instant UI feedback
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.set({
        siteGroups: updatedPrefs.siteGroups,
        blockerMode: updatedPrefs.blockerMode,
        enabledSites: updatedPrefs.enabledSites,
        lastUpdate: Date.now() // Add timestamp to track when user made changes
      });
      console.log('Saved to Chrome storage with timestamp:', updatedPrefs);
    }
    
    // Notify all tabs about the change immediately
    notifyTabsOfBlockingChanges(updatedPrefs.siteGroups, updatedPrefs.blockerMode, updatedPrefs.enabledSites);
    
    // Save to backend in background
    try {
      await SitePreferencesService.updateSitePreferences(updatedPrefs);
      console.log('Saved to backend:', updatedPrefs);
    } catch (error) {
      console.log('Backend save failed, but Chrome storage updated:', error);
    }
  };

  // Load initial site preferences
  const loadSitePreferences = async () => {
    // Load from Chrome storage first for immediate UI
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.get(['siteGroups', 'blockerMode', 'enabledSites'], (chromeResult) => {
        console.log('Loaded from Chrome storage:', chromeResult);
        
        // Use stored data or fallback to defaults
        const loadedGroups = chromeResult.siteGroups || defaultSiteGroups;
        const loadedMode = chromeResult.blockerMode || 'blocker';
        const loadedSites = chromeResult.enabledSites || ['github.com', 'stackoverflow.com'];
        
        // Merge stored groups with defaults to ensure all groups exist
        const mergedGroups = { ...defaultSiteGroups };
        if (chromeResult.siteGroups) {
          Object.keys(chromeResult.siteGroups).forEach(groupName => {
            mergedGroups[groupName] = chromeResult.siteGroups[groupName];
          });
        }
        
        setSiteGroups(mergedGroups);
        setBlockerMode(loadedMode);
        setEnabledSites(loadedSites);
        
        console.log('Applied site groups:', mergedGroups);
        console.log('Applied blocker mode:', loadedMode);
        console.log('Applied enabled sites:', loadedSites);
      });
    }

    // Also load from backend and sync (but don't overwrite recent user changes)
    try {
      const sitePrefsResult = await SitePreferencesService.getSitePreferences();
      if (sitePrefsResult.success && sitePrefsResult.data) {
        console.log('Loaded from backend:', sitePrefsResult.data);
        
        // Only update Chrome storage with backend data, don't update UI state immediately
        // This prevents overwriting user changes that happened during the backend call
        if (typeof chrome !== 'undefined' && chrome.storage) {
          chrome.storage.sync.set({
            backendSiteGroups: sitePrefsResult.data.siteGroups,
            backendBlockerMode: sitePrefsResult.data.blockerMode,
            backendEnabledSites: sitePrefsResult.data.enabledSites
          });
        }
        
        console.log('Backend data cached, UI state preserved');
      }
    } catch (error) {
      console.log('Backend not available, using Chrome storage only:', error);
    }
  };

  // Site group management
  const toggleSiteGroup = async (groupName: string): Promise<void> => {
    console.log(`Toggling site group: ${groupName}`);
    console.log('Current state:', siteGroups[groupName]?.enabled);
    
    const newSiteGroups = {
      ...siteGroups,
      [groupName]: {
        ...siteGroups[groupName],
        enabled: !siteGroups[groupName].enabled
      }
    };
    
    console.log('New state:', newSiteGroups[groupName].enabled);
    
    // Update state immediately for instant UI feedback
    setSiteGroups(newSiteGroups);
    
    // Save to Chrome storage immediately (don't wait for backend)
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.set({
        siteGroups: newSiteGroups,
        blockerMode,
        enabledSites
      });
      console.log('Immediately saved to Chrome storage');
    }
    
    // Save to backend in background without awaiting
    saveSitePreferences({ siteGroups: newSiteGroups }).catch(error => {
      console.log('Backend save failed for toggle:', error);
    });
  };

  const addSiteToGroup = async (groupName: string, site: string): Promise<void> => {
    const newSiteGroups = {
      ...siteGroups,
      [groupName]: {
        ...siteGroups[groupName],
        sites: [...siteGroups[groupName].sites, site]
      }
    };
    
    setSiteGroups(newSiteGroups);
    
    // Save to backend
    await saveSitePreferences({ siteGroups: newSiteGroups });
  };

  const removeSiteFromGroup = async (groupName: string, siteIndex: number): Promise<void> => {
    const newSiteGroups = {
      ...siteGroups,
      [groupName]: {
        ...siteGroups[groupName],
        sites: siteGroups[groupName].sites.filter((_, index) => index !== siteIndex)
      }
    };
    
    setSiteGroups(newSiteGroups);
    
    // Save to backend
    await saveSitePreferences({ siteGroups: newSiteGroups });
  };

  const addCustomGroup = async (groupName: string): Promise<void> => {
    if (groupName && !siteGroups[groupName]) {
      const newSiteGroups = {
        ...siteGroups,
        [groupName]: { sites: [], enabled: false }
      };
      
      setSiteGroups(newSiteGroups);
      
      // Save to backend
      await saveSitePreferences({ siteGroups: newSiteGroups });
    }
  };

  // Blocker mode management
  const handleBlockerModeChange = async (mode: BlockerMode): Promise<void> => {
    setBlockerMode(mode);
    
    // Save to backend
    await saveSitePreferences({ blockerMode: mode });
  };

  // Enabled sites management (for enabler mode)
  const addEnabledSite = async (site: string): Promise<void> => {
    const newEnabledSites = [...enabledSites, site];
    setEnabledSites(newEnabledSites);
    
    // Save to backend
    await saveSitePreferences({ enabledSites: newEnabledSites });
  };

  const removeEnabledSite = async (index: number): Promise<void> => {
    const newEnabledSites = enabledSites.filter((_, i) => i !== index);
    setEnabledSites(newEnabledSites);
    
    // Save to backend
    await saveSitePreferences({ enabledSites: newEnabledSites });
  };

  // UI helpers
  const toggleGroupExpansion = (groupName: string): void => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  // Load data on mount and apply to existing tabs
  useEffect(() => {
    loadSitePreferences();
  }, []);

  // Apply blocking rules to existing tabs whenever site groups, mode, or enabled sites change
  useEffect(() => {
    // Small delay to ensure state has been updated
    const timer = setTimeout(() => {
      notifyTabsOfBlockingChanges(siteGroups, blockerMode, enabledSites);
    }, 100);

    return () => clearTimeout(timer);
  }, [siteGroups, blockerMode, enabledSites]);

  return {
    // State
    blockerMode,
    siteGroups,
    enabledSites,
    expandedGroups,
    
    // Actions
    toggleSiteGroup,
    addSiteToGroup,
    removeSiteFromGroup,
    addCustomGroup,
    handleBlockerModeChange,
    addEnabledSite,
    removeEnabledSite,
    toggleGroupExpansion,
    loadSitePreferences
  };
}; 