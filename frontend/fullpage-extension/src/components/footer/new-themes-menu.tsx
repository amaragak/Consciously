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
  const { currentTheme, changeTheme, getThemeImage } = useTheme();
  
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
    { name: 'Aura', icon: Sparkles }
  ];

  // Get themes from the actual theme data
  const getThemesForCategory = (categoryName: CategoryName) => {
    const categoryKey = Object.keys(themeCategories).find(key => 
      themeCategories[key as keyof typeof themeCategories].name === categoryName
    );
    
    if (!categoryKey) return [];
    
    const themesList = themeCategories[categoryKey as keyof typeof themeCategories].themes.map(themeKey => {
      const theme = themes[themeKey];
      console.log(`🎨 Theme ${themeKey}:`, {
        displayName: theme.displayName,
        thumbnailImage: theme.thumbnailImage,
        backgroundImage: theme.backgroundImage,
        s3Image: theme.s3Image
      });
      
      return {
        name: theme.displayName,
        color: 'from-gray-400 to-gray-600',
        icon: Rocket,
        themeKey: themeKey,
        backgroundImage: theme.thumbnailImage || theme.backgroundImage, // Use thumbnail for preview
        customBackgroundStyle: theme.customBackgroundStyle
      };
    });
    
    console.log(`📋 Found ${themesList.length} themes for category: ${categoryName}`);
    return themesList;
  };

  const currentThemes = getThemesForCategory(activeCategory);

  // Preload all thumbnails when component mounts
  useEffect(() => {
    const preloadThumbnails = async () => {
      if (thumbnailsPreloaded) return;
      
      console.log('🖼️ Preloading all theme thumbnails...');
      const preloadPromises: Promise<void>[] = [];
      
      // Get all themes from all categories
      Object.values(themeCategories).forEach(category => {
        category.themes.forEach(themeKey => {
          const theme = themes[themeKey];
          if (theme.s3Image?.thumbnailUrl) {
            const img = new Image();
            img.onload = () => {
              console.log(`✅ Preloaded thumbnail: ${theme.s3Image?.thumbnailUrl}`);
            };
            img.onerror = () => {
              console.warn(`❌ Failed to preload thumbnail: ${theme.s3Image?.thumbnailUrl}`);
            };
            img.src = theme.s3Image.thumbnailUrl;
            preloadPromises.push(new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve; // Continue even if some fail
            }));
          }
        });
      });
      
      await Promise.allSettled(preloadPromises);
      setThumbnailsPreloaded(true);
      console.log('🎨 All thumbnails preloaded!');
    };

    preloadThumbnails();
  }, [thumbnailsPreloaded]);

  // Preload HD image on hover for instant selection
  const handleThemeHover = (themeKey: string): void => {
    const theme = themes[themeKey];
    if (theme.s3Image?.hdUrl) {
      const img = new Image();
      img.src = theme.s3Image.hdUrl;
      console.log(`🖼️ Preloading HD: ${theme.s3Image.hdUrl}`);
    }
  };

  const handleThemeSelect = (themeKey: string): void => {
    setSelectedTheme(selectedTheme === themeKey ? null : themeKey);
    // Change the actual theme
    changeTheme(themeKey as any);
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

        {/* Themes Grid - 2x2 */}
        <div className="grid grid-cols-2 gap-4">
          {currentThemes.map((theme, index: number) => {
            const isSelected = currentTheme === theme.themeKey;
            
            return (
              <div
                key={`${theme.themeKey}-${index}`}
                className={`relative group cursor-pointer rounded-xl overflow-hidden transition-all duration-200 hover:scale-105 ${
                  isSelected ? 'ring-2 ring-blue-400 shadow-xl' : 'shadow-md'
                }`}
                style={{ aspectRatio: '1.2/1', minHeight: '80px' }}
                onClick={() => handleThemeSelect(theme.themeKey)}
                onMouseEnter={() => handleThemeHover(theme.themeKey)}
              >
                {/* Background Preview */}
                <div 
                  className="w-full h-full bg-cover bg-center relative"
                  style={{
                    backgroundImage: theme.backgroundImage ? `url(${theme.backgroundImage})` : undefined,
                    ...theme.customBackgroundStyle
                  }}
                >
                  {/* Overlay for better text visibility */}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                  
                  {/* Theme name overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 p-2">
                    <span className="text-white font-medium text-sm text-center block">
                      {theme.name}
                    </span>
                  </div>
                  
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-200"></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
  );
};

export default NewThemesMenu;