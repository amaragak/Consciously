import React, { useState } from 'react';
import { themes, themeCategories, ThemeType } from '../../hooks/useTheme';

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
}

function BackgroundImageMenu({ onClose, currentTheme, onThemeChange }: { 
  onClose: () => void
  currentTheme: string
  onThemeChange: (theme: string) => void
}) {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof themeCategories>('space');

  return (
    <div className="max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden" style={{ height: '400px' }}>
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-200 p-4">
        {/* Close button */}
        <div className="flex justify-end mb-3">
          <button
            onClick={onClose}
            className="bg-gray-100 hover:bg-gray-200 rounded-full p-1.5 transition-colors"
          >
            <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <h2 className="text-lg font-bold mb-4 text-gray-900">Background Theme</h2>
        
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
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === key
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="p-4 overflow-y-auto overflow-x-hidden" style={{ 
        height: 'calc(400px - 140px)',
        scrollbarWidth: 'thin',
        scrollbarColor: '#d1d5db #f3f4f6'
      }}>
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
      </div>
    </div>
  );
}

export default function CompactSettingsMenu({
  isOpen,
  onClose,
  currentTheme,
  onThemeChange,
}: CompactSettingsMenuProps) {
  if (!isOpen) return null

  return (
    <div className="fixed bottom-20 left-6 z-50">
      <BackgroundImageMenu 
        onClose={onClose} 
        currentTheme={currentTheme}
        onThemeChange={onThemeChange}
      />
    </div>
  )
}
