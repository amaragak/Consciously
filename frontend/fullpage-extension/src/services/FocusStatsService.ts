import { AuthService } from './AuthService';
import { ServiceUtils } from './utils';

export interface FocusStatsSession {
  userId: string;
  sessionId: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration: number; // in seconds
  status: 'active' | 'completed' | 'interrupted' | 'resisted';
  timerSessionsStarted: number;
  sessionsResisted: number;
  focusGoal?: number; // Daily focus goal in minutes
  notes?: string;
  taskId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FocusAnalytics {
  timeRange: string;
  dailyStats: DailyFocusStats[];
  summary: FocusSummary;
}

export interface DailyFocusStats {
  date: string;
  totalDuration: number; // in minutes
  timerSessionsStarted: number;
  sessionsResisted: number;
  completedSessions: number;
  goalMet: boolean;
}

export interface FocusSummary {
  totalFocusTime: number; // in minutes
  totalTimerSessions: number;
  totalSessionsResisted: number;
  dailyFocusGoal: number;
  daysGoalMet: number;
  totalDays: number;
  averageDailyFocus: number;
}

export class FocusStatsService {
  private static instance: FocusStatsService;

  public static getInstance(): FocusStatsService {
    if (!FocusStatsService.instance) {
      FocusStatsService.instance = new FocusStatsService();
    }
    return FocusStatsService.instance;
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

  async createSession(sessionData: Partial<FocusStatsSession>): Promise<FocusStatsSession> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/focusstats'), {
        method: 'POST',
        headers,
        body: JSON.stringify(sessionData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create focus session: ${response.statusText}`);
      }

      const result = await response.json();
      return result.session;
    } catch (error) {
      console.error('Error creating focus session:', error);
      throw error;
    }
  }

  async updateSession(sessionId: string, updateData: Partial<FocusStatsSession>): Promise<FocusStatsSession> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/focusstats/${sessionId}`), {
        method: 'PUT',
        headers,
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update focus session: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating focus session:', error);
      throw error;
    }
  }

  async getSessions(params?: {
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{ sessions: FocusStatsSession[]; count: number }> {
    try {
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);

      const response = await fetch(ServiceUtils.buildUrl(`/focusstats?${queryParams}`), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to get focus sessions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting focus sessions:', error);
      throw error;
    }
  }

  async getAnalytics(timeRange: 'last7days' | 'last14days' | 'last30days' = 'last7days'): Promise<FocusAnalytics> {
    try {
      const headers = await this.getAuthHeaders();
      const cacheBuster = Date.now();
      const url = ServiceUtils.buildUrl(`/focusstats?analytics=true&timeRange=${timeRange}&_t=${cacheBuster}`);
      
      console.log('Fetching focus analytics from:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        console.error('Focus analytics API error:', response.status, response.statusText, errorText);
        
        if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication required');
        } else if (response.status === 404) {
          // No data found - return empty analytics structure
          return {
            timeRange,
            dailyStats: [],
            summary: {
              totalFocusTime: 0,
              totalTimerSessions: 0,
              totalSessionsResisted: 0,
              dailyFocusGoal: 0,
              daysGoalMet: 0,
              totalDays: 0,
              averageDailyFocus: 0
            }
          };
        } else {
          throw new Error(`Failed to get focus analytics: ${response.status} ${response.statusText}`);
        }
      }

      const data = await response.json();
      
      // Handle case where API returns empty data or error structure
      if (data.error) {
        console.warn('API returned error in response:', data.error);
        // Return empty analytics structure instead of throwing
        return {
          timeRange,
          dailyStats: [],
          summary: {
            totalFocusTime: 0,
            totalTimerSessions: 0,
            totalSessionsResisted: 0,
            dailyFocusGoal: 0,
            daysGoalMet: 0,
            totalDays: 0,
            averageDailyFocus: 0
          }
        };
      }
      
      return data;
    } catch (error: any) {
      console.error('Error getting focus analytics:', error);
      
      // If it's a network error or fetch failed, return empty data instead of throwing
      if (error?.message?.includes('fetch') || error?.message?.includes('NetworkError') || error?.name === 'TypeError') {
        console.warn('Network error, returning empty analytics');
        return {
          timeRange,
          dailyStats: [],
          summary: {
            totalFocusTime: 0,
            totalTimerSessions: 0,
            totalSessionsResisted: 0,
            dailyFocusGoal: 0,
            daysGoalMet: 0,
            totalDays: 0,
            averageDailyFocus: 0
          }
        };
      }
      
      throw error;
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/focusstats/${sessionId}`), {
        method: 'DELETE',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to delete focus session: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting focus session:', error);
      throw error;
    }
  }

  // Helper method to track a focus session
  async trackFocusSession(duration: number, status: 'completed' | 'interrupted' | 'resisted', options?: {
    timerSessionsStarted?: number;
    sessionsResisted?: number;
    focusGoal?: number;
    notes?: string;
    taskId?: string;
  }): Promise<FocusStatsSession> {
    const sessionData: Partial<FocusStatsSession> = {
      duration,
      status,
      startTime: new Date(Date.now() - duration * 1000).toISOString(),
      endTime: new Date().toISOString(),
      timerSessionsStarted: options?.timerSessionsStarted || 1,
      sessionsResisted: options?.sessionsResisted || (status === 'resisted' ? 1 : 0),
      focusGoal: options?.focusGoal,
      notes: options?.notes,
      taskId: options?.taskId
    };

    return this.createSession(sessionData);
  }
} 