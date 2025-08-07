import { useState, useEffect } from 'react';
import { TabStashService } from '../services/TabStashService';
import { TabStashServiceLocal } from '../services/TabStashService.local';

export const useTabStash = () => {
  const [tabStashData, setTabStashData] = useState<{tabId: string, title: string, url: string, favicon?: string}[]>([]);
  const [activeTabs, setActiveTabs] = useState<{id?: number, title?: string, url?: string, favIconUrl?: string}[]>([]);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Function to load active browser tabs
  const loadActiveTabs = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({currentWindow: true}, (tabs) => {
        const filteredTabs = tabs.filter(tab => 
          !tab.pinned && 
          tab.url && 
          !tab.url.startsWith('chrome://') &&
          !tab.url.startsWith('chrome-extension://') &&
          !tab.url.startsWith('moz-extension://') &&
          !tab.url.startsWith('edge-extension://')
        );
        setActiveTabs(filteredTabs);
      });
    }
  };

  // Load stashed tabs from local storage (instant)
  const loadStashedTabsFromLocal = async () => {
    const tabsResult = await TabStashServiceLocal.getTabs();
    if (tabsResult.success && tabsResult.data) {
      setTabStashData(tabsResult.data.tabs);
    }
  };

  // Load stashed tabs from backend (for initial sync)
  const loadStashedTabsFromBackend = async () => {
    const tabsResult = await TabStashService.getTabs();
    if (tabsResult.success && tabsResult.data) {
      // Store in local storage
      await TabStashServiceLocal.syncFromBackend(tabsResult.data.tabs);
      setTabStashData(tabsResult.data.tabs);
    }
  };

  // Check if already initialized from local storage
  const checkInitializationStatus = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      chrome.storage.local.get(['tabStashInitialized'], (result) => {
        resolve(result.tabStashInitialized === true);
      });
    });
  };

  // Mark as initialized in local storage
  const markAsInitialized = async () => {
    return new Promise((resolve) => {
      chrome.storage.local.set({ tabStashInitialized: true }, () => {
        resolve(true);
      });
    });
  };

  // Function to stash a single tab
  const stashSingleTab = async (tab: {id?: number, title?: string, url?: string, favIconUrl?: string}) => {
    if (!tab.title || !tab.url || !tab.id) {
      console.error('Invalid tab data for stashing:', tab);
      return;
    }
    
    console.log('Stashing single tab:', tab.title, tab.url);
    
    try {
      // Add to local storage first for instant UI update
      const localResult = await TabStashServiceLocal.stashTab({
        title: tab.title,
        url: tab.url,
        favicon: tab.favIconUrl
      });
      
      if (localResult.success) {
        console.log('Tab stashed locally, updating UI immediately');
        
        // Update UI state immediately
        setTabStashData(prev => [...prev, {
          tabId: localResult.data?.tabId || `temp-${Date.now()}`,
          title: tab.title || 'Untitled',
          url: tab.url || '',
          favicon: tab.favIconUrl
        }]);
        
        // Remove from active tabs immediately
        setActiveTabs(prev => prev.filter(activeTab => activeTab.id !== tab.id));
        
        // Sync to backend in background (no UI wait)
        TabStashService.stashTab({
          title: tab.title,
          url: tab.url,
          favicon: tab.favIconUrl
        }).then(result => {
          if (result.success && result.data) {
            // Update the local tab with the real backend ID
            TabStashServiceLocal.updateTabId(localResult.data?.tabId || '', result.data.tabId);
          }
        }).catch(error => {
          console.error('Background sync failed:', error);
        });
        
        // Close the browser tab with a small delay to prevent popup from closing
        setTimeout(() => {
          if (typeof chrome !== 'undefined' && chrome.tabs) {
            chrome.tabs.remove(tab.id!, () => {
              if (chrome.runtime.lastError) {
                console.error('Error closing tab:', chrome.runtime.lastError);
                // If tab close failed, reload to get accurate state
                loadActiveTabs();
              } else {
                console.log('Tab closed successfully');
              }
            });
          }
        }, 50);
        
      } else {
        console.error('Failed to stash tab locally:', localResult);
      }
    } catch (error) {
      console.error('Error stashing tab:', error);
    }
  };

  const stashTabs = async (): Promise<void> => {
    // Use background script to stash tabs safely
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({action: 'stashTabs'}, (response) => {
        console.log('Stash tabs response:', response);
        if (response && response.success) {
          // Reload stashed tabs from local storage (instant)
          loadStashedTabsFromLocal();
          loadActiveTabs(); // Refresh active tabs list
        }
      });
    }
  };

  const restoreTab = async (tabData: {tabId: string, url: string}): Promise<void> => {
    // Remove from local storage first for instant UI update
    const localResult = await TabStashServiceLocal.deleteTab(tabData.tabId);
    if (localResult.success) {
      // Update UI immediately
      setTabStashData(prev => prev.filter(tab => tab.tabId !== tabData.tabId));
      
      // Restore tab
      const restoreResult = await TabStashService.restoreTab(tabData.url);
      if (restoreResult.success) {
        // Sync delete to backend in background
        TabStashService.deleteTab(tabData.tabId).catch(error => {
          console.error('Background delete sync failed:', error);
        });
      }
    }
  };

  const deleteStashedTab = async (tabId: string): Promise<void> => {
    // Remove from local storage first for instant UI update
    const localResult = await TabStashServiceLocal.deleteTab(tabId);
    if (localResult.success) {
      // Update UI immediately
      setTabStashData(prev => prev.filter(tab => tab.tabId !== tabId));
      
      // Sync delete to backend in background
      TabStashService.deleteTab(tabId).catch(error => {
        console.error('Background delete sync failed:', error);
      });
    }
  };

  const clearAllStashedTabs = async (): Promise<void> => {
    // Clear from local storage first for instant UI update
    const localResult = await TabStashServiceLocal.clearAllTabs();
    if (localResult.success) {
      // Update UI immediately
      setTabStashData([]);
      
      // Sync clear to backend in background
      TabStashService.clearAllTabs().catch(error => {
        console.error('Background clear sync failed:', error);
      });
    }
  };

  // Load initial data
  const loadInitialData = async () => {
    const isInitialized = await checkInitializationStatus();
    
    if (!isInitialized) {
      // First time: load from backend and store locally
      console.log('First time loading tab stash - fetching from backend');
      await loadStashedTabsFromBackend();
      await markAsInitialized();
      setHasInitialized(true);
    } else {
      // Subsequent loads: use local storage only
      console.log('Loading tab stash from local storage (instant)');
      await loadStashedTabsFromLocal();
      setHasInitialized(true);
    }
    loadActiveTabs();
  };

  // Load data on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  return {
    // State
    tabStashData,
    activeTabs,
    
    // Actions
    loadActiveTabs,
    loadStashedTabsFromLocal,
    loadStashedTabsFromBackend,
    stashSingleTab,
    stashTabs,
    restoreTab,
    deleteStashedTab,
    clearAllStashedTabs,
    loadInitialData
  };
}; 