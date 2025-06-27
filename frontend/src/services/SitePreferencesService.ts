// Service for Site Preferences operations
// TODO: Integrate with real API when backend is deployed

interface SiteGroup {
  sites: string[];
  enabled: boolean;
}

interface SiteGroups {
  [key: string]: SiteGroup;
}

interface SitePreferences {
  userId: string;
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

export class SitePreferencesService {
  private static apiUrl = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.amazonaws.com/prod';
  private static isConfigured = true; // Always use backend now

  static async getSitePreferences(): Promise<{ success: boolean; data?: SitePreferences; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/sitepreferences`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      console.error('Error getting site preferences:', error);
      // Fallback to default preferences if API fails
      const defaultPreferences: SitePreferences = {
        userId: 'fallback-user',
        siteGroups: defaultSiteGroups,
        blockerMode: 'blocker',
        enabledSites: ['github.com', 'stackoverflow.com'],
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      return { success: true, data: defaultPreferences };
    }
  }

  static async updateSitePreferences(preferences: Partial<SitePreferences>): Promise<{ success: boolean; data?: SitePreferences; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/sitepreferences`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(preferences)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      // Update Chrome extension blocking rules
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({
          action: 'updateBlockingRules',
          siteGroups: result.preferences.siteGroups,
          blockerMode: result.preferences.blockerMode,
          enabledSites: result.preferences.enabledSites
        });
      }

      return { success: true, data: result.preferences };
    } catch (error: any) {
      console.error('Error updating site preferences:', error);
      return { success: false, error: error.message };
    }
  }

  static async toggleSiteGroup(groupName: string): Promise<{ success: boolean; error?: string }> {
    const prefsResult = await this.getSitePreferences();
    if (!prefsResult.success || !prefsResult.data) {
      return { success: false, error: 'Failed to get current preferences' };
    }

    const currentPrefs = prefsResult.data;
    const updatedSiteGroups = {
      ...currentPrefs.siteGroups,
      [groupName]: {
        ...currentPrefs.siteGroups[groupName],
        enabled: !currentPrefs.siteGroups[groupName].enabled
      }
    };

    const result = await this.updateSitePreferences({
      siteGroups: updatedSiteGroups
    });

    return { success: result.success, error: result.error };
  }

  static async addSiteToGroup(groupName: string, site: string): Promise<{ success: boolean; error?: string }> {
    const prefsResult = await this.getSitePreferences();
    if (!prefsResult.success || !prefsResult.data) {
      return { success: false, error: 'Failed to get current preferences' };
    }

    const currentPrefs = prefsResult.data;
    const updatedSiteGroups = {
      ...currentPrefs.siteGroups,
      [groupName]: {
        ...currentPrefs.siteGroups[groupName],
        sites: [...currentPrefs.siteGroups[groupName].sites, site]
      }
    };

    const result = await this.updateSitePreferences({
      siteGroups: updatedSiteGroups
    });

    return { success: result.success, error: result.error };
  }

  static async removeSiteFromGroup(groupName: string, siteIndex: number): Promise<{ success: boolean; error?: string }> {
    const prefsResult = await this.getSitePreferences();
    if (!prefsResult.success || !prefsResult.data) {
      return { success: false, error: 'Failed to get current preferences' };
    }

    const currentPrefs = prefsResult.data;
    const updatedSites = currentPrefs.siteGroups[groupName].sites.filter((_, index) => index !== siteIndex);
    const updatedSiteGroups = {
      ...currentPrefs.siteGroups,
      [groupName]: {
        ...currentPrefs.siteGroups[groupName],
        sites: updatedSites
      }
    };

    const result = await this.updateSitePreferences({
      siteGroups: updatedSiteGroups
    });

    return { success: result.success, error: result.error };
  }

  static async addCustomGroup(groupName: string): Promise<{ success: boolean; error?: string }> {
    const prefsResult = await this.getSitePreferences();
    if (!prefsResult.success || !prefsResult.data) {
      return { success: false, error: 'Failed to get current preferences' };
    }

    const currentPrefs = prefsResult.data;
    
    if (currentPrefs.siteGroups[groupName]) {
      return { success: false, error: 'Group already exists' };
    }

    const updatedSiteGroups = {
      ...currentPrefs.siteGroups,
      [groupName]: { sites: [], enabled: false }
    };

    const result = await this.updateSitePreferences({
      siteGroups: updatedSiteGroups
    });

    return { success: result.success, error: result.error };
  }

  static async setBlockerMode(mode: 'blocker' | 'enabler'): Promise<{ success: boolean; error?: string }> {
    const result = await this.updateSitePreferences({
      blockerMode: mode
    });

    return { success: result.success, error: result.error };
  }

  private static getAuthToken(): string {
    // TODO: Get actual JWT token from Cognito
    return localStorage.getItem('conciously-auth-token') || '';
  }

  // Always connected to backend now

  static getDefaultSiteGroups(): SiteGroups {
    return defaultSiteGroups;
  }
} 