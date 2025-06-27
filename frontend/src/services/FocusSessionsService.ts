// Service for Focus Sessions operations
// Connects to AWS API Gateway /focussessions endpoint

interface FocusSession {
  userId: string;
  sessionId: string;
  sessionType: 'focus' | 'break';
  startTime: string;
  endTime?: string;
  duration: number; // in seconds
  completed: boolean;
  selectedBreak?: string; // for break sessions
  activeTab: 'focus' | 'break';
  createdAt: string;
  updatedAt: string;
}

interface FocusSessionsResponse {
  sessions: FocusSession[];
  message?: string;
}

interface SessionStats {
  totalSessions: number;
  totalFocusTime: number;
  totalBreakTime: number;
  completedSessions: number;
  averageSessionLength: number;
}

export class FocusSessionsService {
  private static apiUrl = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.amazonaws.com/prod';
  private static isConfigured = true; // Always use backend now

  private static getAuthToken(): string | null {
    return localStorage.getItem('conciously-auth-token');
  }

  static async createSession(sessionData: {
    sessionType: 'focus' | 'break';
    duration: number;
    selectedBreak?: string;
    activeTab?: 'focus' | 'break';
  }): Promise<{ success: boolean; data?: FocusSession; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/focussessions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...sessionData,
          startTime: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return { success: true, data: result.session };
    } catch (error: any) {
      console.error('Error creating focus session:', error);
      return { success: false, error: error.message };
    }
  }

  static async completeSession(sessionId: string, completed: boolean = true): Promise<{ success: boolean; data?: FocusSession; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/focussessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          completed,
          endTime: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return { success: true, data: result.session };
    } catch (error: any) {
      console.error('Error completing focus session:', error);
      return { success: false, error: error.message };
    }
  }

  static async getUserSessions(startDate?: string, endDate?: string): Promise<{ success: boolean; data?: FocusSession[]; error?: string }> {
    try {
      const token = this.getAuthToken();
      let url = `${this.apiUrl}/focussessions`;
      const params = new URLSearchParams();
      
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: FocusSessionsResponse = await response.json();
      return { success: true, data: result.sessions };
    } catch (error: any) {
      console.error('Error getting focus sessions:', error);
      return { success: false, error: error.message };
    }
  }

  static async getSessionStats(): Promise<{ success: boolean; data?: SessionStats; error?: string }> {
    const sessionsResult = await this.getUserSessions();
    
    if (!sessionsResult.success || !sessionsResult.data) {
      return { success: false, error: 'Failed to get sessions' };
    }

    const sessions = sessionsResult.data;
    const stats: SessionStats = {
      totalSessions: sessions.length,
      totalFocusTime: sessions
        .filter(s => s.sessionType === 'focus')
        .reduce((total, s) => total + s.duration, 0),
      totalBreakTime: sessions
        .filter(s => s.sessionType === 'break')
        .reduce((total, s) => total + s.duration, 0),
      completedSessions: sessions.filter(s => s.completed).length,
      averageSessionLength: sessions.length > 0 
        ? sessions.reduce((total, s) => total + s.duration, 0) / sessions.length 
        : 0
    };

    return { success: true, data: stats };
  }

  static async getTodaySessions(): Promise<{ success: boolean; data?: FocusSession[]; error?: string }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.getUserSessions(today.toISOString(), tomorrow.toISOString());
  }

  // Always connected to backend now
}

export type { FocusSession, SessionStats }; 