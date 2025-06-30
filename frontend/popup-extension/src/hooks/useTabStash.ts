import { useState, useEffect } from 'react';
import { TabStashService } from '../services/TabStashService';

export const useTabStash = () => {
  const [tabStashData, setTabStashData] = useState<{tabId: string, title: string, url: string, favicon?: string}[]>([]);
  const [activeTabs, setActiveTabs] = useState<{id?: number, title?: string, url?: string, favIconUrl?: string}[]>([]);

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

  // Helper function to reload stashed tabs
  const loadStashedTabs = async () => {
    const tabsResult = await TabStashService.getTabs();
    if (tabsResult.success && tabsResult.data) {
      setTabStashData(tabsResult.data.tabs);
    }
  };

  // Function to stash a single tab
  const stashSingleTab = async (tab: {id?: number, title?: string, url?: string, favIconUrl?: string}) => {
    if (!tab.title || !tab.url || !tab.id) {
      console.error('Invalid tab data for stashing:', tab);
      return;
    }
    
    console.log('Stashing single tab:', tab.title, tab.url);
    
    try {
      // Add to backend/storage first
      const result = await TabStashService.stashTab({
        title: tab.title,
        url: tab.url,
        favicon: tab.favIconUrl
      });
      
      if (result.success) {
        console.log('Tab stashed successfully, will close browser tab:', tab.id);
        
        // Update UI state immediately to show tab has been stashed
        setTabStashData(prev => [...prev, {
          tabId: result.data?.tabId || `temp-${Date.now()}`,
          title: tab.title || 'Untitled',
          url: tab.url || '',
          favicon: tab.favIconUrl
        }]);
        
        // Remove from active tabs immediately
        setActiveTabs(prev => prev.filter(activeTab => activeTab.id !== tab.id));
        
        // Close the browser tab with a small delay to prevent popup from closing
        setTimeout(() => {
          if (typeof chrome !== 'undefined' && chrome.tabs) {
            chrome.tabs.remove(tab.id!, () => {
              if (chrome.runtime.lastError) {
                console.error('Error closing tab:', chrome.runtime.lastError);
                // If tab close failed, reload to get accurate state
                loadActiveTabs();
                loadStashedTabs();
              } else {
                console.log('Tab closed successfully');
                // Refresh data from backend after successful close
                setTimeout(() => {
                  loadStashedTabs();
                }, 200);
              }
            });
          }
        }, 50); // Small delay to prevent extension popup from closing
        
      } else {
        console.error('Failed to stash tab:', result);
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
          // Reload stashed tabs from backend
          loadStashedTabs();
          loadActiveTabs(); // Refresh active tabs list
        }
      });
    }
  };

  const restoreTab = async (tabData: {tabId: string, url: string}): Promise<void> => {
    const result = await TabStashService.restoreTab(tabData.url);
    if (result.success) {
      // Remove from stashed tabs
      await TabStashService.deleteTab(tabData.tabId);
      
      // Reload stashed tabs
      const tabsResult = await TabStashService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        setTabStashData(tabsResult.data.tabs);
      }
    }
  };

  const deleteStashedTab = async (tabId: string): Promise<void> => {
    const result = await TabStashService.deleteTab(tabId);
    if (result.success) {
      // Reload stashed tabs
      const tabsResult = await TabStashService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        setTabStashData(tabsResult.data.tabs);
      }
    }
  };

  // Load initial data
  const loadInitialData = async () => {
    await loadStashedTabs();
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
    loadStashedTabs,
    stashSingleTab,
    stashTabs,
    restoreTab,
    deleteStashedTab,
    loadInitialData
  };
}; 