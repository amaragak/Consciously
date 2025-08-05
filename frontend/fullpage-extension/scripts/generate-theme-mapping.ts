#!/usr/bin/env ts-node

/**
 * Script to generate static theme mappings from the backend API
 * This ensures our static themes match exactly what's available in S3
 */

interface ThemeInfo {
  name: string;
  displayName: string;
  category: string;
  filename: string;
  hasThumbnail: boolean;
  thumbnailUrl?: string;
  hdUrl?: string;
}

interface ThemeDiscoveryResponse {
  category: string;
  themes: ThemeInfo[];
  total: number;
  cloudfrontUrl: string;
}

const API_BASE_URL = 'https://gbplht22yi.execute-api.eu-west-1.amazonaws.com/prod';
const CATEGORIES = ['space', 'nature', 'spiritual', 'illustration', 'beatific', 'misc', 'auras'];

async function fetchCategoryThemes(category: string): Promise<ThemeDiscoveryResponse> {
  const response = await fetch(`${API_BASE_URL}/theme-discovery?category=${encodeURIComponent(category)}`);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

function generateThemeMapping(themeInfo: ThemeInfo): string {
  const themeKey = themeInfo.name.replace(/\s+/g, '-').toLowerCase();
  const displayName = themeInfo.displayName;
  const category = themeInfo.category;
  const filename = themeInfo.filename;
  
  return `  '${themeKey}': createS3Theme('${themeKey}', '${displayName}', '${category}', '${filename}'),`;
}

function generateCategoryMapping(category: string, themes: ThemeInfo[]): string {
  const categoryName = category.charAt(0).toUpperCase() + category.slice(1);
  const themeKeys = themes.map(t => `'${t.name.replace(/\s+/g, '-').toLowerCase()}'`).join(', ');
  
  return `  ${category}: {
    name: '${categoryName}',
    icon: '${getCategoryIcon(category)}',
    themes: [${themeKeys}] as ThemeType[]
  },`;
}

function getCategoryIcon(category: string): string {
  const icons = {
    space: '🌌',
    nature: '🌿',
    spiritual: '✨',
    illustration: '🎨',
    beatific: '🕊️',
    misc: '🎲',
    auras: '✨'
  };
  return icons[category as keyof typeof icons] || '🎨';
}

async function main() {
  console.log('🔍 Fetching theme data from backend API...\n');
  
  const allThemes: Record<string, ThemeInfo[]> = {};
  
  // Fetch all categories
  for (const category of CATEGORIES) {
    try {
      console.log(`📂 Fetching ${category} themes...`);
      const response = await fetchCategoryThemes(category);
      allThemes[category] = response.themes;
      console.log(`✅ Found ${response.themes.length} themes for ${category}`);
    } catch (error) {
      console.error(`❌ Failed to fetch ${category} themes:`, error);
    }
  }
  
  console.log('\n📝 Generating theme mappings...\n');
  
  // Generate theme mappings
  console.log('// THEME MAPPINGS - Generated from backend API');
  console.log('export const themes: Record<ThemeType, ThemeConfig> = {');
  console.log('  empty: {');
  console.log('    name: \'empty\',');
  console.log('    displayName: \'Empty\',');
  console.log('    headerGradient: \'from-black/40 to-black/20\',');
  console.log('    buttonGradient: \'from-gray-800 to-gray-700\',');
  console.log('    accentColor: \'gray\',');
  console.log('    category: \'hidden\'');
  console.log('  },');
  console.log('');
  
  for (const [category, themes] of Object.entries(allThemes)) {
    console.log(`  // ${category.toUpperCase()} THEMES - Based on actual S3 data`);
    for (const theme of themes) {
      console.log(generateThemeMapping(theme));
    }
    console.log('');
  }
  
  console.log('};');
  console.log('');
  
  // Generate category mappings
  console.log('// THEME CATEGORIES - Updated with correct spellings and mappings');
  console.log('export const themeCategories = {');
  
  for (const [category, themes] of Object.entries(allThemes)) {
    console.log(generateCategoryMapping(category, themes));
  }
  
  console.log('};');
  
  // Generate TypeScript type
  console.log('\n// THEME TYPE - Generated from actual themes');
  const allThemeKeys = Object.values(allThemes).flat().map(t => `'${t.name.replace(/\s+/g, '-').toLowerCase()}'`);
  console.log(`export type ThemeType = 'empty' | ${allThemeKeys.join(' | ')};`);
  
  console.log('\n✅ Theme mapping generation complete!');
  console.log(`📊 Total themes found: ${Object.values(allThemes).flat().length}`);
  console.log(`📁 Categories: ${Object.keys(allThemes).join(', ')}`);
}

main().catch(console.error); 