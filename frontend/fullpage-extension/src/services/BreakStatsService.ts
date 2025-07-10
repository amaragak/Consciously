import { AuthService } from './AuthService';
import { ServiceUtils } from './utils';

export interface BreakStatsSession {
  userId: string;
  sessionId: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration: number; // in seconds
  breakType: 'Mindfulness' | 'Creative' | 'Reset' | 'Stillness' | 'Movement' | 'Social' | 'Other';
  breakGoal?: number; // Daily break goal in minutes
  breakSource?: 'timer' | 'video' | 'audio'; // Source of the break (timer, video player, audio player)
  status: 'active' | 'completed' | 'interrupted';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BreakAnalytics {
  timeRange: string;
  dailyStats: DailyBreakStats[];
  summary: BreakSummary;
}

export interface DailyBreakStats {
  date: string;
  totalDuration: number; // in minutes
  breaksTaken: number;
  averageDuration: number; // in minutes
  breakTypes: string[];
  goalMet: boolean;
}

export interface BreakSummary {
  totalBreakTime: number; // in minutes
  totalBreaksTaken: number;
  mostUsedBreakType: string;
  breakStreak: number; // consecutive days with at least 1 break
  dailyBreakGoal: number;
  daysGoalMet: number;
  totalDays: number;
  averageDailyBreaks: number;
}

export class BreakStatsService {
  private static instance: BreakStatsService;

  public static getInstance(): BreakStatsService {
    if (!BreakStatsService.instance) {
      BreakStatsService.instance = new BreakStatsService();
    }
    return BreakStatsService.instance;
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

  async createSession(sessionData: Partial<BreakStatsSession>): Promise<BreakStatsSession> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/breakstats'), {
        method: 'POST',
        headers,
        body: JSON.stringify(sessionData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create break session: ${response.statusText}`);
      }

      const result = await response.json();
      return result.session;
    } catch (error) {
      console.error('Error creating break session:', error);
      throw error;
    }
  }

  async updateSession(sessionId: string, updateData: Partial<BreakStatsSession>): Promise<BreakStatsSession> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/breakstats/${sessionId}`), {
        method: 'PUT',
        headers,
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update break session: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating break session:', error);
      throw error;
    }
  }

  async getSessions(params?: {
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{ sessions: BreakStatsSession[]; count: number }> {
    try {
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);

      const response = await fetch(ServiceUtils.buildUrl(`/breakstats?${queryParams}`), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to get break sessions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting break sessions:', error);
      throw error;
    }
  }

  async getAnalytics(timeRange: 'last7days' | 'last14days' | 'last30days' = 'last7days'): Promise<BreakAnalytics> {
    try {
      const headers = await this.getAuthHeaders();
      const cacheBuster = Date.now();
      const response = await fetch(ServiceUtils.buildUrl(`/breakstats?analytics=true&timeRange=${timeRange}&_t=${cacheBuster}`), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to get break analytics: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting break analytics:', error);
      throw error;
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/breakstats/${sessionId}`), {
        method: 'DELETE',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to delete break session: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting break session:', error);
      throw error;
    }
  }

  // Helper method to track a break session
  async trackBreakSession(
    duration: number, 
    breakType: BreakStatsSession['breakType'], 
    status: 'completed' | 'interrupted' = 'completed',
    options?: {
      breakGoal?: number;
      notes?: string;
    }
  ): Promise<BreakStatsSession> {
    const sessionData: Partial<BreakStatsSession> = {
      duration,
      breakType,
      status,
      startTime: new Date(Date.now() - duration * 1000).toISOString(),
      endTime: new Date().toISOString(),
      breakGoal: options?.breakGoal,
      notes: options?.notes
    };

    return this.createSession(sessionData);
  }
}
 