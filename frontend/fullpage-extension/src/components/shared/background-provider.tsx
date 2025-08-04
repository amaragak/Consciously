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
  const [previousTheme, setPreviousTheme] = useState<string>('');
  const [isFading, setIsFading] = useState(false);
  const [previousImageUrl, setPreviousImageUrl] = useState<string>('');
  const [fadeProgress, setFadeProgress] = useState(0); // 0 = old image, 1 = new image
  const [newImageUrl, setNewImageUrl] = useState<string>(''); // Store new image separately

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

  // Progressive loading: keep old image until HD image loads, then transition
  useEffect(() => {
    const loadBackgroundImage = async () => {
      if (currentTheme.backgroundImage) {
        setIsLoadingHd(true);
        
        // Step 1: Load HD image in background without showing it yet
        const hdUrl = await theme.getCurrentThemeImage(false); // false = HD image
        
        if (hdUrl && hdUrl !== backgroundImageUrl) {
          const hdImg = new Image();
          hdImg.onload = () => {
            console.log('🎨 HD image loaded, starting 0.5s transition...');
            // Trigger the crossfade transition when HD image loads
            setPreviousImageUrl(backgroundImageUrl);
            setNewImageUrl(hdUrl);
            setIsFading(true);
            setFadeProgress(0);
            
            // Start the 0.5 second transition
            const startTime = Date.now();
            const duration = 500;
            
            const animateFade = () => {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(elapsed / duration, 1);
              
              // Ultra-smooth ease-in-out function with extra smoothness at the end
              const easedProgress = 0.5 * (1 - Math.cos(progress * Math.PI)) + 0.03 * Math.sin(progress * Math.PI * 5) + 0.02 * Math.sin(progress * Math.PI * 7) + 0.01 * Math.sin(progress * Math.PI * 11);
              
              setFadeProgress(easedProgress);
              
              if (progress < 1) {
                requestAnimationFrame(animateFade);
              } else {
                // Animation complete
                setFadeProgress(1);
                setTimeout(() => {
                  setIsFading(false);
                  setFadeProgress(0);
                  setNewImageUrl('');
                  setBackgroundImageUrl(hdUrl);
                }, 50);
              }
            };
            
            requestAnimationFrame(animateFade);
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
            {/* Previous background layer (fading out) */}
      {(isFading || (previousImageUrl && !backgroundImageUrl)) && previousImageUrl && (
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${previousImageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: isFading ? (1 - fadeProgress) : 1, // Perfect complementary: 100% → 0%
            transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            ...currentTheme.customBackgroundStyle
          }}
        />
      )}
      
      {/* Current background layer - always show to prevent white flash */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${isFading ? newImageUrl : backgroundImageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: isFading ? fadeProgress : 1, // Perfect complementary: 0% → 100%
          transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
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