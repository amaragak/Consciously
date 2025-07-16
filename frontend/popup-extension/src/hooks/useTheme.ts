import { useState, useEffect, useCallback } from 'react';

export type ThemeType = 'earth' | 'nebula' | 'oceansun' | 'foresthires' | 'mountains' | 'nightmountain' | 'nightdesert' | 'ayahuasca' | 'buddha' | 'tibetan' | 'suncartoon' | 'milkyway' | 'sunsetbeach' | 'moon' | 'sun' | 'heaven' | 'sistine-chapel' | 'beatific-rivermonk' | 'beatific-borealis';

export interface ThemeConfig {
  name: string;
  displayName: string;
  backgroundImage?: string;
  headerGradient: string;
  buttonGradient: string;
  accentColor: string;
  isDefault?: boolean;
  isTransparent?: boolean;
  category: 'space' | 'nature' | 'spiritual' | 'illustration' | 'beatific';
  customBackgroundStyle?: React.CSSProperties;
}

export const themes: Record<ThemeType, ThemeConfig> = {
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
  nightmountain: {
    name: 'nightmountain',
    displayName: 'Night Mountain',
    backgroundImage: '/themes/nightmountain.jpg',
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
  'beatific-rivermonk': {
    name: 'beatific-rivermonk',
    displayName: 'River Monk',
    backgroundImage: '/themes/rivermonk.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'beatific',
    isDefault: true
  },
  'beatific-borealis': {
    name: 'beatific-borealis',
    displayName: 'Borealis',
    backgroundImage: '/themes/borealis.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'beatific'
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
    themes: ['oceansun', 'foresthires', 'mountains', 'nightmountain', 'nightdesert', 'sunsetbeach'] as ThemeType[]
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
  },
  beatific: {
    name: 'Beatific',
    icon: '🕊️',
    themes: ['beatific-rivermonk', 'beatific-borealis'] as ThemeType[]
  }
};

// Global theme state and listeners
let currentThemeState: ThemeType = 'beatific-rivermonk';
const themeListeners: Set<() => void> = new Set();

const notifyThemeChange = () => {
  themeListeners.forEach(listener => listener());
};

export const useTheme = () => {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(currentThemeState);

  useEffect(() => {
    // Load theme from storage on mount
    chrome.storage.sync.get(['selectedTheme'], (result) => {
      if (result.selectedTheme && themes[result.selectedTheme]) {
        currentThemeState = result.selectedTheme;
        setCurrentTheme(result.selectedTheme);
      } else {
        // Set default theme if none is stored
        currentThemeState = 'beatific-rivermonk';
        setCurrentTheme('beatific-rivermonk');
      }
    });

    // Add Chrome storage listener for theme changes
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.selectedTheme && changes.selectedTheme.newValue) {
        const newTheme = changes.selectedTheme.newValue as ThemeType;
        console.log('🎨 Storage theme change detected:', newTheme);
        if (themes[newTheme]) {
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

  const getCurrentTheme = useCallback(() => themes[currentTheme], [currentTheme]);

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