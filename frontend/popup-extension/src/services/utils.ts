// Utility functions for services
import { Auth } from 'aws-amplify';

export class ServiceUtils {
  private static apiUrl = import.meta.env.VITE_API_URL || 'https://your-api-gateway-url.amazonaws.com/prod';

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

/**
 * Generate a video URL for a break title using the consistent pattern:
 * https://dfdyd2eaclmeb.cloudfront.net/video/{break title}.mp4
 * 
 * @param breakTitle - The title of the break
 * @param baseUrl - Optional base URL (defaults to environment variable or CloudFront URL)
 * @returns The encoded video URL
 */
export function generateVideoUrl(breakTitle: string, baseUrl?: string): string {
  const mediaBaseUrl = baseUrl || import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';
  const encodedTitle = encodeURIComponent(breakTitle);
  return `${mediaBaseUrl}/video/${encodedTitle}.mp4`;
}

/**
 * Generate an audio URL for a break title using the consistent pattern:
 * https://dfdyd2eaclmeb.cloudfront.net/audio/{break title}.mp3
 * 
 * @param breakTitle - The title of the break
 * @param baseUrl - Optional base URL (defaults to environment variable or CloudFront URL)
 * @returns The encoded audio URL
 */
export function generateAudioUrl(breakTitle: string, baseUrl?: string): string {
  const mediaBaseUrl = baseUrl || import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';
  const encodedTitle = encodeURIComponent(breakTitle);
  return `${mediaBaseUrl}/audio/${encodedTitle}.mp3`;
} 