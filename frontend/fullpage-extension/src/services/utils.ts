// Utility functions for services
import { Auth } from 'aws-amplify';

export class ServiceUtils {
  private static apiUrl = import.meta.env.VITE_API_URL || 'https://gbplht22yi.execute-api.eu-west-1.amazonaws.com/prod';

  static buildUrl(path: string): string {
    const baseUrl = this.apiUrl.endsWith('/') ? this.apiUrl.slice(0, -1) : this.apiUrl;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${cleanPath}`;
  }

  static async getAuthToken(): Promise<string | null> {
    try {
      const session = await Auth.currentSession();
      return session.getIdToken().getJwtToken();
    } catch (error) {
      console.error('Failed to get auth token:', error);
      return null;
    }
  }

  static async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.getAuthToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
} 