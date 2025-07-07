// Service for Break Activities operations
// Connects to AWS API Gateway /breaks endpoint

import { ServiceUtils } from './utils';

interface BreakActivity {
  breakId: string;
  userId?: string;
  title: string;
  description: string;
  duration: number; // in minutes
  type: 'audio' | 'video' | 'guided' | 'reminder';
  breakType: 'Mindfulness' | 'Creative' | 'Reset' | 'Physical';
  category?: string; // e.g., "Midday", "Morning", etc.
  mentalState?: string;
  environment?: string;
  energyGoal?: string;
  sensoryPreference?: string;
  audioUrl?: string;
  videoUrl?: string;
  audiourl?: string; // Backend field name (snake_case)
  videourl?: string; // Backend field name (snake_case)
  videoSource?: string;
  mascotUrl?: string;
  tags?: string[];
  isPublic?: boolean;
  adminCreated?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface BreaksResponse {
  breaks: BreakActivity[];
  message?: string;
}

export class BreaksService {
  private static isConfigured = true; // Always use backend now
  private static CACHE_KEY = 'conciously_breaks_cache';
  private static CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

  // Default break library for fallback/mock mode
  private static defaultBreaks: BreakActivity[] = [
    {
      breakId: 'break-1',
      userId: 'default',
      title: 'Deep Breathing',
      description: 'Calm your mind with breathing exercises',
      duration: 3,
      type: 'audio',
      breakType: 'Mindfulness',
      category: 'Morning',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-2',
      userId: 'default',
      title: 'Body Scan',
      description: 'Progressive relaxation meditation',
      duration: 5,
      type: 'audio',
      breakType: 'Mindfulness',
      category: 'Midday',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-3',
      userId: 'default',
      title: 'Mindful Moment',
      description: 'Brief mindfulness meditation',
      duration: 7,
      type: 'audio',
      breakType: 'Mindfulness',
      category: 'Evening',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-4',
      userId: 'default',
      title: 'Creative Visualization',
      description: 'Spark your imagination',
      duration: 4,
      type: 'audio',
      breakType: 'Creative',
      category: 'Morning',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-5',
      userId: 'default',
      title: 'Idea Brainstorm',
      description: 'Generate fresh ideas',
      duration: 5,
      type: 'guided',
      breakType: 'Creative',
      category: 'Midday',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-6',
      userId: 'default',
      title: 'Art Break',
      description: 'Quick creative exercises',
      duration: 6,
      type: 'video',
      breakType: 'Creative',
      category: 'Afternoon',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-7',
      userId: 'default',
      title: 'Eye Rest',
      description: 'Reduce eye strain with simple exercises',
      duration: 2,
      type: 'audio',
      breakType: 'Reset',
      category: 'Midday',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-8',
      userId: 'default',
      title: 'Hydration Break',
      description: 'Remember to drink water',
      duration: 1,
      type: 'reminder',
      breakType: 'Reset',
      category: 'Anytime',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-9',
      userId: 'default',
      title: 'Quick Nap',
      description: 'Power nap for energy reset',
      duration: 15,
      type: 'guided',
      breakType: 'Reset',
      category: 'Afternoon',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-10',
      userId: 'default',
      title: 'Desk Stretches',
      description: 'Quick stretches for your workspace',
      duration: 5,
      type: 'video',
      breakType: 'Physical',
      category: 'Midday',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-11',
      userId: 'default',
      title: 'Walk Guide',
      description: 'Guided walking meditation',
      duration: 5,
      type: 'audio',
      breakType: 'Physical',
      category: 'Morning',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-12',
      userId: 'default',
      title: 'Yoga Flow',
      description: 'Gentle yoga sequence',
      duration: 10,
      type: 'video',
      breakType: 'Physical',
      category: 'Evening',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      breakId: 'break-13',
      userId: 'default',
      title: 'Dance Break',
      description: 'Energizing dance movements',
      duration: 3,
      type: 'video',
      breakType: 'Physical',
      category: 'Afternoon',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  private static saveCache(data: BreakActivity[]) {
    const record = { timestamp: Date.now(), data };
    try {
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(record));
    } catch {}
  }

  private static loadCache(): BreakActivity[] | null {
    try {
      const raw = localStorage.getItem(this.CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.timestamp < this.CACHE_TTL_MS && Array.isArray(parsed.data)) {
        return parsed.data;
      }
    } catch {}
    return null;
  }

  static async getAllBreaks(): Promise<{ success: boolean; data?: BreakActivity[]; error?: string }> {
    // Try cache first
    const cached = this.loadCache();
    if (cached) {
      return { success: true, data: cached };
    }

    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/breaks'), {
        method: 'GET',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('BreaksService fresh fetch', result);
      this.saveCache(result);
      return { success: true, data: result };
    } catch (error: any) {
      console.error('Error getting breaks:', error);
      // Fallback to default breaks if API fails
      this.saveCache(this.defaultBreaks);
      return { success: true, data: this.defaultBreaks };
    }
  }

  static async getBreaksByCategory(category: string): Promise<{ success: boolean; data?: BreakActivity[]; error?: string }> {
    const allBreaksResult = await this.getAllBreaks();
    
    if (!allBreaksResult.success || !allBreaksResult.data) {
      return allBreaksResult;
    }

    const filteredBreaks = allBreaksResult.data.filter(breakItem => 
      category === 'all' || breakItem.breakType === category
    );

    return { success: true, data: filteredBreaks };
  }

  static async createBreak(breakData: Partial<BreakActivity>): Promise<{ success: boolean; data?: BreakActivity; error?: string }> {
    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/breaks'), {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(breakData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return { success: true, data: result };
    } catch (error: any) {
      console.error('Error creating break:', error);
      return { success: false, error: error.message };
    }
  }

  // Always connected to backend now
}

export type { BreakActivity }; 