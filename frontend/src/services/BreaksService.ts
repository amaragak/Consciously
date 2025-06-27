// Service for Break Activities operations
// Connects to AWS API Gateway /breaks endpoint

interface BreakActivity {
  breakId: string;
  userId: string;
  name: string;
  duration: string;
  type: 'audio' | 'video' | 'guided' | 'reminder';
  description: string;
  category: 'mindful' | 'creative' | 'reset' | 'movement';
  audioUrl?: string;
  videoUrl?: string;
  tags?: string[];
  mentalState?: string;
  environment?: string;
  energyGoal?: string;
  sensoryPreference?: string;
  createdAt: string;
  updatedAt: string;
}

interface BreaksResponse {
  breaks: BreakActivity[];
  message?: string;
}

export class BreaksService {
  private static apiUrl = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.amazonaws.com/prod';
  private static isConfigured = true; // Always use backend now

  private static getAuthToken(): string | null {
    return localStorage.getItem('conciously-auth-token');
  }

  // Default break library for fallback/mock mode
  private static defaultBreaks: BreakActivity[] = [
    {
      breakId: 'break-1',
      userId: 'default',
      name: 'Deep Breathing',
      duration: '3:00',
      type: 'audio',
      description: 'Calm your mind with breathing exercises',
      category: 'mindful',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-2',
      userId: 'default',
      name: 'Body Scan',
      duration: '5:00',
      type: 'audio',
      description: 'Progressive relaxation meditation',
      category: 'mindful',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-3',
      userId: 'default',
      name: 'Mindful Moment',
      duration: '7:00',
      type: 'audio',
      description: 'Brief mindfulness meditation',
      category: 'mindful',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-4',
      userId: 'default',
      name: 'Creative Visualization',
      duration: '4:00',
      type: 'audio',
      description: 'Spark your imagination',
      category: 'creative',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-5',
      userId: 'default',
      name: 'Idea Brainstorm',
      duration: '5:00',
      type: 'guided',
      description: 'Generate fresh ideas',
      category: 'creative',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-6',
      userId: 'default',
      name: 'Art Break',
      duration: '6:00',
      type: 'video',
      description: 'Quick creative exercises',
      category: 'creative',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-7',
      userId: 'default',
      name: 'Eye Rest',
      duration: '2:00',
      type: 'audio',
      description: 'Reduce eye strain with simple exercises',
      category: 'reset',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-8',
      userId: 'default',
      name: 'Hydration Break',
      duration: '1:00',
      type: 'reminder',
      description: 'Remember to drink water',
      category: 'reset',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-9',
      userId: 'default',
      name: 'Quick Nap',
      duration: '15:00',
      type: 'guided',
      description: 'Power nap for energy reset',
      category: 'reset',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-10',
      userId: 'default',
      name: 'Desk Stretches',
      duration: '5:00',
      type: 'video',
      description: 'Quick stretches for your workspace',
      category: 'movement',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-11',
      userId: 'default',
      name: 'Walk Guide',
      duration: '5:00',
      type: 'audio',
      description: 'Guided walking meditation',
      category: 'movement',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-12',
      userId: 'default',
      name: 'Yoga Flow',
      duration: '10:00',
      type: 'video',
      description: 'Gentle yoga sequence',
      category: 'movement',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-13',
      userId: 'default',
      name: 'Dance Break',
      duration: '3:00',
      type: 'video',
      description: 'Energizing dance movements',
      category: 'movement',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  static async getAllBreaks(): Promise<{ success: boolean; data?: BreakActivity[]; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/breaks`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: BreaksResponse = await response.json();
      return { success: true, data: result.breaks };
    } catch (error: any) {
      console.error('Error getting breaks:', error);
      // Fallback to default breaks if API fails
      return { success: true, data: this.defaultBreaks };
    }
  }

  static async getBreaksByCategory(category: string): Promise<{ success: boolean; data?: BreakActivity[]; error?: string }> {
    const allBreaksResult = await this.getAllBreaks();
    
    if (!allBreaksResult.success || !allBreaksResult.data) {
      return allBreaksResult;
    }

    const filteredBreaks = allBreaksResult.data.filter(breakItem => 
      category === 'all' || breakItem.category === category
    );

    return { success: true, data: filteredBreaks };
  }

  static async createBreak(breakData: Partial<BreakActivity>): Promise<{ success: boolean; data?: BreakActivity; error?: string }> {
    try {
      const token = this.getAuthToken();
      const response = await fetch(`${this.apiUrl}/breaks`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(breakData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return { success: true, data: result.break };
    } catch (error: any) {
      console.error('Error creating break:', error);
      return { success: false, error: error.message };
    }
  }

  // Always connected to backend now
}

export type { BreakActivity }; 