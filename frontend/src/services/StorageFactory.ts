// Storage Factory - Switch between AWS Backend and Local Storage
// This allows you to easily toggle between storage methods

import { TabStashService as TabStashServiceAWS } from './TabStashService';
import { SitePreferencesService as SitePreferencesServiceAWS } from './SitePreferencesService';
import { TabStashServiceLocal } from './TabStashService.local';
import { SitePreferencesServiceLocal } from './SitePreferencesService.local';

// Storage configuration
export interface StorageConfig {
  useLocalStorage: boolean;
  enableSync: boolean; // For Chrome storage sync
}

// Default configuration - can be changed via settings
const defaultConfig: StorageConfig = {
  useLocalStorage: true,  // Set to false to use AWS backend
  enableSync: true        // Use chrome.storage.sync for preferences
};

export class StorageFactory {
  private static config: StorageConfig = defaultConfig;
  
  // Set storage configuration
  static setConfig(config: Partial<StorageConfig>): void {
    this.config = { ...this.config, ...config };
  }
  
  // Get current configuration
  static getConfig(): StorageConfig {
    return { ...this.config };
  }
  
  // Get TabStash service based on configuration
  static getTabStashService() {
    return this.config.useLocalStorage 
      ? TabStashServiceLocal 
      : TabStashServiceAWS;
  }
  
  // Get SitePreferences service based on configuration
  static getSitePreferencesService() {
    return this.config.useLocalStorage 
      ? SitePreferencesServiceLocal 
      : SitePreferencesServiceAWS;
  }
  
  // Check if local storage is available
  static isLocalStorageAvailable(): boolean {
    return typeof chrome !== 'undefined' && 
           chrome.storage !== undefined;
  }
  
  // Check if AWS backend is configured
  static isAWSBackendAvailable(): boolean {
    return import.meta.env.VITE_API_URL !== undefined &&
           import.meta.env.VITE_API_URL !== 'https://your-api-gateway-url.amazonaws.com/prod';
  }
  
  // Auto-detect best storage method
  static autoDetectStorage(): StorageConfig {
    const hasAWS = this.isAWSBackendAvailable();
    const hasLocal = this.isLocalStorageAvailable();
    
    if (hasLocal && !hasAWS) {
      return { useLocalStorage: true, enableSync: true };
    } else if (hasAWS && !hasLocal) {
      return { useLocalStorage: false, enableSync: false };
    } else {
      // Both available - prefer local for better performance
      return { useLocalStorage: true, enableSync: true };
    }
  }
  
  // Initialize with auto-detection
  static initialize(): void {
    const detectedConfig = this.autoDetectStorage();
    this.setConfig(detectedConfig);
    
    console.log('Storage initialized:', {
      method: this.config.useLocalStorage ? 'Local Chrome Storage' : 'AWS Backend',
      sync: this.config.enableSync,
      localAvailable: this.isLocalStorageAvailable(),
      awsAvailable: this.isAWSBackendAvailable()
    });
  }
  
  // Migrate data between storage methods
  static async migrateData(fromLocal: boolean, toLocal: boolean): Promise<{ success: boolean; error?: string }> {
    try {
      if (fromLocal === toLocal) {
        return { success: false, error: 'Source and destination storage are the same' };
      }
      
      const sourceTabService = fromLocal ? TabStashServiceLocal : TabStashServiceAWS;
      const sourceSiteService = fromLocal ? SitePreferencesServiceLocal : SitePreferencesServiceAWS;
      const targetTabService = toLocal ? TabStashServiceLocal : TabStashServiceAWS;
      const targetSiteService = toLocal ? SitePreferencesServiceLocal : SitePreferencesServiceAWS;
      
      // Migrate tab stash data
      const tabsResult = await sourceTabService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        for (const tab of tabsResult.data.tabs) {
          await targetTabService.stashTab({
            title: tab.title,
            url: tab.url,
            favicon: tab.favicon
          });
        }
      }
      
      // Migrate site preferences
      const prefsResult = await sourceSiteService.getSitePreferences();
      if (prefsResult.success && prefsResult.data) {
        await targetSiteService.updateSitePreferences(prefsResult.data);
      }
      
      return { success: true };
    } catch (error: any) {
      console.error('Migration failed:', error);
      return { success: false, error: error.message };
    }
  }
  
  // Get storage info for current method
  static async getStorageInfo(): Promise<{
    method: string;
    tabStorage?: { bytesInUse: number; quota: number };
    siteStorage?: { bytesInUse: number; quota: number };
  }> {
    const method = this.config.useLocalStorage ? 'Local Chrome Storage' : 'AWS Backend';
    
    if (this.config.useLocalStorage) {
      const [tabInfo, siteInfo] = await Promise.all([
        TabStashServiceLocal.getStorageInfo(),
        SitePreferencesServiceLocal.getStorageInfo()
      ]);
      
      return {
        method,
        tabStorage: tabInfo,
        siteStorage: siteInfo
      };
    } else {
      return { method };
    }
  }
}

// Convenience exports that use the factory
export const TabStashService = {
  getTabs: () => StorageFactory.getTabStashService().getTabs(),
  stashTab: (data: any) => StorageFactory.getTabStashService().stashTab(data),
  deleteTab: (id: string) => StorageFactory.getTabStashService().deleteTab(id),
  restoreTab: (url: string) => StorageFactory.getTabStashService().restoreTab(url),
  stashCurrentTabs: () => StorageFactory.getTabStashService().stashCurrentTabs(),
};

export const SitePreferencesService = {
  getSitePreferences: () => StorageFactory.getSitePreferencesService().getSitePreferences(),
  updateSitePreferences: (data: any) => StorageFactory.getSitePreferencesService().updateSitePreferences(data),
};

// Initialize on import
StorageFactory.initialize(); 