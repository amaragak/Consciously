// Service for Tab Stash operations
// TODO: Integrate with real API when backend is deployed

import { ServiceUtils } from './utils';

interface TabStashItem {
  userId: string;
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

export class TabStashService {
  private static isConfigured = true; // Always use backend now

  static async getTabs(): Promise<{ success: boolean; data?: TabStashResponse; error?: string }> {
    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/tabstash'), {
        method: 'GET',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return { success: true, data: result };
    } catch (error: any) {
      console.error('Error getting tabs:', error);
      // Fallback to empty tabs if API fails
      return { success: true, data: { tabs: [], count: 0 } };
    }
  }

  static async stashTab(tabData: { title: string; url: string; favicon?: string }): Promise<{ success: boolean; data?: TabStashItem; error?: string }> {
    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/tabstash'), {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(tabData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return { success: true, data: result.tab };
    } catch (error: any) {
      console.error('Error stashing tab:', error);
      return { success: false, error: error.message };
    }
  }

  static async deleteTab(tabId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/tabstash/${tabId}`), {
        method: 'DELETE',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return { success: true };
    } catch (error: any) {
      console.error('Error deleting tab:', error);
      return { success: false, error: error.message };
    }
  }

  static async restoreTab(url: string): Promise<{ success: boolean; error?: string }> {
    try {
      // This will use Chrome extension API to restore tab
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({ action: 'restoreTab', url });
      } else {
        // Fallback for development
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
        // Fallback for development - no tabs to stash
        return { success: true, count: 0 };
      }
    } catch (error: any) {
      console.error('Error stashing current tabs:', error);
      return { success: false, error: error.message };
    }
  }

  static async clearAllTabs(): Promise<{ success: boolean; error?: string }> {
    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/tabstash/clear'), {
        method: 'DELETE',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return { success: true };
    } catch (error: any) {
      console.error('Error clearing all tabs:', error);
      return { success: false, error: error.message };
    }
  }

  // Always connected to backend now
} 