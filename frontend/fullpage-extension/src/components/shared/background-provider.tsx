import React, { useEffect, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';

interface BackgroundProviderProps {
  children: React.ReactNode;
}

export default function BackgroundProvider({ children }: BackgroundProviderProps) {
  console.log('🎨 BackgroundProvider rendering...');
  const theme = useTheme();
  const currentTheme = theme.getCurrentTheme();
  const [backgroundLoaded, setBackgroundLoaded] = useState(false);
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string>('');
  const [isLoadingHd, setIsLoadingHd] = useState(false);
  const [previousTheme, setPreviousTheme] = useState<string>('');

  // Wait for theme to be loaded from storage
  useEffect(() => {
    if (themeLoaded) return;
    
    const checkThemeLoaded = () => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.get(['selectedTheme'], (result) => {
            setThemeLoaded(true);
          });
        } else {
          // In dev mode, just mark as loaded immediately
          console.log('[BackgroundProvider] Chrome storage not available, using default theme');
          setThemeLoaded(true);
        }
      } catch (error) {
        console.warn('[BackgroundProvider] Error checking theme:', error);
        setThemeLoaded(true); // Don't block rendering
      }
    };
    
    // Check immediately
    checkThemeLoaded();
    
    // Also check after a short delay to ensure storage is ready
    const timer = setTimeout(() => {
      if (!themeLoaded) {
        checkThemeLoaded();
      }
    }, 100);
    
    // Fallback: mark as loaded after 1 second max
    const fallbackTimer = setTimeout(() => {
      if (!themeLoaded) {
        console.log('[BackgroundProvider] Timeout, marking theme as loaded');
        setThemeLoaded(true);
      }
    }, 1000);
    
    return () => {
      clearTimeout(timer);
      clearTimeout(fallbackTimer);
    };
  }, [themeLoaded]);

  // Instant loading: show HD image immediately when loaded
  useEffect(() => {
    const loadBackgroundImage = async () => {
      if (currentTheme.backgroundImage) {
        setIsLoadingHd(true);
        
        // Load HD image directly
        const hdUrl = await theme.getCurrentThemeImage(false); // false = HD image
        
        if (hdUrl && hdUrl !== backgroundImageUrl) {
          const hdImg = new Image();
          hdImg.onload = () => {
            console.log('🎨 HD image loaded, showing instantly...');
            // Show HD image immediately without animation
            setBackgroundImageUrl(hdUrl);
            setIsLoadingHd(false);
            setBackgroundLoaded(true);
          };
          hdImg.onerror = () => {
            console.warn('❌ HD image failed, keeping current image');
            setIsLoadingHd(false);
            setBackgroundLoaded(true);
          };
          hdImg.src = hdUrl;
        } else {
          setIsLoadingHd(false);
          setBackgroundLoaded(true);
        }
      } else {
        setBackgroundLoaded(true);
      }
    };

    loadBackgroundImage();
  }, [currentTheme.backgroundImage, theme.currentTheme]);

  // Handle theme change - now handled in onload transition
  useEffect(() => {
    // Skip on initial load or if theme hasn't changed
    if (!previousTheme || previousTheme === theme.currentTheme) {
      setPreviousTheme(theme.currentTheme);
      return;
    }

    console.log('🎨 Theme changed, will transition when HD image loads...');
    // The actual transition is now handled in the onload callback
  }, [theme.currentTheme, previousTheme]);

  const backgroundStyle = backgroundImageUrl
    ? { 
        backgroundImage: `url(${backgroundImageUrl})`, 
        backgroundSize: "cover", 
        backgroundPosition: "center",
        ...currentTheme.customBackgroundStyle
      }
    : {
        backgroundImage: 'linear-gradient(135deg, #92400e 0%, #a16207 50%, #92400e 100%)',
      };

  return (
    <div 
      className={`min-h-screen w-full relative overflow-hidden ${
        theme.currentTheme === 'empty' ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        fontFamily: "Poppins, sans-serif",
      }}
    >
      {/* Single background layer - instant loading */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          ...currentTheme.customBackgroundStyle
        }}
      />
      
      {/* Loading indicator for HD image */}
      {isLoadingHd && (
        <div className="absolute top-4 right-4 z-20 bg-black/50 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          <span>Loading HD...</span>
        </div>
      )}
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20" />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
} 