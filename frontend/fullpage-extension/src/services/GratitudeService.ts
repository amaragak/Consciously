import { AuthService } from './AuthService';
import { ServiceUtils } from './utils';

export interface GratitudeEntry {
  userId: string;
  entryId: string;
  date: string; // YYYY-MM-DD format
  gratitude1: string; // First gratitude statement
  gratitude2: string; // Second gratitude statement  
  gratitude3: string; // Third gratitude statement
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface GratitudeEntryResponse {
  date: string;
  gratitudes: string[];
}

export class GratitudeService {
  private static instance: GratitudeService;
  private static STORAGE_KEY = 'conciously_gratitude';
  private static SYNC_QUEUE_KEY = 'conciously_gratitude_sync_queue';
  private debounceTimers: Map<string, NodeJS.Timeout> = new Map();

  public static getInstance(): GratitudeService {
    if (!GratitudeService.instance) {
      GratitudeService.instance = new GratitudeService();
    }
    return GratitudeService.instance;
  }

  // Local storage helpers
  private saveToLocal(entries: GratitudeEntryResponse[]): void {
    try {
      // Try Chrome storage first, fallback to localStorage
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.set({ [GratitudeService.STORAGE_KEY]: JSON.stringify(entries) });
      } else {
        localStorage.setItem(GratitudeService.STORAGE_KEY, JSON.stringify(entries));
      }
    } catch (error) {
      console.error('Failed to save gratitude entries to storage:', error);
      // Fallback to localStorage
      try {
        localStorage.setItem(GratitudeService.STORAGE_KEY, JSON.stringify(entries));
      } catch (fallbackError) {
        console.error('Failed to save gratitude entries to localStorage fallback:', fallbackError);
      }
    }
  }

  private loadFromLocal(): GratitudeEntryResponse[] {
    try {
      // For now, use localStorage to avoid async complexity
      // Chrome storage sync will be handled in the context
      const stored = localStorage.getItem(GratitudeService.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load gratitude entries from storage:', error);
      return [];
    }
  }

  private debouncedSync(entryId: string, action: string, data: any, delay: number = 2000): void {
    // Clear existing timer for this entry
    const existingTimer = this.debounceTimers.get(entryId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Set new timer
    const timer = setTimeout(() => {
      this.addToSyncQueue(action, data);
      this.debounceTimers.delete(entryId);
    }, delay);

    this.debounceTimers.set(entryId, timer);
  }

  private addToSyncQueue(action: string, data: any): void {
    try {
      const queue = this.getSyncQueue();
      queue.push({
        id: Date.now().toString(),
        action,
        data,
        timestamp: new Date().toISOString(),
        retryCount: 0
      });
      localStorage.setItem(GratitudeService.SYNC_QUEUE_KEY, JSON.stringify(queue));
      this.processSyncQueue(); // Try to sync immediately
    } catch (error) {
      console.error('Failed to add to sync queue:', error);
    }
  }

  private getSyncQueue(): any[] {
    try {
      const stored = localStorage.getItem(GratitudeService.SYNC_QUEUE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get sync queue:', error);
      return [];
    }
  }

  private async processSyncQueue(): Promise<void> {
    const queue = this.getSyncQueue();
    if (queue.length === 0) return;

    const isAuthenticated = await AuthService.isAuthenticated();
    if (!isAuthenticated) {
      console.log('User not authenticated, skipping sync');
      return;
    }

    for (const item of queue) {
      if (item.retryCount >= 3) {
        console.error('Max retries reached for sync item:', item);
        continue;
      }

      try {
        await this.syncItemToBackend(item);
        // Remove from queue on success
        const updatedQueue = queue.filter(q => q.id !== item.id);
        localStorage.setItem(GratitudeService.SYNC_QUEUE_KEY, JSON.stringify(updatedQueue));
      } catch (error) {
        console.error('Failed to sync item:', item, error);
        item.retryCount = (item.retryCount || 0) + 1;
        const updatedQueue = queue.map(q => q.id === item.id ? item : q);
        localStorage.setItem(GratitudeService.SYNC_QUEUE_KEY, JSON.stringify(updatedQueue));
      }
    }
  }

  private async syncItemToBackend(item: any): Promise<void> {
    const headers = await this.getAuthHeaders();

    switch (item.action) {
      case 'create':
        await fetch(ServiceUtils.buildUrl('/gratitude'), {
          method: 'POST',
          headers,
          body: JSON.stringify(item.data)
        });
        break;
      case 'update':
        await fetch(ServiceUtils.buildUrl(`/gratitude/${item.data.entryId}`), {
          method: 'PUT',
          headers,
          body: JSON.stringify(item.data)
        });
        break;
      case 'delete':
        await fetch(ServiceUtils.buildUrl(`/gratitude/${item.data.entryId}`), {
          method: 'DELETE',
          headers
        });
        break;
      default:
        throw new Error(`Unknown sync action: ${item.action}`);
    }
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    // Use ServiceUtils to get proper authentication headers
    const authHeaders = await ServiceUtils.getAuthHeaders();
    return {
      'Content-Type': 'application/json',
      ...authHeaders
    };
  }

  // Create a new gratitude entry
  async createGratitudeEntry(date: string, gratitudes: string[]): Promise<GratitudeEntry> {
    // Filter out empty gratitudes
    const filteredGratitudes = gratitudes.filter(g => g.trim() !== '');
    
    if (filteredGratitudes.length === 0) {
      throw new Error('At least one gratitude statement is required');
    }

    const entryData = {
      date,
      gratitudes: filteredGratitudes
    };

    // Save to local storage immediately
    const localEntries = this.loadFromLocal();
    const existingIndex = localEntries.findIndex(entry => entry.date === date);
    
    if (existingIndex >= 0) {
      localEntries[existingIndex] = { date, gratitudes: filteredGratitudes };
    } else {
      localEntries.push({ date, gratitudes: filteredGratitudes });
    }
    
    this.saveToLocal(localEntries);

    // Try to sync to backend
    try {
      const isAuthenticated = await AuthService.isAuthenticated();
      if (isAuthenticated) {
        const headers = await this.getAuthHeaders();
        
        const response = await fetch(ServiceUtils.buildUrl('/gratitude'), {
          method: 'POST',
          headers,
          body: JSON.stringify(entryData)
        });

        if (!response.ok) {
          throw new Error(`Failed to create gratitude entry: ${response.statusText}`);
        }

        const result = await response.json();
        return result.entry;
      } else {
        // Add to sync queue for later
        this.addToSyncQueue('create', entryData);
      }
    } catch (error) {
      console.error('Failed to sync gratitude entry to backend:', error);
      // Add to sync queue for retry
      this.addToSyncQueue('create', entryData);
    }

    // Return a mock entry for local use
    return {
      userId: 'local',
      entryId: `local-${Date.now()}`,
      date,
      gratitude1: filteredGratitudes[0] || '',
      gratitude2: filteredGratitudes[1] || '',
      gratitude3: filteredGratitudes[2] || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  // Update an existing gratitude entry
  async updateGratitudeEntry(entryId: string, date: string, gratitudes: string[]): Promise<GratitudeEntry> {
    const filteredGratitudes = gratitudes.filter(g => g.trim() !== '');
    
    const updateData = {
      date,
      gratitude1: filteredGratitudes[0] || '',
      gratitude2: filteredGratitudes[1] || '',
      gratitude3: filteredGratitudes[2] || ''
    };

    // Update local storage immediately
    const localEntries = this.loadFromLocal();
    const existingIndex = localEntries.findIndex(entry => entry.date === date);
    
    if (existingIndex >= 0) {
      localEntries[existingIndex] = { date, gratitudes: filteredGratitudes };
    } else {
      localEntries.push({ date, gratitudes: filteredGratitudes });
    }
    
    this.saveToLocal(localEntries);

    // Try to sync to backend
    try {
      const isAuthenticated = await AuthService.isAuthenticated();
      if (isAuthenticated) {
        const headers = await this.getAuthHeaders();
        const response = await fetch(ServiceUtils.buildUrl(`/gratitude/${entryId}`), {
          method: 'PUT',
          headers,
          body: JSON.stringify(updateData)
        });

        if (!response.ok) {
          throw new Error(`Failed to update gratitude entry: ${response.statusText}`);
        }

        const result = await response.json();
        return result;
      } else {
        // Add to sync queue for later
        this.addToSyncQueue('update', { entryId, ...updateData });
      }
    } catch (error) {
      console.error('Failed to sync gratitude entry update to backend:', error);
      // Add to sync queue for retry
      this.addToSyncQueue('update', { entryId, ...updateData });
    }

    // Return a mock entry for local use
    return {
      userId: 'local',
      entryId,
      date,
      gratitude1: filteredGratitudes[0] || '',
      gratitude2: filteredGratitudes[1] || '',
      gratitude3: filteredGratitudes[2] || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  // Get gratitude entries - Optimistic approach: fetch once, store locally
  async getGratitudeEntries(params?: {
    date?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<{ entries: GratitudeEntryResponse[]; count: number }> {
    // First try to get from local storage
    const localEntries = this.loadFromLocal();
    
    // If we have local data and no specific date filter, return local data
    if (localEntries.length > 0 && !params?.date) {
      let filteredEntries = localEntries;
      
      // Apply date range filters if provided
      if (params?.startDate && params?.endDate) {
        filteredEntries = localEntries.filter(entry => 
          entry.date >= params.startDate! && entry.date <= params.endDate!
        );
      }
      
      // Apply limit
      if (params?.limit) {
        filteredEntries = filteredEntries.slice(0, params.limit);
      }
      
      return {
        entries: filteredEntries,
        count: filteredEntries.length
      };
    }
    
    // If no local data or specific date requested, fetch from backend
    try {
      const isAuthenticated = await AuthService.isAuthenticated();
      if (isAuthenticated) {
        const headers = await this.getAuthHeaders();
        
        const queryParams = new URLSearchParams();
        if (params?.date) queryParams.append('date', params.date);
        if (params?.startDate) queryParams.append('startDate', params.startDate);
        if (params?.endDate) queryParams.append('endDate', params.endDate);
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        
        const response = await fetch(`${ServiceUtils.buildUrl('/gratitude')}?${queryParams}`, {
          method: 'GET',
          headers
        });

        if (response.ok) {
          const result = await response.json();
          // Update local storage with backend data
          this.saveToLocal(result.entries);
          return result;
        }
      }
    } catch (error) {
      console.error('Failed to fetch gratitude entries from backend:', error);
    }

    // Fallback to local storage
    let filteredEntries = localEntries;
    if (params?.date) {
      filteredEntries = localEntries.filter(entry => entry.date === params.date);
    } else if (params?.startDate && params?.endDate) {
      filteredEntries = localEntries.filter(entry => 
        entry.date >= params.startDate! && entry.date <= params.endDate!
      );
    }

    if (params?.limit) {
      filteredEntries = filteredEntries.slice(0, params.limit);
    }

    return {
      entries: filteredEntries,
      count: filteredEntries.length
    };
  }

  // Get gratitude entry for a specific date
  async getGratitudeEntryForDate(date: string): Promise<GratitudeEntryResponse | null> {
    const result = await this.getGratitudeEntries({ date });
    return result.entries.find(entry => entry.date === date) || null;
  }

  // Delete a gratitude entry
  async deleteGratitudeEntry(entryId: string, date: string): Promise<void> {
    // Remove from local storage immediately
    const localEntries = this.loadFromLocal();
    const updatedEntries = localEntries.filter(entry => entry.date !== date);
    this.saveToLocal(updatedEntries);

    // Try to sync to backend
    try {
      const isAuthenticated = await AuthService.isAuthenticated();
      if (isAuthenticated) {
        const headers = await this.getAuthHeaders();
        
        const response = await fetch(ServiceUtils.buildUrl(`/gratitude/${entryId}`), {
          method: 'DELETE',
          headers
        });

        if (!response.ok) {
          throw new Error(`Failed to delete gratitude entry: ${response.statusText}`);
        }
      } else {
        // Add to sync queue for later
        this.addToSyncQueue('delete', { entryId });
      }
    } catch (error) {
      console.error('Failed to sync gratitude entry deletion to backend:', error);
      // Add to sync queue for retry
      this.addToSyncQueue('delete', { entryId });
    }
  }

  // Get today's gratitude entry
  async getTodayGratitudeEntry(): Promise<GratitudeEntryResponse | null> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    return await this.getGratitudeEntryForDate(today);
  }

  // Save today's gratitude entry optimistically
  async saveTodayGratitudeEntry(gratitudes: string[]): Promise<GratitudeEntry> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    
    console.log('Saving gratitude entries:', gratitudes);
    console.log('Today date:', today);
    
    // Save to local storage immediately (optimistic)
    const localEntries = this.loadFromLocal();
    const existingIndex = localEntries.findIndex(entry => entry.date === today);
    
    if (existingIndex >= 0) {
      localEntries[existingIndex] = { date: today, gratitudes };
    } else {
      localEntries.push({ date: today, gratitudes });
    }
    
    this.saveToLocal(localEntries);
    console.log('Saved to local storage. Total entries:', localEntries.length);
    
    // Try to sync to backend in background
    try {
      const isAuthenticated = await AuthService.isAuthenticated();
      console.log('Auth service authenticated:', isAuthenticated);
      
      if (isAuthenticated) {
        const headers = await this.getAuthHeaders();
        
        console.log('Headers:', headers);
        
        const entryData = {
          date: today,
          gratitudes: gratitudes
        };
        
        console.log('Sending to backend:', entryData);
        
        const response = await fetch(ServiceUtils.buildUrl('/gratitude'), {
          method: 'POST',
          headers,
          body: JSON.stringify(entryData)
        });

        console.log('Backend response status:', response.status);
        console.log('Backend response ok:', response.ok);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Failed to sync gratitude entry to backend:', response.status, errorText);
        } else {
          const result = await response.json();
          console.log('Backend sync successful:', result);
        }
      } else {
        console.log('User not authenticated, adding to sync queue');
        // Add to sync queue for later
        this.addToSyncQueue('create', { date: today, gratitudes });
      }
    } catch (error) {
      console.error('Failed to sync gratitude entry to backend:', error);
      // Add to sync queue for retry
      this.addToSyncQueue('create', { date: today, gratitudes });
    }

    // Return optimistic entry
    return {
      userId: 'local',
      entryId: `local-${Date.now()}`,
      date: today,
      gratitude1: gratitudes[0] || '',
      gratitude2: gratitudes[1] || '',
      gratitude3: gratitudes[2] || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  // Sync all local data to backend
  async syncToBackend(): Promise<void> {
    await this.processSyncQueue();
  }
} 