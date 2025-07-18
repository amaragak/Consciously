import React, { createContext, useContext, useState, ReactNode } from 'react';

interface LightDarkContextType {
  light: boolean;
  toggleMode: () => void;
  textColor: string;
  textSecondaryColor: string;
  cardColor: string;
  subCardColor: string;
  subCardHover: string;
  subSubMenuDivider: string;
  sideBarColor: string;
  borderColor: string;
  scrollBarColor: string;
  selectedColor: string;
  selectedBorderColor: string;
  selectedTextColor: string;
  hoverBackgroundColor: string;
  menuButtonColor: string;
  menuButtonHoverColor: string;
  menuButtonBorder: string;
  selectedMenuButtonColor: string;
  menuButtonSelectedBorder: string;
}

const LightDarkContext = createContext<LightDarkContextType | undefined>(undefined);

export function LightDarkProvider({ children }: { children: ReactNode }) {
  const [light, setLight] = useState(() => {
    // Initialize from localStorage to prevent flash
    try {
      const stored = localStorage.getItem('light-mode');
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  const toggleMode = () => {
    const newLight = !light;
    setLight(newLight);
    // Save to localStorage
    try {
      localStorage.setItem('light-mode', JSON.stringify(newLight));
    } catch {
      // Ignore localStorage errors
    }
  };

  const textColor = light ? 'black' : 'white';
  const textSecondaryColor = light ? '#6b7280' : '#9ca3af';
  const cardColor = light ? 'rgba(255, 255, 255, 0.93)' : 'rgba(0, 0, 0, 0.67)';
  const subCardColor = light ? '#e5e7eb' : 'rgba(75, 85, 99, 0.3)'; // slate-600/30 for dark mode
  const subCardHover = light ? '#d1d5db' : '#6b7280';
  const subSubMenuDivider = light ? '#d1d5db' : '#6b7280';
  const sideBarColor = light ? '#f8fafc' : '#1f2937';
  const borderColor = light ? '#e5e7eb' : '#374151';
  const scrollBarColor = light ? '#d1d5db #f3f4f6' : '#6b7280 #374151';
  const selectedColor = light ? '#dbeafe' : '#1e3a8a';
  const selectedBorderColor = light ? 'black' : '#3b82f6';
  const selectedTextColor = light ? 'black' : '#ffffff';
  const hoverBackgroundColor = light ? 'rgba(255, 255, 255, 0.77)' : 'rgba(0, 0, 0, 0.88)';
  const menuButtonColor = light ? 'rgba(255, 255, 255, 0.20)' : 'rgba(0, 0, 0, 0.42)';
  // const menuButtonHoverColor = light ? 'rgba(255, 255, 255, 0.30)' : 'rgba(0, 0, 0, 0.67)';
  const menuButtonBorder = light ? 'rgba(255, 255, 255, 0.40)' : '#374151';
  const selectedMenuButtonColor = light ? 'rgba(128, 128, 128, 0.3)' : 'rgba(0, 0, 0, 0.15)';
  const menuButtonSelectedBorder = light ? 'white' : 'white';
  const menuButtonHoverColor = selectedMenuButtonColor;

  const value = {
    light,
    toggleMode,
    textColor,
    textSecondaryColor,
    cardColor,
    subCardColor,
    subCardHover,
    subSubMenuDivider,
    sideBarColor,
    borderColor,
    scrollBarColor,
    selectedColor,
    selectedBorderColor,
    selectedTextColor,
    hoverBackgroundColor,
    menuButtonColor,
    menuButtonHoverColor,
    menuButtonBorder,
    selectedMenuButtonColor,
    menuButtonSelectedBorder
  };

  return (
    <LightDarkContext.Provider value={value}>
      {children}
    </LightDarkContext.Provider>
  );
}

export function useLightDarkMode() {
  const context = useContext(LightDarkContext);
  if (context === undefined) {
    throw new Error('useLightDarkMode must be used within a LightDarkProvider');
  }
  return context;
} 