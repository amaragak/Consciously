export interface S3ThemeImage {
  thumbnailUrl: string;
  hdUrl: string;
  name: string;
  category: string;
}

export class S3ThemeService {
  private static readonly BUCKET_NAME = import.meta.env.VITE_MEDIA_BUCKET_NAME || 'conciouslyextension-media-dev';
  private static readonly REGION = import.meta.env.VITE_REGION || 'eu-west-1';
  private static readonly MEDIA_URL = import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';
  
  // Base URLs for CloudFront (recommended) or S3
  private static getBaseUrl() {
    return this.MEDIA_URL;
  }

  // Get thumbnail URL using the existing CloudFront distribution
  static getThumbnailUrl(category: string, filename: string): string {
    const encodedFilename = encodeURIComponent(filename);
    const url = `${this.getBaseUrl()}/thumbnails/${category}/${encodedFilename}`;
    console.log(`🖼️ Generated thumbnail URL: ${url}`);
    return url;
  }

  // Get HD image URL for background
  static getHdUrl(category: string, filename: string): string {
    const encodedFilename = encodeURIComponent(filename);
    const url = `${this.getBaseUrl()}/themes/${category}/${encodedFilename}`;
    console.log(`🎨 Generated HD URL: ${url}`);
    return url;
  }

  // Get theme image URLs (both thumbnail and HD)
  static getThemeImageUrls(category: string, filename: string): S3ThemeImage {
    const thumbnailUrl = this.getThumbnailUrl(category, filename);
    const hdUrl = this.getHdUrl(category, filename);
    
    console.log(`📋 Theme URLs for ${category}/${filename}:`);
    console.log(`  Thumbnail: ${thumbnailUrl}`);
    console.log(`  HD: ${hdUrl}`);
    
    return {
      thumbnailUrl,
      hdUrl,
      name: filename.replace(/\.[^/.]+$/, ''), // Remove extension
      category
    };
  }

  // Check if image exists (for fallback handling)
  static async checkImageExists(url: string): Promise<boolean> {
    try {
      console.log(`🔍 Checking if image exists: ${url}`);
      const response = await fetch(url, { method: 'HEAD' });
      const exists = response.ok;
      console.log(`✅ Image exists: ${exists} (${response.status})`);
      return exists;
    } catch (error) {
      console.error(`❌ Failed to check image: ${url}`, error);
      return false;
    }
  }

  // Get fallback URL if S3 image doesn't exist
  static getFallbackUrl(category: string, filename: string): string {
    return `/themes/${category}/${filename}`;
  }
} 