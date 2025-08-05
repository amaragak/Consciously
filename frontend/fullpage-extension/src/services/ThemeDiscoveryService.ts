export interface ThemeInfo {
  name: string;
  displayName: string;
  category: string;
  filename: string;
  hasThumbnail: boolean;
  thumbnailUrl?: string;
  hdUrl?: string;
}

export interface ThemeDiscoveryResponse {
  category: string;
  themes: ThemeInfo[];
  total: number;
  cloudfrontUrl: string;
}

export class ThemeDiscoveryService {
  private static readonly API_BASE_URL = 'https://gbplht22yi.execute-api.eu-west-1.amazonaws.com/prod';

  // Discover themes for a specific category
  static async discoverThemes(category: string): Promise<ThemeDiscoveryResponse> {
    try {
      console.log(`🔍 Discovering themes for category: ${category}`);
      
      const response = await fetch(`${this.API_BASE_URL}/theme-discovery?category=${encodeURIComponent(category)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ThemeDiscoveryResponse = await response.json();
      console.log(`✅ Found ${data.total} themes for category ${category}`);
      
      return data;
    } catch (error) {
      console.error(`❌ Failed to discover themes for category ${category}:`, error);
      throw error;
    }
  }

  // Discover all categories
  static async discoverAllCategories(): Promise<Record<string, ThemeDiscoveryResponse>> {
    const categories = ['space', 'nature', 'spiritual', 'illustration', 'beatific', 'misc', 'auras'];
    const results: Record<string, ThemeDiscoveryResponse> = {};
    
    console.log('🔍 Discovering themes for all categories...');
    
    for (const category of categories) {
      try {
        results[category] = await this.discoverThemes(category);
      } catch (error) {
        console.error(`❌ Failed to discover themes for category ${category}:`, error);
        // Continue with other categories even if one fails
      }
    }
    
    console.log(`✅ Discovery complete. Found themes for ${Object.keys(results).length} categories`);
    return results;
  }

  // Convert theme info to theme configuration
  static convertToThemeConfig(themeInfo: ThemeInfo) {
    return {
      name: themeInfo.name,
      displayName: themeInfo.displayName,
      backgroundImage: themeInfo.hdUrl,
      thumbnailImage: themeInfo.thumbnailUrl,
      headerGradient: 'from-black/40 to-black/20',
      buttonGradient: 'from-gray-800 to-gray-700',
      accentColor: 'gray',
      category: themeInfo.category as any,
      s3Image: {
        thumbnailUrl: themeInfo.thumbnailUrl || '',
        hdUrl: themeInfo.hdUrl || '',
        name: themeInfo.name,
        category: themeInfo.category
      }
    };
  }
} 