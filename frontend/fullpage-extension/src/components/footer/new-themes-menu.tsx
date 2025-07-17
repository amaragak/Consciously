import React, { useState } from 'react';
import { 
  Rocket, 
  Leaf, 
  Palette, 
  Sparkles,
  Settings,
  Sun,
  Moon,
  ChevronLeft,
  CloudRain,
  Trees,
  Wind,
  Zap
} from 'lucide-react';

const ThemesInterface = () => {
  const [activeCategory, setActiveCategory] = useState('Space');
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [isDark, setIsDark] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const categories = [
    { name: 'Space', icon: Rocket },
    { name: 'Nature', icon: Leaf },
    { name: 'Illustrations', icon: Palette },
    { name: 'Spiritual', icon: Sparkles },
    { name: 'Custom', icon: Settings }
  ];

  const themes = {
    Space: [
      { name: 'Earth', color: 'from-blue-400 to-blue-600', icon: Rocket },
      { name: 'Nebula', color: 'from-purple-400 to-pink-600', icon: Sparkles },
      { name: 'Milky Way', color: 'from-indigo-400 to-purple-600', icon: Rocket },
      { name: 'Moon', color: 'from-gray-400 to-gray-600', icon: Moon }
    ],
    Nature: [
      { name: 'Forest', color: 'from-green-400 to-green-600', icon: Trees },
      { name: 'Ocean', color: 'from-blue-400 to-cyan-600', icon: Wind },
      { name: 'Mountain', color: 'from-gray-400 to-slate-600', icon: Wind },
      { name: 'Desert', color: 'from-yellow-400 to-orange-600', icon: Wind }
    ],
    Illustrations: [
      { name: 'Abstract', color: 'from-pink-400 to-purple-600', icon: Palette },
      { name: 'Geometric', color: 'from-cyan-400 to-blue-600', icon: Palette },
      { name: 'Minimalist', color: 'from-gray-400 to-gray-600', icon: Palette },
      { name: 'Colorful', color: 'from-pink-400 to-yellow-400', icon: Palette }
    ],
    Spiritual: [
      { name: 'Meditation', color: 'from-purple-400 to-indigo-600', icon: Sparkles },
      { name: 'Zen', color: 'from-slate-400 to-gray-600', icon: Sparkles },
      { name: 'Aurora', color: 'from-green-400 to-blue-600', icon: Sparkles },
      { name: 'Mystic', color: 'from-purple-500 to-pink-600', icon: Sparkles }
    ],
    Custom: [
      { name: 'Custom 1', color: 'from-gray-400 to-gray-600', icon: Settings },
      { name: 'Custom 2', color: 'from-blue-400 to-purple-600', icon: Settings },
      { name: 'Custom 3', color: 'from-green-400 to-cyan-600', icon: Settings },
      { name: 'Custom 4', color: 'from-pink-400 to-red-600', icon: Settings }
    ]
  };

  const currentThemes = themes[activeCategory] || themes.Space;

  const handleThemeSelect = (themeName) => {
    setSelectedTheme(selectedTheme === themeName ? null : themeName);
  };

  const toggleDarkMode = () => {
    setIsDark(!isDark);
  };

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const themeClasses = isDark 
    ? 'bg-slate-800 text-white' 
    : 'bg-white text-gray-900';
  
  const sidebarClasses = isDark 
    ? 'bg-slate-900' 
    : 'bg-gray-100';

  // Collapsed state - show only icon
  if (isCollapsed) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className={`w-21 h-21 rounded-3xl flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 ${sidebarClasses}`}>
          <button
            onClick={toggleCollapse}
            className={`w-15 h-15 rounded-xl flex items-center justify-center transition-all duration-200 ${
              isDark ? 'text-gray-400 hover:text-white hover:bg-slate-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            <Palette size={30} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className={`w-[480px] h-[450px] rounded-3xl overflow-hidden font-sans transition-all duration-300 ${themeClasses} shadow-2xl`}>
        {/* Header */}
        <div className={`p-4 border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Palette size={20} className="text-blue-400" />
              <h1 className="text-lg font-semibold">Themes</h1>
            </div>
            <div className="flex items-center space-x-3">
              {/* Light/Dark Mode Toggle */}
              <div className={`relative w-10 h-5 rounded-full transition-all duration-300 ${
                isDark ? 'bg-slate-600' : 'bg-gray-300'
              }`}>
                <button
                  onClick={toggleDarkMode}
                  className={`absolute w-4 h-4 rounded-full bg-white shadow-md transition-all duration-300 flex items-center justify-center top-0.5 ${
                    isDark ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                >
                  {isDark ? (
                    <Moon size={8} className="text-slate-600" />
                  ) : (
                    <Sun size={8} className="text-yellow-500" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex h-full">
          {/* Left Sidebar with Icons */}
          <div className={`w-16 p-3 flex flex-col space-y-2 ${sidebarClasses}`}>
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.name}
                  onClick={() => setActiveCategory(category.name)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${
                    activeCategory === category.name
                      ? 'bg-blue-500 text-white shadow-lg'
                      : `${isDark ? 'text-gray-400 hover:text-white hover:bg-slate-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'}`
                  }`}
                  title={category.name}
                >
                  <IconComponent size={16} />
                </button>
              );
            })}
          </div>

          {/* Content Area */}
          <div className="flex-1 p-4 pt-2">
            {/* Category Header */}
            <div className="mb-2">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-base font-medium">{activeCategory}</span>
              </div>
            </div>

            {/* Themes Grid - 2x2 */}
            <div className="grid grid-cols-2 gap-4">
              {currentThemes.map((theme, index) => {
                const isSelected = selectedTheme === theme.name;
                
                return (
                  <div
                    key={`${theme.name}-${index}`}
                    className={`relative group cursor-pointer rounded-xl overflow-hidden transition-all duration-200 hover:scale-105 ${
                      isSelected ? 'ring-2 ring-blue-400 shadow-xl' : 'shadow-md'
                    }`}
                    style={{ aspectRatio: '1.2/1', minHeight: '80px' }}
                    onClick={() => handleThemeSelect(theme.name)}
                  >
                    {/* Image placeholder - will be replaced with actual images */}
                    <img 
                      src={`${theme.name.replace(/\s+/g, '_')}.png`}
                      alt={theme.name}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback to gradient if image doesn't exist
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                    
                    {/* Fallback gradient background */}
                    <div 
                      className={`absolute inset-0 bg-gradient-to-br ${theme.color}`}
                      style={{ display: 'none' }}
                    ></div>
                    
                    {/* Theme name overlay */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 p-2">
                      <span className="text-white font-medium text-sm text-center block">
                        {theme.name}
                      </span>
                    </div>
                    
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-200"></div>
                    
                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-lg">
                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
                      </div>
                    )}
                    
                    {/* Active state glow */}
                    {isSelected && (
                      <div className="absolute inset-0 bg-white opacity-15 animate-pulse"></div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected theme indicator */}
            {selectedTheme && (
              <div className="mt-6 p-4 rounded-xl bg-blue-500 bg-opacity-10 border border-blue-300">
                <p className={`text-base font-medium ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                  Selected: {selectedTheme}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemesInterface;