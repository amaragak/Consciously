import React, { useState } from 'react';
import FocusSoundControls from './FocusSoundControls';
import { useTheme, ThemeType, themeCategories } from '../hooks/useTheme';

interface SettingsPanelProps {
  notificationsOn: boolean;
  chimeMuted: boolean;
  soundscapeMuted: boolean;
  onNotificationsChange: (value: boolean) => void;
  onChimeMutedChange: (value: boolean) => void;
  onSoundscapeMutedChange: (value: boolean) => void;
  onBackToTimer: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  notificationsOn,
  chimeMuted,
  soundscapeMuted,
  onNotificationsChange,
  onChimeMutedChange,
  onSoundscapeMutedChange,
  onBackToTimer
}) => {
  const { currentTheme, changeTheme, themes } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const handleThemeSelect = (themeKey: ThemeType) => {
    changeTheme(themeKey);
    setSelectedCategory(null); // Go back to folder view after selection
  };

  const renderThemeGrid = (themeKeys: ThemeType[]) => (
    <div className="grid grid-cols-2 gap-3">
      {themeKeys.map((themeKey) => {
        const theme = themes[themeKey];
        return (
          <button
            key={themeKey}
            onClick={() => handleThemeSelect(themeKey)}
            className={`relative p-3 rounded-2xl border-2 transition-all duration-200 ${
              currentTheme === themeKey
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            <div 
              className={`w-full h-16 rounded-lg bg-cover bg-center mb-2 ${
                theme.backgroundImage 
                  ? '' 
                  : 'bg-gradient-to-br from-slate-100 to-slate-200'
              }`}
              style={theme.backgroundImage ? { backgroundImage: `url(${theme.backgroundImage})` } : {}}
            >
              {!theme.backgroundImage && (
                <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs font-medium">
                  {theme.displayName}
                </div>
              )}
            </div>
            <div className="text-center">
              <div className={`text-sm font-medium ${
                currentTheme === themeKey ? 'text-blue-700' : 'text-slate-700'
              }`}>
                {theme.displayName}
              </div>
              {currentTheme === themeKey && (
                <div className="text-xs text-blue-600 mt-1">✓ Selected</div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Settings</h2>
        <button
          onClick={onBackToTimer}
          className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm rounded-lg transition-colors"
        >
          Back to Timer
        </button>
      </div>

      {/* Theme Selector */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-white">Theme</h3>
        
        {selectedCategory ? (
          // Show themes in selected category
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-white hover:text-gray-300 text-sm flex items-center space-x-1"
              >
                <span>←</span>
                <span>Back to folders</span>
              </button>
            </div>
            <div className="text-white text-sm font-medium mb-2">
              {themeCategories[selectedCategory as keyof typeof themeCategories]?.name} Themes
            </div>
            {renderThemeGrid(themeCategories[selectedCategory as keyof typeof themeCategories]?.themes || [])}
          </div>
        ) : (
          // Show theme folders
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(themeCategories).map(([categoryKey, category]) => (
              <button
                key={categoryKey}
                onClick={() => setSelectedCategory(categoryKey)}
                className="relative p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="text-center">
                  <div className="text-3xl mb-2">{category.icon}</div>
                  <div className="text-sm font-medium text-slate-700">
                    {category.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {category.themes.length} themes
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <FocusSoundControls 
        notificationsOn={notificationsOn}
        setNotificationsOn={onNotificationsChange}
        chimeMuted={chimeMuted}
        setChimeMuted={onChimeMutedChange}
        soundscapeMuted={soundscapeMuted}
        setSoundscapeMuted={onSoundscapeMutedChange}
      />
    </div>
  );
};

export default SettingsPanel; 