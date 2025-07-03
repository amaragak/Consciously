import { AuthService } from './AuthService';
import { ServiceUtils } from './utils';

export interface Note {
  userId: string;
  noteId: string;
  title: string;
  content: string; // Rich text HTML content
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  tags?: string[]; // Optional tags for categorization
  archived?: boolean; // For soft deletion
}

export class NotesService {
  private static instance: NotesService;
  private static STORAGE_KEY = 'conciously_notes';
  private static SYNC_QUEUE_KEY = 'conciously_notes_sync_queue';
  private debounceTimers: Map<string, NodeJS.Timeout> = new Map();

  public static getInstance(): NotesService {
    if (!NotesService.instance) {
      NotesService.instance = new NotesService();
    }
    return NotesService.instance;
  }

  // Local storage helpers
  private saveToLocal(notes: Note[]): void {
    try {
      // Try Chrome storage first, fallback to localStorage
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.set({ [NotesService.STORAGE_KEY]: JSON.stringify(notes) });
      } else {
        localStorage.setItem(NotesService.STORAGE_KEY, JSON.stringify(notes));
      }
    } catch (error) {
      console.error('Failed to save notes to storage:', error);
      // Fallback to localStorage
      try {
        localStorage.setItem(NotesService.STORAGE_KEY, JSON.stringify(notes));
      } catch (fallbackError) {
        console.error('Failed to save notes to localStorage fallback:', fallbackError);
      }
    }
  }

  private loadFromLocal(): Note[] {
    try {
      // For now, use localStorage to avoid async complexity
      // Chrome storage sync will be handled in the context
      const stored = localStorage.getItem(NotesService.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load notes from storage:', error);
      return [];
    }
  }

  private debouncedSync(noteId: string, action: string, data: any, delay: number = 2000): void {
    // Clear existing timer for this note
    const existingTimer = this.debounceTimers.get(noteId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Set new timer
    const timer = setTimeout(() => {
      this.addToSyncQueue(action, data);
      this.debounceTimers.delete(noteId);
    }, delay);

    this.debounceTimers.set(noteId, timer);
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
      localStorage.setItem(NotesService.SYNC_QUEUE_KEY, JSON.stringify(queue));
      this.processSyncQueue(); // Try to sync immediately
    } catch (error) {
      console.error('Failed to add to sync queue:', error);
    }
  }

  private getSyncQueue(): any[] {
    try {
      const stored = localStorage.getItem(NotesService.SYNC_QUEUE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get sync queue:', error);
      return [];
    }
  }

  private async processSyncQueue(): Promise<void> {
    const queue = this.getSyncQueue();
    const processed: string[] = [];

    for (const item of queue) {
      try {
        await this.syncItemToBackend(item);
        processed.push(item.id);
      } catch (error) {
        console.error('Failed to sync item:', item, error);
        item.retryCount = (item.retryCount || 0) + 1;
        if (item.retryCount > 3) {
          processed.push(item.id);
        }
      }
    }

    if (processed.length > 0) {
      const remainingQueue = queue.filter(item => !processed.includes(item.id));
      localStorage.setItem(NotesService.SYNC_QUEUE_KEY, JSON.stringify(remainingQueue));
    }
  }

  private async syncItemToBackend(item: any): Promise<void> {
    const headers = await this.getAuthHeaders();
    
    switch (item.action) {
      case 'create':
        await fetch(ServiceUtils.buildUrl('/notes'), {
          method: 'POST',
          headers,
          body: JSON.stringify(item.data)
        });
        break;
      case 'update':
        await fetch(ServiceUtils.buildUrl(`/notes/${item.data.noteId}`), {
          method: 'PUT',
          headers,
          body: JSON.stringify(item.data)
        });
        break;
      case 'delete':
        await fetch(ServiceUtils.buildUrl(`/notes/${item.data.noteId}`), {
          method: 'DELETE',
          headers
        });
        break;
    }
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      return {
        'Content-Type': 'application/json',
        ...authHeaders
      };
    } catch (error) {
      console.error('Error getting auth token:', error);
      throw new Error('Authentication required');
    }
  }

  async createNote(noteData: Partial<Note>): Promise<Note> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/notes'), {
        method: 'POST',
        headers,
        body: JSON.stringify(noteData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create note: ${response.statusText}`);
      }

      const result = await response.json();
      return result.note;
    } catch (error) {
      console.error('Error creating note:', error);
      throw error;
    }
  }

  async updateNote(noteId: string, updateData: Partial<Note>): Promise<Note> {
    // Update local storage immediately
    const localNotes = this.loadFromLocal();
    const noteIndex = localNotes.findIndex(note => note.noteId === noteId);
    
    if (noteIndex >= 0) {
      localNotes[noteIndex] = {
        ...localNotes[noteIndex],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      this.saveToLocal(localNotes);
    }

    // Debounce backend sync for frequent updates (like typing)
    this.debouncedSync(noteId, 'update', { noteId, ...updateData });
    
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/notes/${noteId}`), {
        method: 'PUT',
        headers,
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update note: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating note (will retry via sync queue):', error);
      // Return local version
      return localNotes[noteIndex];
    }
  }

  async getNote(noteId: string): Promise<Note> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/notes/${noteId}`), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to get note: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting note:', error);
      throw error;
    }
  }

  async getNotes(params?: {
    limit?: number;
    archived?: boolean;
    search?: string;
  }): Promise<{ notes: Note[]; count: number }> {
    try {
      // Fetch from server first
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.archived !== undefined) queryParams.append('archived', params.archived.toString());
      if (params?.search) queryParams.append('search', params.search);

      const response = await fetch(ServiceUtils.buildUrl(`/notes?${queryParams}`), {
        method: 'GET',
        headers
      });

      if (response.ok) {
        const result = await response.json();
        const serverNotes: Note[] = result.notes || [];
        console.log('NotesService: Server returned notes:', serverNotes.length);
        
        // Save server notes to local storage for offline access
        this.saveToLocal(serverNotes);
        
        return { notes: serverNotes, count: serverNotes.length };
      } else {
        console.error('NotesService: Server request failed:', response.status, response.statusText);
        throw new Error(`Failed to fetch notes: ${response.statusText}`);
      }
    } catch (error) {
      console.error('NotesService: Error fetching notes from server:', error);
      
      // Fallback to local storage
      let localNotes = this.loadFromLocal();
      
      // Apply filters
      if (params) {
        if (params.archived !== undefined) {
          localNotes = localNotes.filter(note => !!note.archived === params.archived);
        }
        if (params.search) {
          const searchLower = params.search.toLowerCase();
          localNotes = localNotes.filter(note => 
            note.title.toLowerCase().includes(searchLower) ||
            note.content.toLowerCase().includes(searchLower)
          );
        }
        if (params.limit) {
          localNotes = localNotes.slice(0, params.limit);
        }
      }
      
      return { notes: localNotes, count: localNotes.length };
    }
  }

  private async syncNotesFromBackend(params?: any): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.archived !== undefined) queryParams.append('archived', params.archived.toString());
      if (params?.search) queryParams.append('search', params.search);

      const response = await fetch(ServiceUtils.buildUrl(`/notes?${queryParams}`), {
        method: 'GET',
        headers
      });

      if (response.ok) {
        const result = await response.json();
        const backendNotes: Note[] = result.notes || [];
        
        // Merge with local notes
        const localNotes = this.loadFromLocal();
        const backendNoteMap = new Map(backendNotes.map((note: Note) => [note.noteId, note]));
        
        const mergedNotes = localNotes.map(localNote => 
          backendNoteMap.get(localNote.noteId) || localNote
        );
        
        // Add new backend notes
        backendNotes.forEach((backendNote: Note) => {
          if (!localNotes.find(n => n.noteId === backendNote.noteId)) {
            mergedNotes.push(backendNote);
          }
        });
        
        this.saveToLocal(mergedNotes);
      }
    } catch (error) {
      console.error('Background notes sync failed:', error);
    }
  }

  async deleteNote(noteId: string): Promise<void> {
    // Remove from local storage immediately
    const localNotes = this.loadFromLocal().filter(note => note.noteId !== noteId);
    this.saveToLocal(localNotes);

    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/notes/${noteId}`), {
        method: 'DELETE',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to delete note: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting note (will retry via sync queue):', error);
      // Queue for backend sync retry if offline or failed
      this.addToSyncQueue('delete', { noteId });
    }
  }

  async searchNotes(query: string, limit: number = 20): Promise<{ notes: Note[]; count: number }> {
    return this.getNotes({ search: query, limit, archived: false });
  }

  async getArchivedNotes(limit: number = 50): Promise<{ notes: Note[]; count: number }> {
    return this.getNotes({ archived: true, limit });
  }
} 