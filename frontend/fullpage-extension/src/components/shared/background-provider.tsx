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

  // Preload background image to prevent flashing
  useEffect(() => {
    if (currentTheme.backgroundImage) {
      const img = new Image();
      img.onload = () => {
        setBackgroundLoaded(true);
      };
      img.onerror = () => {
        setBackgroundLoaded(true); // Continue even if image fails to load
      };
      img.src = currentTheme.backgroundImage;
    } else {
      setBackgroundLoaded(true);
    }
  }, [currentTheme.backgroundImage]);

  const backgroundStyle = currentTheme.backgroundImage
    ? { 
        backgroundImage: `url(${currentTheme.backgroundImage})`, 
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
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20" />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
} 