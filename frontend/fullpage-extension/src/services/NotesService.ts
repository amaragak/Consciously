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

  public static getInstance(): NotesService {
    if (!NotesService.instance) {
      NotesService.instance = new NotesService();
    }
    return NotesService.instance;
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
      console.error('Error updating note:', error);
      throw error;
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
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.archived !== undefined) queryParams.append('archived', params.archived.toString());
      if (params?.search) queryParams.append('search', params.search);

      const response = await fetch(ServiceUtils.buildUrl(`/notes?${queryParams}`), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to get notes: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting notes:', error);
      throw error;
    }
  }

  async deleteNote(noteId: string): Promise<void> {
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
      console.error('Error deleting note:', error);
      throw error;
    }
  }

  async searchNotes(query: string, limit: number = 20): Promise<{ notes: Note[]; count: number }> {
    return this.getNotes({ search: query, limit, archived: false });
  }

  async getArchivedNotes(limit: number = 50): Promise<{ notes: Note[]; count: number }> {
    return this.getNotes({ archived: true, limit });
  }
} 