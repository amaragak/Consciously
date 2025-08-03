import React, { useEffect, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';

interface BackgroundProviderProps {
  children: React.ReactNode;
}

export default function BackgroundProvider({ children }: BackgroundProviderProps) {
  const theme = useTheme();
  const currentTheme = theme.getCurrentTheme();
  const [backgroundLoaded, setBackgroundLoaded] = useState(false);
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string>('');
  const [thumbnailImageUrl, setThumbnailImageUrl] = useState<string>('');
  const [isLoadingHd, setIsLoadingHd] = useState(false);

  // Wait for theme to be loaded from storage
  useEffect(() => {
    if (themeLoaded) return;
    const checkThemeLoaded = () => {
      chrome.storage.sync.get(['selectedTheme'], (result) => {
        setThemeLoaded(true);
        // Start fade transition if we're moving from empty to a real theme
        if (theme.currentTheme === 'empty' && result.selectedTheme && result.selectedTheme !== 'empty') {
          setIsTransitioning(true);
        }
      });
    };
    
    // Check immediately
    checkThemeLoaded();
    
    // Also check after a short delay to ensure storage is ready
    const timer = setTimeout(checkThemeLoaded, 100);
    
    return () => clearTimeout(timer);
  }, []);

  // Progressive loading: thumbnail first, then HD image
  useEffect(() => {
    const loadBackgroundImage = async () => {
      if (currentTheme.backgroundImage) {
        setIsLoadingHd(true);
        
        // Step 1: Load thumbnail immediately for instant preview
        const thumbnailUrl = await theme.getCurrentThemeImage(true); // true = thumbnail
        setThumbnailImageUrl(thumbnailUrl);
        setBackgroundImageUrl(thumbnailUrl); // Show thumbnail first
        
        // Step 2: Load HD image in background
        const hdUrl = await theme.getCurrentThemeImage(false); // false = HD image
        
        if (hdUrl !== thumbnailUrl) {
          const hdImg = new Image();
          hdImg.onload = () => {
            console.log('🎨 HD image loaded, transitioning...');
            setBackgroundImageUrl(hdUrl);
            setIsLoadingHd(false);
            setBackgroundLoaded(true);
          };
          hdImg.onerror = () => {
            console.warn('❌ HD image failed, keeping thumbnail');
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
      className={`min-h-screen w-full relative overflow-hidden transition-opacity duration-1000 ease-in-out ${
        theme.currentTheme === 'empty' ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        fontFamily: "Poppins, sans-serif",
        ...backgroundStyle,
      }}
    >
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