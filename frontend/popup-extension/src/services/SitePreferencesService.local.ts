// Local Storage Version of Site Preferences Service
// Uses chrome.storage.sync for cross-device synchronization

interface SiteGroup {
  sites: string[];
  enabled: boolean;
}

interface SiteGroups {
  [key: string]: SiteGroup;
}

interface SitePreferences {
  siteGroups: SiteGroups;
  blockerMode: 'blocker' | 'enabler';
  enabledSites: string[];
  updatedAt: string;
  createdAt: string;
}

const defaultSiteGroups: SiteGroups = {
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
};

export class SitePreferencesServiceLocal {
  private static STORAGE_KEY = 'sitePreferences';

  static async getSitePreferences(): Promise<{ success: boolean; data?: SitePreferences; error?: string }> {
    try {
      return new Promise((resolve) => {
        chrome.storage.sync.get([this.STORAGE_KEY], (result) => {
          let preferences = result[this.STORAGE_KEY];
          
          if (!preferences) {
            // Return default preferences
            preferences = {
              siteGroups: defaultSiteGroups,
              blockerMode: 'blocker',
              enabledSites: ['github.com', 'stackoverflow.com'],
              updatedAt: new Date().toISOString(),
              createdAt: new Date().toISOString()
            };
          }
          
          resolve({ success: true, data: preferences });
        });
      });
    } catch (error: any) {
      console.error('Error getting site preferences:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateSitePreferences(updates: Partial<SitePreferences>): Promise<{ success: boolean; data?: SitePreferences; error?: string }> {
    try {
      return new Promise((resolve) => {
        chrome.storage.sync.get([this.STORAGE_KEY], (result) => {
          const currentPrefs = result[this.STORAGE_KEY] || {};
          const now = new Date().toISOString();
          
          const updatedPreferences: SitePreferences = {
            siteGroups: updates.siteGroups || currentPrefs.siteGroups || defaultSiteGroups,
            blockerMode: updates.blockerMode || currentPrefs.blockerMode || 'blocker',
            enabledSites: updates.enabledSites || currentPrefs.enabledSites || ['github.com', 'stackoverflow.com'],
            updatedAt: now,
            createdAt: currentPrefs.createdAt || now
          };

          chrome.storage.sync.set({ [this.STORAGE_KEY]: updatedPreferences }, () => {
            // Update Chrome extension blocking rules
            if (typeof chrome !== 'undefined' && chrome.runtime) {
              chrome.runtime.sendMessage({
                action: 'updateBlockingRules',
                siteGroups: updatedPreferences.siteGroups,
                blockerMode: updatedPreferences.blockerMode,
                enabledSites: updatedPreferences.enabledSites
              });
            }

            resolve({ success: true, data: updatedPreferences });
          });
        });
      });
    } catch (error: any) {
      console.error('Error updating site preferences:', error);
      return { success: false, error: error.message };
    }
  }

  // Reset to defaults
  static async resetToDefaults(): Promise<{ success: boolean; data?: SitePreferences; error?: string }> {
    const defaultPrefs: SitePreferences = {
      siteGroups: defaultSiteGroups,
      blockerMode: 'blocker',
      enabledSites: ['github.com', 'stackoverflow.com'],
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    return this.updateSitePreferences(defaultPrefs);
  }

  // Export preferences (for backup)
  static async exportPreferences(): Promise<SitePreferences | null> {
    const result = await this.getSitePreferences();
    return result.success ? result.data || null : null;
  }

  // Import preferences (from backup)
  static async importPreferences(preferences: SitePreferences): Promise<{ success: boolean; error?: string }> {
    const result = await this.updateSitePreferences(preferences);
    return { success: result.success, error: result.error };
  }

  // Get storage usage for sync storage
  static async getStorageInfo(): Promise<{ bytesInUse: number; quota: number }> {
    return new Promise((resolve) => {
      chrome.storage.sync.getBytesInUse([this.STORAGE_KEY], (bytesInUse) => {
        // Chrome sync storage quota is 100KB (102400 bytes)
        resolve({ bytesInUse, quota: 102400 });
      });
    });
  }
}

export type { SitePreferences, SiteGroups, SiteGroup }; 