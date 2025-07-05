import React, { useState } from 'react';
import { themes, themeCategories, ThemeType } from '../../hooks/useTheme';
import { useLightDarkMode } from '../../context/light-dark-context';
import { Menu } from '../ui/menu';

interface CompactSettingsMenuProps {
  isOpen: boolean
  onClose: () => void
  isMinimized: boolean
  onToggleMinimize: () => void
  soundscapes: any[]
  selectedSoundscape: string
  onSoundscapeChange: (soundscape: string) => void
  currentTheme: string
  onThemeChange: (theme: string) => void
  buttonRef?: React.RefObject<HTMLElement>
}

function BackgroundImageMenu({ currentTheme, onThemeChange }: { 
  currentTheme: string
  onThemeChange: (theme: string) => void
}) {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof themeCategories>('space');
  const { subCardColor, selectedColor, selectedBorderColor, selectedTextColor, textColor } = useLightDarkMode();

  return (
    <>
      {/* Category Selection */}
      <div className="mb-4">
        <div className="flex gap-2 overflow-x-auto overflow-y-hidden pb-2" style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#d1d5db #f3f4f6'
        }}>
          {Object.entries(themeCategories).map(([key, category]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key as keyof typeof themeCategories)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors"
              style={{
                backgroundColor: selectedCategory === key ? selectedColor : subCardColor,
                color: selectedCategory === key ? selectedTextColor : textColor,
                border: selectedCategory === key ? `1px solid ${selectedBorderColor}` : 'none'
              }}
            >
              <span>{category.icon}</span>
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Theme Grid */}
      <div className="grid grid-cols-2 gap-3">
        {themeCategories[selectedCategory].themes.map((themeKey) => {
          const theme = themes[themeKey];
          const isSelected = currentTheme === themeKey;
          
          return (
            <button
              key={themeKey}
              onClick={() => onThemeChange(themeKey)}
              className={`relative group rounded-lg overflow-hidden transition-all duration-200 ${
                isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : 'hover:scale-105'
              }`}
            >
              {/* Background Preview */}
              <div 
                className="w-full h-20 bg-cover bg-center relative"
                style={{
                  backgroundImage: theme.backgroundImage ? `url(${theme.backgroundImage})` : undefined,
                  ...theme.customBackgroundStyle
                }}
              >
                {/* Overlay for better text visibility */}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                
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

export default function CompactSettingsMenu({
  isOpen,
  onClose,
  currentTheme,
  onThemeChange,
  buttonRef,
}: CompactSettingsMenuProps) {
  if (!isOpen) return null

  return (
    <Menu
      isOpen={isOpen}
      onClose={onClose}
      title="Theme"
      content={<BackgroundImageMenu currentTheme={currentTheme} onThemeChange={onThemeChange} />}
      headerControls={<ThemeHeaderControls />}
      fixedWidth={true}
      buttonRef={buttonRef}
      position="bottom-left"
    />
  );
}
