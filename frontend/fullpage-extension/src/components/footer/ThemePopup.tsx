import React, { useState, useEffect } from 'react';
import { themes, themeCategories, ThemeType, useTheme, ThemeConfig } from '../../hooks/useTheme';
import { useLightDarkMode } from '../../context/light-dark-context';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { setActiveMenu } from '../../store/slices/pageSlice';
import { Menu } from '../ui/menu';
import NewThemesMenu from './new-themes-menu';
import { Rocket, Leaf, Palette, Sparkles, Settings, LucideIcon } from 'lucide-react';
import type { CategoryName } from '../../hooks/useTheme';
import { S3ThemeService } from '../../services/S3ThemeService';


function BackgroundImageMenu() {
  const [selectedCategory, setSelectedCategory] = useState<string>('space');
  const { currentTheme, changeTheme, dynamicThemes, dynamicCategories, isLoading } = useTheme();
  
  // Use dynamic themes if available, otherwise fall back to static themes
  const activeThemes = Object.keys(dynamicThemes).length > 0 ? dynamicThemes : themes;
  const activeCategories = Object.keys(dynamicCategories).length > 0 ? dynamicCategories : themeCategories;
  
  // TEMPORARY: Force use dynamic themes for testing
  const forceDynamicThemes = Object.keys(dynamicThemes).length > 0;
  console.log('🚀 Force dynamic themes:', forceDynamicThemes);
  
  // Debug logging
  console.log('🔍 ThemePopup Debug:', {
    dynamicThemesCount: Object.keys(dynamicThemes).length,
    dynamicCategoriesCount: Object.keys(dynamicCategories).length,
    activeThemesCount: Object.keys(activeThemes).length,
    activeCategoriesCount: Object.keys(activeCategories).length,
    selectedCategory,
    isLoading
  });

  // Preload HD image on hover for instant selection
  const handleThemeHover = (themeKey: ThemeType): void => {
    const theme = themes[themeKey];
    if (theme.s3Image?.hdUrl) {
      const img = new Image();
      img.src = theme.s3Image.hdUrl;
      console.log(`🖼️ Preloading HD: ${theme.s3Image.hdUrl}`);
    }
  };

  return (
    <>
      {/* Category Selection */}
      <div className="mb-4">
        <div className="flex gap-2 overflow-x-auto overflow-y-hidden pb-2" style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#d1d5db #f3f4f6'
        }}>
          {Object.entries(activeCategories).map(([key, category]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              className={`px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap ${
                selectedCategory === key
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Theme Grid - Optimized for Performance */}
      <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        <div className="grid grid-cols-2 gap-3">
          {activeCategories[selectedCategory]?.themes.map((themeKey: string) => {
            const theme = activeThemes[themeKey as keyof typeof activeThemes] as any;
            const isSelected = currentTheme === themeKey;
            
            return (
              <button
                key={themeKey}
                onClick={() => changeTheme(themeKey as ThemeType)}
                className={`relative rounded-lg overflow-hidden ${
                  isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                }`}
                style={{
                  willChange: 'transform',
                  transform: 'translateZ(0)' // Force GPU acceleration
                }}
              >
                {/* Background Preview */}
                <div 
                  className="w-full h-20 bg-cover bg-center relative"
                  style={{
                    backgroundImage: (theme.thumbnailImage || theme.backgroundImage) ? `url(${theme.thumbnailImage || theme.backgroundImage})` : undefined,
                    ...theme.customBackgroundStyle,
                    willChange: 'transform'
                  }}
                >
                  {/* Overlay for better text visibility */}
                  <div className="absolute inset-0 bg-black/20" />
                  
                  {/* Theme name */}
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
                    <p className="text-white text-xs font-medium truncate">{theme.displayName}</p>
                  </div>
                </div>
                
                {/* Selected indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

function ThemeHeaderControls() {
  const { light, toggleMode, textColor, subCardColor } = useLightDarkMode();
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium" style={{ color: textColor }}>Light</span>
      <button
        className="w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-200"
        style={{
          backgroundColor: light ? subCardColor : '#374151'
        }}
        onClick={toggleMode}
        aria-label="Toggle light/dark mode"
      >
        <span
          className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-200 ${!light ? 'translate-x-4' : ''}`}
        />
      </button>
      <span className="text-xs font-medium" style={{ color: textColor }}>Dark</span>
    </div>
  );
}

interface ThemePopupProps {
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function ThemePopup(props: ThemePopupProps) {
  const isOpen = useAppSelector(state => state.page.activeMenu === 'theme');
  const { buttonRef } = props;
  const [activeCategory, setActiveCategory] = useState<keyof typeof themeCategories>('space');
  const [thumbnailsPreloaded, setThumbnailsPreloaded] = useState<boolean>(false);
  const { textColor } = useLightDarkMode();

  // Map icon strings to emoji strings
  const getIconEmoji = (iconName: string) => {
    switch (iconName) {
      case '🌌': return '🌌';
      case '🌿': return '🌿';
      case '✨': return '✨';
      case '🎨': return '🎨';
      case '🕊️': return '🕊️';
      case '🎲': return '🎲';
      default: return '🌌';
    }
  };

  // Dynamically generate subMenuButtons from themeCategories
  const subMenuButtons = Object.entries(themeCategories).map(([key, category]) => {
    return (
      <div className="relative group" key={key}>
        <button
          onClick={() => setActiveCategory(key as keyof typeof themeCategories)}
          className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
            activeCategory === key
              ? 'bg-teal-500 text-white'
              : 'hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
          title={category.name}
        >
          <span style={{ color: textColor, fontSize: 18 }}>{category.icon}</span>
        </button>
        {/* Tooltip */}
        <div className="absolute left-10 top-1/2 -translate-y-1/2 bg-slate-800 dark:bg-slate-700 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
          {category.name}
          <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 bg-slate-800 dark:bg-slate-700 rotate-45"></div>
        </div>
      </div>
    );
  });

  // Helper to map lowercase key to capitalized CategoryName
  const keyToCategoryName = (key: string): CategoryName => {
    const categoryMap: Record<string, CategoryName> = {
      'space': 'Space',
      'nature': 'Nature',
      'spiritual': 'Spiritual',
      'illustration': 'Illustrations',
      'beatific': 'Beatific',
      'misc': 'Misc',
      'auras': 'Auras'
    };
    return categoryMap[key] || 'Space';
  };

  // Preload thumbnails when theme menu opens
  useEffect(() => {
    if (isOpen && !thumbnailsPreloaded) {
      const preloadThumbnails = async () => {
        console.log('🖼️ Preloading thumbnails for theme menu...');
        const preloadPromises: Promise<void>[] = [];
        
        // Preload thumbnails for all themes
        Object.values(themeCategories).forEach(category => {
          category.themes.forEach(themeKey => {
            const theme = themes[themeKey];
            if (theme.s3Image?.thumbnailUrl) {
              const img = new Image();
              img.onload = () => {
                console.log(`✅ Preloaded: ${theme.s3Image?.thumbnailUrl}`);
              };
              img.onerror = () => {
                console.warn(`❌ Failed: ${theme.s3Image?.thumbnailUrl}`);
              };
              img.src = theme.s3Image.thumbnailUrl;
              preloadPromises.push(new Promise((resolve) => {
                img.onload = resolve;
                img.onerror = resolve;
              }));
            }
          });
        });
        
        await Promise.allSettled(preloadPromises);
        setThumbnailsPreloaded(true);
        console.log('🎨 Theme menu thumbnails ready!');
      };

      preloadThumbnails();
    }
  }, [isOpen, thumbnailsPreloaded]);

  if (!isOpen) return null;

  return (
    <Menu
      id="theme"
      title="Themes"
      content={<NewThemesMenu activeCategory={keyToCategoryName(activeCategory)} />}
      headerControls={<ThemeHeaderControls />}
      fixedWidth={true}
      customHeight="420px"
      position="bottom-left"
      buttonRef={buttonRef}
      subMenuButtons={subMenuButtons}
    />
  );
}
