import React, { useState, useEffect } from 'react';
import { 
  Rocket, 
  Leaf, 
  Palette, 
  Sparkles,
  Settings,
  Sun,
  Moon,
  ChevronLeft,
  CloudRain,
  Trees,
  Wind,
  Zap,
  LucideIcon
} from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';
import { themes, themeCategories, CategoryName, useTheme } from '../../hooks/useTheme';
import { S3ThemeService } from '../../services/S3ThemeService';

interface Category {
  name: CategoryName;
  icon: LucideIcon;
}

interface Theme {
  name: string;
  color: string;
  icon: LucideIcon;
  themeKey: string;
  backgroundImage?: string;
  customBackgroundStyle?: React.CSSProperties;
  isStatic?: boolean;
  isDynamic?: boolean;
}

type ThemesData = Record<CategoryName, Theme[]>;

interface NewThemesMenuProps {
  activeCategory?: CategoryName;
}

const NewThemesMenu: React.FC<NewThemesMenuProps> = ({ activeCategory: externalActiveCategory }) => {
  const [internalActiveCategory, setInternalActiveCategory] = useState<CategoryName>('Space');
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [thumbnailsPreloaded, setThumbnailsPreloaded] = useState<boolean>(false);
  const { textColor } = useLightDarkMode();
  const { currentTheme, changeTheme, getThemeImage, dynamicThemes, dynamicCategories } = useTheme();
  
  // Use external activeCategory if provided, otherwise use internal state
  const activeCategory = externalActiveCategory || internalActiveCategory;
  const setActiveCategory = externalActiveCategory ? (() => {}) : setInternalActiveCategory;

  const categories: Category[] = [
    { name: 'Space', icon: Rocket },
    { name: 'Nature', icon: Leaf },
    { name: 'Illustrations', icon: Palette },
    { name: 'Spiritual', icon: Sparkles },
    { name: 'Beatific', icon: Sparkles },
    { name: 'Misc', icon: Settings },
    { name: 'Auras', icon: Sparkles }
  ];

  // Get themes from the actual theme data
  const getThemesForCategory = (categoryName: CategoryName) => {
    try {
      // For Auras category, ONLY use static themes to ensure correct auras display
      if (categoryName === 'Auras') {
        const staticCategoryKey = Object.keys(themeCategories).find(key => 
          themeCategories[key as keyof typeof themeCategories].name === categoryName
        );
        
        if (staticCategoryKey) {
          const staticThemes = themeCategories[staticCategoryKey as keyof typeof themeCategories].themes.map((themeKey: string) => {
            const theme = themes[themeKey as keyof typeof themes] as any;
            return {
              name: theme.displayName,
              color: 'from-gray-400 to-gray-600',
              icon: Rocket,
              themeKey: themeKey,
              backgroundImage: theme.thumbnailImage || theme.backgroundImage,
              customBackgroundStyle: theme.customBackgroundStyle,
              isStatic: true
            };
          });
          
          return staticThemes;
        }
      }
      
      // For all other categories, use the existing logic
      const staticCategoryKey = Object.keys(themeCategories).find(key => 
        themeCategories[key as keyof typeof themeCategories].name === categoryName
      );
      
      const dynamicCategoryKey = Object.keys(dynamicCategories).find(key => 
        (dynamicCategories as any)[key]?.name === categoryName
      );
      
      let themesList: Theme[] = [];
      const existingThemeKeys = new Set<string>(); // Track existing theme keys to prevent duplicates
      
      // First, add static themes (always available)
      if (staticCategoryKey) {
        const staticThemes = themeCategories[staticCategoryKey as keyof typeof themeCategories].themes.map((themeKey: string) => {
          const theme = themes[themeKey as keyof typeof themes] as any;
          existingThemeKeys.add(themeKey); // Track this theme key
          return {
            name: theme.displayName,
            color: 'from-gray-400 to-gray-600',
            icon: Rocket,
            themeKey: themeKey,
            backgroundImage: theme.thumbnailImage || theme.backgroundImage,
            customBackgroundStyle: theme.customBackgroundStyle,
            isStatic: true // Mark as static for potential styling
          };
        });
        themesList.push(...staticThemes);
      }
      
      // Then, append only NEW dynamic themes (avoid duplicates)
      if (dynamicCategoryKey && Object.keys(dynamicThemes).length > 0) {
        try {
          const dynamicThemeList = (dynamicCategories as any)[dynamicCategoryKey]?.themes
            .filter((themeKey: string) => {
              // Only include themes that don't already exist in static themes
              // Use exact name matching to prevent duplicates
              const isNew = !existingThemeKeys.has(themeKey);
              if (!isNew) {
                console.log(`🔍 Skipping duplicate: "${themeKey}"`);
              }
              return isNew;
            })
            .map((themeKey: string) => {
              const theme = dynamicThemes[themeKey as keyof typeof dynamicThemes] as any;
              // Skip themes that don't exist in dynamicThemes
              if (!theme) {
                console.warn(`⚠️ Dynamic theme not found: ${themeKey}`);
                return null;
              }
              return {
                name: theme.displayName,
                color: 'from-gray-400 to-gray-600',
                icon: Rocket,
                themeKey: themeKey,
                backgroundImage: theme.thumbnailImage || theme.backgroundImage,
                customBackgroundStyle: theme.customBackgroundStyle,
                isDynamic: true // Mark as dynamic for potential styling
              };
            }).filter(Boolean) || [];
          themesList.push(...dynamicThemeList);
        } catch (dynamicError) {
          console.error('❌ Error loading dynamic themes:', dynamicError);
          // Continue with static themes only
        }
      }
      
      const staticCount = staticCategoryKey ? themeCategories[staticCategoryKey as keyof typeof themeCategories].themes.length : 0;
      const dynamicCount = dynamicCategoryKey && Object.keys(dynamicThemes).length > 0 ? (dynamicCategories as any)[dynamicCategoryKey]?.themes.length || 0 : 0;
      
      console.log(`🔍 Category: ${categoryName} - Static: ${staticCount}, Dynamic: ${dynamicCount}, Total: ${themesList.length}`);
      console.log('🔍 Dynamic themes available:', Object.keys(dynamicThemes).length > 0 ? 'Yes' : 'No');
      console.log('🔍 Themes being returned:', themesList.map(t => t.themeKey));
      
      return themesList;
    } catch (error) {
      console.error('❌ Error in getThemesForCategory:', error);
      // Return empty array as fallback
      return [];
    }
  };

  const currentThemes = getThemesForCategory(activeCategory);

  // Removed expensive preloading for better performance

  // Removed hover preloading for better performance

  const handleThemeSelect = (themeKey: string): void => {
    console.log('🎯 Theme clicked:', themeKey);
    console.log('🎯 Theme data:', currentThemes.find(t => t.themeKey === themeKey));
    
    setSelectedTheme(selectedTheme === themeKey ? null : themeKey);
    // Change the actual theme
    changeTheme(themeKey as any);
    
    console.log('🎯 Theme changed to:', themeKey);
  };

  const toggleDarkMode = (): void => {
    setIsDark(!isDark);
  };

  const toggleCollapse = (): void => {
    setIsCollapsed(!isCollapsed);
  };

  const themeClasses = isDark 
    ? 'bg-slate-800 text-white' 
    : 'bg-white text-gray-900';
  
  const sidebarClasses = isDark 
    ? 'bg-slate-900' 
    : 'bg-gray-100';

  // Collapsed state - show only icon
  if (isCollapsed) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className={`w-21 h-21 rounded-3xl flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 ${sidebarClasses}`}>
          <button
            onClick={toggleCollapse}
            className={`w-15 h-15 rounded-xl flex items-center justify-center transition-all duration-200 ${
              isDark ? 'text-gray-400 hover:text-white hover:bg-slate-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            <Palette size={30} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 pt-0 -mt-2">
        {/* Category Header */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-base font-semibold capitalize" style={{ color: textColor }}>{activeCategory}</span>
          </div>
        </div>

        {/* Themes Grid - 2x2 - Optimized for Performance */}
        <div className="grid grid-cols-2 gap-4">
          {currentThemes.map((theme, index: number) => {
            const isSelected = currentTheme === theme.themeKey;
            
            return (
              <div
                key={`${theme.themeKey}-${index}`}
                className={`relative cursor-pointer rounded-xl overflow-hidden ${
                  isSelected ? 'ring-2 ring-blue-400 shadow-xl' : 'shadow-md'
                }`}
                style={{ 
                  aspectRatio: '1.2/1', 
                  minHeight: '80px',
                  willChange: 'transform',
                  transform: 'translateZ(0)' // Force GPU acceleration
                }}
                onClick={() => handleThemeSelect(theme.themeKey)}
              >
                {/* Background Preview */}
                <div 
                  className="w-full h-full bg-cover bg-center relative"
                  style={{
                    backgroundImage: theme.backgroundImage ? `url(${theme.backgroundImage})` : undefined,
                    ...theme.customBackgroundStyle,
                    willChange: 'transform'
                  }}
                >
                  {/* Overlay for better text visibility */}
                  <div className="absolute inset-0 bg-black/20" />
                  
                  {/* Theme name overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 p-2">
                    <span className="text-white font-medium text-sm text-center block">
                      {theme.name}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
  );
};

export default NewThemesMenu;