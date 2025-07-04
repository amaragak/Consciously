import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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
