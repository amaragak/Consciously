import { useState, useEffect, useCallback } from 'react';

export type ThemeType = 'empty' | 'earth' | 'nebula' | 'oceansun' | 'foresthires' | 'mountains' | 'nightdesert' | 'ayahuasca' | 'buddha' | 'tibetan' | 'suncartoon' | 'milkyway' | 'sunsetbeach' | 'moon' | 'sun' | 'heaven' | 'sistine-chapel' | 'pinklake' | 'sunmirror' | 'forestroad' | 'cloudvalley';

export interface ThemeConfig {
  name: string;
  displayName: string;
  backgroundImage?: string;
  headerGradient: string;
  buttonGradient: string;
  accentColor: string;
  isDefault?: boolean;
  isTransparent?: boolean;
  category: 'hidden' | 'space' | 'nature' | 'spiritual' | 'illustration';
  customBackgroundStyle?: React.CSSProperties;
}

const defaultTheme = 'mountains';

export const themes: Record<ThemeType, ThemeConfig> = {
  empty: {
    name: 'empty',
    displayName: 'Empty',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'hidden'
  },
  earth: {
    name: 'earth',
    displayName: 'Earth',
    backgroundImage: '/themes/earth.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  nebula: {
    name: 'nebula',
    displayName: 'Nebula',
    backgroundImage: '/themes/nebula.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    isTransparent: true,
    category: 'space'
  },
  moon: {
    name: 'moon',
    displayName: 'Moon',
    backgroundImage: '/themes/moon.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  sun: {
    name: 'sun',
    displayName: 'Sun',
    backgroundImage: '/themes/sun.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  oceansun: {
    name: 'oceansun',
    displayName: 'Ocean Sun',
    backgroundImage: '/themes/oceansun.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  foresthires: {
    name: 'foresthires',
    displayName: 'Forest',
    backgroundImage: '/themes/foresthires.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  mountains: {
    name: 'mountains',
    displayName: 'Mountains',
    backgroundImage: '/themes/mountains.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },

  nightdesert: {
    name: 'nightdesert',
    displayName: 'Night Desert',
    backgroundImage: '/themes/nightdesert.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  sunsetbeach: {
    name: 'sunsetbeach',
    displayName: 'Sunset Beach',
    backgroundImage: '/themes/sunsetbeach.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  ayahuasca: {
    name: 'ayahuasca',
    displayName: 'Ayahuasca',
    backgroundImage: '/themes/ayahuasca.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  buddha: {
    name: 'buddha',
    displayName: 'Buddha',
    backgroundImage: '/themes/buddha.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  tibetan: {
    name: 'tibetan',
    displayName: 'Tibetan',
    backgroundImage: '/themes/tibetan.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  heaven: {
    name: 'heaven',
    displayName: 'Heaven',
    backgroundImage: '/themes/heaven.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual',
    customBackgroundStyle: {
      filter: 'brightness(0.7)'
    }
  },
  'sistine-chapel': {
    name: 'sistine-chapel',
    displayName: 'Sistine Chapel',
    backgroundImage: '/themes/sistine-chapel.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  suncartoon: {
    name: 'suncartoon',
    displayName: 'Sun Cartoon',
    backgroundImage: '/themes/suncartoon.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'illustration'
  },
  milkyway: {
    name: 'milkyway',
    displayName: 'Milky Way',
    backgroundImage: '/themes/milkyway.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  pinklake: {
    name: 'pinklake',
    displayName: 'Pink Lake',
    backgroundImage: '/themes/pinklake.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  sunmirror: {
    name: 'sunmirror',
    displayName: 'Sun Mirror',
    backgroundImage: '/themes/sunmirror.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  forestroad: {
    name: 'forestroad',
    displayName: 'Forest Road',
    backgroundImage: '/themes/forestroad.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  cloudvalley: {
    name: 'cloudvalley',
    displayName: 'Cloud Valley',
    backgroundImage: '/themes/cloudvalley.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  }
};

// Theme categories
export const themeCategories = {
  space: {
    name: 'Space',
    icon: '🌌',
    themes: ['earth', 'nebula', 'milkyway', 'moon', 'sun'] as ThemeType[]
  },
  nature: {
    name: 'Nature',
    icon: '🌿',
    themes: ['oceansun', 'foresthires', 'mountains', 'nightdesert', 'sunsetbeach', 'pinklake', 'sunmirror', 'forestroad', 'cloudvalley'] as ThemeType[]
  },
  spiritual: {
    name: 'Spiritual',
    icon: '✨',
    themes: ['ayahuasca', 'buddha', 'tibetan', 'heaven', 'sistine-chapel'] as ThemeType[]
  },
  illustration: {
    name: 'Illustration',
    icon: '🎨',
    themes: ['suncartoon'] as ThemeType[]
  }
};

// Global theme state and listeners
let currentThemeState: ThemeType = 'empty';
const themeListeners: Set<() => void> = new Set();

const notifyThemeChange = () => {
  themeListeners.forEach(listener => listener());
};

export const useTheme = () => {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(currentThemeState);

  useEffect(() => {
    // Load theme from storage on mount
    chrome.storage.sync.get(['selectedTheme'], (result) => {
      if (result.selectedTheme && themes[result.selectedTheme as keyof typeof themes]) {
        currentThemeState = result.selectedTheme as ThemeType;
        setCurrentTheme(result.selectedTheme as ThemeType);
      } else {
        // Set default theme if none is stored
        currentThemeState = defaultTheme;
        setCurrentTheme(defaultTheme);
      }
    });

    // Add Chrome storage listener for theme changes
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.selectedTheme && changes.selectedTheme.newValue) {
        const newTheme = changes.selectedTheme.newValue as ThemeType;
        console.log('🎨 Storage theme change detected:', newTheme);
        if (themes[newTheme as keyof typeof themes]) {
          currentThemeState = newTheme;
          setCurrentTheme(newTheme);
          notifyThemeChange();
        }
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    // Add listener for theme changes
    const listener = () => {
      setCurrentTheme(currentThemeState);
    };
    themeListeners.add(listener);

    return () => {
      themeListeners.delete(listener);
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  const changeTheme = useCallback((theme: ThemeType) => {
    if (themes[theme] && theme !== currentThemeState) {
      console.log('🎨 Theme changing from', currentThemeState, 'to', theme);
      currentThemeState = theme;
      setCurrentTheme(theme);
      // Save theme to storage
      chrome.storage.sync.set({ selectedTheme: theme });
      // Notify all listeners
      notifyThemeChange();
    }
  }, [currentThemeState]);

  const getCurrentTheme = useCallback(() => {
    return themes[currentTheme];
  }, [currentTheme]);

  const getThemeColor = useCallback((colorType: 'primary' | 'secondary' = 'primary') => {
    const colorMap = {
      indigo: { primary: '#6366f1', secondary: '#8b5cf6' },
      blue: { primary: '#3b82f6', secondary: '#06b6d4' },
      emerald: { primary: '#10b981', secondary: '#14b8a6' },
      purple: { primary: '#8b5cf6', secondary: '#6366f1' },
      cyan: { primary: '#06b6d4', secondary: '#3b82f6' },
      green: { primary: '#22c55e', secondary: '#10b981' },
      gray: { primary: '#7b7585', secondary: '#6b7280' },
      rose: { primary: '#dfddca', secondary: '#fda4af' }
    };
    
    const theme = getCurrentTheme();
    return colorMap[theme.accentColor as keyof typeof colorMap]?.[colorType] || colorMap.indigo[colorType];
  }, [getCurrentTheme]);

  return {
    currentTheme,
    changeTheme,
    getCurrentTheme,
    getThemeColor,
    themes
  };
}; 