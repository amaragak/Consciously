// Service for User Preferences operations
// Connects to AWS API Gateway /userpreferences endpoint

interface UserPreferences {
  userId: string;
  soundEnabled: boolean;
  volume: number;
  selectedSounds: any[];
  focusTime: number; // in seconds
  breakTime: number; // in seconds
  passiveStashing: boolean;
  expandedSoundCard: number | null;
  expandedGroups: { [key: string]: boolean };
  updatedAt: string;
  createdAt: string;
}

interface UserPreferencesResponse {
  preferences: UserPreferences;
  message?: string;
}

export class UserPreferencesService {
  private static apiUrl = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.amazonaws.com/prod';
  private static isConfigured = true; // Always use backend now

  private static getAuthToken(): string | null {
    return localStorage.getItem('conciously-auth-token');
  }

  // Default preferences for fallback/mock mode
  private static defaultPreferences: Omit<UserPreferences, 'userId' | 'updatedAt' | 'createdAt'> = {
    soundEnabled: false,
    volume: 50,
    selectedSounds: [],
    focusTime: 25 * 60, // 25 minutes
    breakTime: 5 * 60,  // 5 minutes
    passiveStashing: false,
    expandedSoundCard: null,
    expandedGroups: {}
  };

  static async getUserPreferences(): Promise<{ success: boolean; data?: UserPreferences; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/userpreferences`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: UserPreferencesResponse = await response.json();
      return { success: true, data: result.preferences };
    } catch (error: any) {
      console.error('Error getting user preferences:', error);
      // Fallback to default preferences if API fails
      const defaultUserPreferences: UserPreferences = {
        userId: 'fallback-user',
        ...this.defaultPreferences,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      return { success: true, data: defaultUserPreferences };
    }
  }

  static async updateUserPreferences(preferences: Partial<UserPreferences>): Promise<{ success: boolean; data?: UserPreferences; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/userpreferences`, {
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
      return { success: true, data: result.preferences };
    } catch (error: any) {
      console.error('Error updating user preferences:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateSoundPreferences(soundPreferences: { soundEnabled: boolean; volume: number; selectedSounds: any[] }): Promise<{ success: boolean; data?: UserPreferences; error?: string }> {
    return this.updateUserPreferences(soundPreferences);
  }

  static async updateTimerPreferences(timerPreferences: { focusTime: number; breakTime: number }): Promise<{ success: boolean; data?: UserPreferences; error?: string }> {
    return this.updateUserPreferences(timerPreferences);
  }

  static async updateUIPreferences(uiPreferences: { expandedSoundCard?: number | null; expandedGroups?: { [key: string]: boolean }; passiveStashing?: boolean }): Promise<{ success: boolean; data?: UserPreferences; error?: string }> {
    return this.updateUserPreferences(uiPreferences);
  }

  // Always connected to backend now
}

export type { UserPreferences }; 