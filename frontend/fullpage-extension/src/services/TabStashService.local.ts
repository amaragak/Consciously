// Local Storage Version of TabStash Service
// Uses chrome.storage.local for persistence

interface TabStashItem {
  tabId: string;
  title: string;
  url: string;
  favicon?: string;
  stashedAt: string;
  createdAt: string;
}

interface TabStashResponse {
  tabs: TabStashItem[];
  count: number;
}

export class TabStashServiceLocal {
  private static STORAGE_KEY = 'stashedTabs';

  static async getTabs(): Promise<{ success: boolean; data?: TabStashResponse; error?: string }> {
    try {
      return new Promise((resolve) => {
        chrome.storage.local.get([this.STORAGE_KEY], (result) => {
          const tabs = result[this.STORAGE_KEY] || [];
          resolve({
            success: true,
            data: {
              tabs,
              count: tabs.length
            }
          });
        });
      });
    } catch (error: any) {
      console.error('Error getting tabs:', error);
      return { success: false, error: error.message };
    }
  }

  static async stashTab(tabData: { title: string; url: string; favicon?: string }): Promise<{ success: boolean; data?: TabStashItem; error?: string }> {
    try {
      const tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const now = new Date().toISOString();
      
      const tabItem: TabStashItem = {
        tabId,
        title: tabData.title,
        url: tabData.url,
        favicon: tabData.favicon,
        stashedAt: now,
        createdAt: now
      };

      return new Promise((resolve) => {
        chrome.storage.local.get([this.STORAGE_KEY], (result) => {
          const currentTabs = result[this.STORAGE_KEY] || [];
          const updatedTabs = [...currentTabs, tabItem];
          
          chrome.storage.local.set({ [this.STORAGE_KEY]: updatedTabs }, () => {
            resolve({ success: true, data: tabItem });
          });
        });
      });
    } catch (error: any) {
      console.error('Error stashing tab:', error);
      return { success: false, error: error.message };
    }
  }

  static async deleteTab(tabId: string): Promise<{ success: boolean; error?: string }> {
    try {
      return new Promise((resolve) => {
        chrome.storage.local.get([this.STORAGE_KEY], (result) => {
          const currentTabs = result[this.STORAGE_KEY] || [];
          const updatedTabs = currentTabs.filter((tab: TabStashItem) => tab.tabId !== tabId);
          
          chrome.storage.local.set({ [this.STORAGE_KEY]: updatedTabs }, () => {
            resolve({ success: true });
          });
        });
      });
    } catch (error: any) {
      console.error('Error deleting tab:', error);
      return { success: false, error: error.message };
    }
  }

  static async restoreTab(url: string): Promise<{ success: boolean; error?: string }> {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({ action: 'restoreTab', url });
      } else {
        window.open(url, '_blank');
      }
      return { success: true };
    } catch (error: any) {
      console.error('Error restoring tab:', error);
      return { success: false, error: error.message };
    }
  }

  static async stashCurrentTabs(): Promise<{ success: boolean; count?: number; error?: string }> {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        return new Promise((resolve) => {
          chrome.runtime.sendMessage({ action: 'stashTabs' }, (response) => {
            if (response.success) {
              resolve({ success: true, count: response.stashedCount });
            } else {
              resolve({ success: false, error: 'Failed to stash tabs' });
            }
          });
        });
      } else {
        return { success: true, count: 0 };
      }
    } catch (error: any) {
      console.error('Error stashing current tabs:', error);
      return { success: false, error: error.message };
    }
  }

  // Sync tabs from backend to local storage
  static async syncFromBackend(tabs: TabStashItem[]): Promise<{ success: boolean; error?: string }> {
    try {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [this.STORAGE_KEY]: tabs }, () => {
          resolve({ success: true });
        });
      });
    } catch (error: any) {
      console.error('Error syncing from backend:', error);
      return { success: false, error: error.message };
    }
  }

  // Update a tab's ID (used when backend returns the real ID)
  static async updateTabId(oldTabId: string, newTabId: string): Promise<{ success: boolean; error?: string }> {
    try {
      return new Promise((resolve) => {
        chrome.storage.local.get([this.STORAGE_KEY], (result) => {
          const currentTabs = result[this.STORAGE_KEY] || [];
          const updatedTabs = currentTabs.map((tab: TabStashItem) => 
            tab.tabId === oldTabId ? { ...tab, tabId: newTabId } : tab
          );
          
          chrome.storage.local.set({ [this.STORAGE_KEY]: updatedTabs }, () => {
            resolve({ success: true });
          });
        });
      });
    } catch (error: any) {
      console.error('Error updating tab ID:', error);
      return { success: false, error: error.message };
    }
  }

  // Clear all stashed tabs (utility function)
  static async clearAllTabs(): Promise<{ success: boolean; error?: string }> {
    try {
      return new Promise((resolve) => {
        chrome.storage.local.remove([this.STORAGE_KEY], () => {
          resolve({ success: true });
        });
      });
    } catch (error: any) {
      console.error('Error clearing tabs:', error);
      return { success: false, error: error.message };
    }
  }

  // Get storage usage
  static async getStorageInfo(): Promise<{ bytesInUse: number; quota: number }> {
    return new Promise((resolve) => {
      chrome.storage.local.getBytesInUse([this.STORAGE_KEY], (bytesInUse) => {
        // Chrome storage quota is usually 5MB (5242880 bytes) or unlimited
        resolve({ bytesInUse, quota: 5242880 });
      });
    });
  }
} 