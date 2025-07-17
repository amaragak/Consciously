import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Palette, Settings, Target, Clock, Shield, Play, Timer, Type, Zap, Eye, EyeOff, Sun, Moon } from 'lucide-react';

const MRSettingsUI = () => {
  const [activeMenu, setActiveMenu] = useState('customization');
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    fonts: false,
    animations: false,
    colors: false,
    videoPlayer: false,
    timer: false,
    blocker: false,
    widgets: false,
    components: false,
    region: false,
    clock: false,
    focus: false,
    break: false
  });

  const [settings, setSettings] = useState({
    // Customization
    fontSize: 'medium',
    fontFamily: 'inter',
    animationStyle: 'fade',
    lightModeColor: '#2563eb',
    darkModeColor: '#60a5fa',
    videoPlayerStyle: 'minimal',
    timerStyle: 'circular',
    // Site Blocker Overlay
    blockerOverlay: 'default',
    
    // Controls
    widgets: {
      weather: true,
      network: true,
      clipboard: false
    },
    
    // Components
    showComponents: true,
    
    // Time
    regionSearch: '',
    selectedRegion: 'UTC+05:30 - Mumbai, Kolkata, Chennai, New Delhi',
    clockFormat: '12h',
    
    // Goals
    focusGoal: 25,
    breakGoal: 5,
    preferredBreakType: 'mindfulness',
    
    // Custom backgrounds
    customPlayerBackground: null,
    videoPlayerImages: {}
  });

  const TimerPreview = ({ type }) => {
    const getTimerStyle = () => {
      switch (type) {
        case 'circular':
          return (
            <div className="relative w-16 h-16">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-slate-300 dark:text-slate-600"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeDasharray="175.9"
                  strokeDashoffset="44"
                  className="text-teal-500"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">25:00</span>
              </div>
            </div>
          );
        case 'linear':
          return (
            <div className="w-full space-y-3">
              <div className="text-center">
                <div className="text-lg font-bold text-slate-700 dark:text-slate-300">25:00</div>
                <div className="text-xs text-slate-500">Focus Time</div>
              </div>
              <div className="w-full bg-slate-300 dark:bg-slate-600 rounded-full h-2">
                <div className="bg-teal-500 h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </div>
          );
        case 'digital':
          return (
            <div className="text-center space-y-2">
              <div className="bg-black rounded-lg px-3 py-2 inline-block">
                <span className="text-green-400 font-mono text-lg font-bold">25:00</span>
              </div>
              <div className="flex justify-center gap-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              </div>
            </div>
          );
        case 'minimal':
          return (
            <div className="text-center space-y-3">
              <div className="text-2xl font-light text-slate-700 dark:text-slate-300">25:00</div>
              <div className="w-12 h-0.5 bg-teal-500 mx-auto"></div>
              <div className="text-xs text-slate-500">focus</div>
            </div>
          );
        default:
          return <div className="w-full h-full bg-gray-300 rounded"></div>;
      }
    };

    return getTimerStyle();
  };

  const VideoPlayerPreview = ({ type }) => {
    const getPlayerStyle = () => {
      switch (type) {
        case 'minimal':
          return (
            <div className="w-full h-full bg-black rounded-sm relative">
              <div className="absolute bottom-1 left-1 right-1 bg-white/20 rounded-sm p-1">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <div className="flex-1 bg-white/40 h-0.5 rounded"></div>
                  <div className="text-xs text-white">0:30</div>
                </div>
              </div>
            </div>
          );
        case 'modern':
          return (
            <div className="w-full h-full bg-gradient-to-br from-blue-900 to-purple-900 rounded-md relative">
              <div className="absolute inset-2 border border-white/30 rounded"></div>
              <div className="absolute bottom-2 left-2 right-2">
                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-1">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <div className="flex-1 bg-white/60 h-1 rounded-full"></div>
                    <div className="text-xs text-white font-medium">0:30</div>
                  </div>
                </div>
              </div>
            </div>
          );
        case 'classic':
          return (
            <div className="w-full h-full bg-gray-800 rounded relative">
              <div className="absolute top-1 left-1 right-1 bg-gray-700 h-3 rounded-sm"></div>
              <div className="absolute bottom-1 left-1 right-1 bg-gray-600 rounded-sm p-1">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-gray-300 rounded"></div>
                  <div className="flex-1 bg-gray-400 h-1 rounded"></div>
                  <div className="w-2 h-2 bg-gray-300 rounded"></div>
                  <div className="text-xs text-gray-200">30s</div>
                </div>
              </div>
            </div>
          );
        case 'floating':
          return (
            <div className="w-full h-full bg-slate-200 dark:bg-slate-600 rounded-lg relative overflow-hidden">
              <div className="absolute top-2 right-2 w-16 h-12 bg-black rounded-lg shadow-lg border-2 border-white">
                <div className="absolute bottom-0 left-0 right-0 bg-white/90 p-0.5">
                  <div className="flex items-center gap-0.5">
                    <div className="w-1 h-1 bg-black rounded-full"></div>
                    <div className="flex-1 bg-gray-400 h-0.5 rounded"></div>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-1 right-1 text-xs text-slate-500 dark:text-slate-400">
                Floating
              </div>
            </div>
          );
        default:
          return <div className="w-full h-full bg-gray-300 rounded"></div>;
      }
    };

    return getPlayerStyle();
  };

  const AnimationPreview = ({ type }) => {
    const [isAnimating, setIsAnimating] = useState(false);

    React.useEffect(() => {
      const interval = setInterval(() => {
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 1000);
      }, 2000);

      return () => clearInterval(interval);
    }, []);

    const baseClasses = "text-2xl font-bold text-slate-700 dark:text-slate-300 transition-all duration-500";
    
    const getAnimationClasses = () => {
      if (!isAnimating) return baseClasses;
      
      switch (type) {
        case 'fade':
          return `${baseClasses} opacity-0`;
        case 'slide':
          return `${baseClasses} transform translate-y-4 opacity-0`;
        case 'bounce':
          return `${baseClasses} animate-bounce`;
        case 'typewriter':
          return `${baseClasses} overflow-hidden whitespace-nowrap border-r-2 border-slate-400`;
        default:
          return baseClasses;
      }
    };

    const getText = () => {
      switch (type) {
        case 'typewriter':
          return isAnimating ? 'Hello!' : 'Hello!';
        default:
          return 'Hello!';
      }
    };

    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className={getAnimationClasses()}>
          {getText()}
        </div>
        {type === 'typewriter' && isAnimating && (
          <style jsx>{`
            .typewriter {
              width: 0;
              animation: typing 1s steps(6) forwards;
            }
            @keyframes typing {
              from { width: 0 }
              to { width: 100% }
            }
          `}</style>
        )}
      </div>
    );
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => {
      // Close all sections first
      const allClosed = Object.keys(prev).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {});
      
      // Then open only the clicked section if it was previously closed
      return {
        ...allClosed,
        [section]: !prev[section]
      };
    });
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const updateWidgetSetting = (widget, value) => {
    setSettings(prev => ({
      ...prev,
      widgets: {
        ...prev.widgets,
        [widget]: value
      }
    }));
  };

  const MenuButton = ({ id, icon: Icon, label, isActive, onClick }) => (
    <div className="relative group">
      <button
        onClick={() => onClick(id)}
        className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
          isActive 
            ? 'bg-teal-500 text-white' 
            : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
        }`}
      >
        <Icon size={14} />
      </button>
      
      {/* Tooltip */}
      <div className="absolute left-10 top-1/2 -translate-y-1/2 bg-slate-800 dark:bg-slate-700 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
        {label}
        <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 bg-slate-800 dark:bg-slate-700 rotate-45"></div>
      </div>
    </div>
  );

  const SectionHeader = ({ section, icon: Icon, title, isExpanded, onToggle }) => (
    <button
      onClick={() => onToggle(section)}
      className="w-full flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
    >
      <div className="flex items-center gap-2">
        <Icon size={14} className="text-slate-600 dark:text-slate-400" />
        <span className="font-medium text-sm text-slate-800 dark:text-slate-200">{title}</span>
      </div>
      {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
    </button>
  );

  const SelectOption = ({ label, value, options, onChange }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-slate-600 dark:text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs"
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );

  const ColorPicker = ({ label, value, onChange }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-slate-600 dark:text-slate-400">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
        />
        <span className="text-xs text-slate-500 font-mono">{value}</span>
      </div>
    </div>
  );

  const ToggleSwitch = ({ label, checked, onChange }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm font-bold text-slate-600 dark:text-slate-400">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-8 h-4 rounded-full transition-colors ${
          checked ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <div
          className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );

  const NumberInput = ({ label, value, onChange, min, max, suffix }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-slate-600 dark:text-slate-400">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          min={min}
          max={max}
          className="w-12 px-1 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-center"
        />
        {suffix && <span className="text-xs text-slate-500">{suffix}</span>}
      </div>
    </div>
  );

  const renderCustomizationMenu = () => (
    <div className="space-y-2">
      <SectionHeader
        section="fonts"
        icon={Type}
        title="Fonts"
        isExpanded={expandedSections.fonts}
        onToggle={toggleSection}
      />
      {expandedSections.fonts && (
        <div className="ml-6 space-y-4 pb-4">
          <SelectOption
            label="Font Size"
            value={settings.fontSize}
            options={[
              { value: 'small', label: 'Small' },
              { value: 'medium', label: 'Medium' },
              { value: 'large', label: 'Large' }
            ]}
            onChange={(value) => updateSetting('fontSize', value)}
          />
          
          <div className="space-y-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Font Family</span>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'inter', label: 'Inter', fontClass: 'font-sans' },
                { value: 'roboto', label: 'Roboto', fontClass: 'font-sans' },
                { value: 'poppins', label: 'Poppins', fontClass: 'font-sans' },
                { value: 'system', label: 'System', fontClass: 'font-mono' }
              ].map((font) => (
                <div
                  key={font.value}
                  onClick={() => updateSetting('fontFamily', font.value)}
                  className={`cursor-pointer rounded-lg border-2 transition-all p-3 ${
                    settings.fontFamily === font.value
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                      : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <div className="text-center space-y-2">
                    <div className={`text-lg font-medium ${font.fontClass} text-slate-800 dark:text-slate-200`}
                         style={{ 
                           fontFamily: font.value === 'inter' ? 'Inter, sans-serif' :
                                      font.value === 'roboto' ? 'Roboto, sans-serif' :
                                      font.value === 'poppins' ? 'Poppins, sans-serif' :
                                      'system-ui, monospace'
                         }}>
                      Aa
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {font.label}
                    </div>
                    {settings.fontFamily === font.value && (
                      <div className="text-xs text-teal-600 dark:text-teal-400">
                        ✓ Selected
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <SectionHeader
        section="animations"
        icon={Zap}
        title="Animation Style"
        isExpanded={expandedSections.animations}
        onToggle={toggleSection}
      />
      {expandedSections.animations && (
        <div className="ml-6 space-y-4 pb-4">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">
            Choose your greeting animation style:
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: 'fade', label: 'Fade In' },
              { value: 'slide', label: 'Slide Up' },
              { value: 'bounce', label: 'Bounce' },
              { value: 'typewriter', label: 'Typewriter' }
            ].map((animation) => (
              <div
                key={animation.value}
                onClick={() => updateSetting('animationStyle', animation.value)}
                className={`relative cursor-pointer rounded-lg border-2 transition-all p-3 ${
                  settings.animationStyle === animation.value
                    ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                <div className="h-20 bg-slate-100 dark:bg-slate-700 rounded-md mb-2 flex items-center justify-center overflow-hidden">
                  <AnimationPreview type={animation.value} />
                </div>
                <div className="text-center">
                  <div className="font-medium text-sm text-slate-800 dark:text-slate-200">
                    {animation.label}
                  </div>
                  {settings.animationStyle === animation.value && (
                    <div className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                      ✓ Selected
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <SectionHeader
        section="colors"
        icon={Palette}
        title="Font Colors"
        isExpanded={expandedSections.colors}
        onToggle={toggleSection}
      />
      {expandedSections.colors && (
        <div className="ml-6 space-y-4 pb-4">
          <div className="space-y-3">
            <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">
              Light Mode Colors
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[
                { name: 'Ocean Blue', value: '#2563eb' },
                { name: 'Forest Green', value: '#16a34a' },
                { name: 'Sunset Orange', value: '#ea580c' },
                { name: 'Royal Purple', value: '#7c3aed' },
                { name: 'Cherry Red', value: '#dc2626' }
              ].map((color) => (
                <div
                  key={color.value}
                  onClick={() => updateSetting('lightModeColor', color.value)}
                  className={`cursor-pointer rounded-lg border-2 transition-all overflow-hidden ${
                    settings.lightModeColor === color.value
                      ? 'border-teal-500 ring-2 ring-teal-500'
                      : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <div 
                    className="w-full h-10 flex items-center justify-center"
                    style={{ backgroundColor: color.value }}
                  >
                    {settings.lightModeColor === color.value && (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">
              Dark Mode Colors
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[
                { name: 'Cyber Blue', value: '#60a5fa' },
                { name: 'Mint Green', value: '#34d399' },
                { name: 'Coral Pink', value: '#fb7185' },
                { name: 'Lavender', value: '#a78bfa' },
                { name: 'Golden Yellow', value: '#fbbf24' }
              ].map((color) => (
                <div
                  key={color.value}
                  onClick={() => updateSetting('darkModeColor', color.value)}
                  className={`cursor-pointer rounded-lg border-2 transition-all overflow-hidden ${
                    settings.darkModeColor === color.value
                      ? 'border-teal-500 ring-2 ring-teal-500'
                      : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <div 
                    className="w-full h-10 flex items-center justify-center"
                    style={{ backgroundColor: color.value }}
                  >
                    {settings.darkModeColor === color.value && (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <SectionHeader
        section="videoPlayer"
        icon={Play}
        title="Video Player Style"
        isExpanded={expandedSections.videoPlayer}
        onToggle={toggleSection}
      />
      {expandedSections.videoPlayer && (
        <div className="ml-6 space-y-4 pb-4">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">
            Choose your video player style:
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: 'minimal', label: 'Minimal' },
              { value: 'modern', label: 'Modern' },
              { value: 'classic', label: 'Classic' },
              { value: 'floating', label: 'Floating' }
            ].map((style) => (
              <div
                key={style.value}
                onClick={() => updateSetting('videoPlayerStyle', style.value)}
                className={`relative cursor-pointer rounded-lg border-2 transition-all p-3 ${
                  settings.videoPlayerStyle === style.value
                    ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                <div className="h-24 bg-slate-100 dark:bg-slate-700 rounded-md mb-2 overflow-hidden">
                  <VideoPlayerPreview type={style.value} />
                </div>
                <div className="text-center">
                  <div className="font-medium text-sm text-slate-800 dark:text-slate-200">
                    {style.label}
                  </div>
                  {settings.videoPlayerStyle === style.value && (
                    <div className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                      ✓ Selected
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <SectionHeader
        section="timer"
        icon={Timer}
        title="Timer Style"
        isExpanded={expandedSections.timer}
        onToggle={toggleSection}
      />
      {expandedSections.timer && (
        <div className="ml-6 space-y-4 pb-4">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">
            Choose your timer style:
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: 'circular', label: 'Circular' },
              { value: 'minimal', label: 'Minimal' }
            ].map((style) => (
              <div
                key={style.value}
                onClick={() => updateSetting('timerStyle', style.value)}
                className={`relative cursor-pointer rounded-lg overflow-hidden transition-all ${
                  settings.timerStyle === style.value
                    ? 'ring-2 ring-teal-500'
                    : 'hover:ring-2 hover:ring-slate-300 dark:hover:ring-slate-600'
                }`}
              >
                <div className="relative h-24 bg-slate-100 dark:bg-slate-700">
                  {/* Placeholder for developer to add images */}
                  <div className="w-full h-full bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="text-xs font-medium">{style.label}</div>
                      <div className="text-xs opacity-80">Timer Style</div>
                    </div>
                  </div>
                  
                  {/* Selection indicator */}
                  {settings.timerStyle === style.value && (
                    <div className="absolute top-2 right-2 w-4 h-4 bg-teal-500 rounded-full flex items-center justify-center">
                      <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <SectionHeader
        section="blocker"
        icon={Shield}
        title="Site Blocker Overlay"
        isExpanded={expandedSections.blocker}
        onToggle={toggleSection}
      />
      {expandedSections.blocker && (
        <div className="ml-6 space-y-4 pb-4">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">
            Choose your site blocker style:
          </div>
          <div className="grid grid-cols-2 gap-4">
            {/* Current Background Card */}
            <div
              onClick={() => updateSetting('blockerOverlay', 'default')}
              className={`relative cursor-pointer rounded-lg border-2 transition-all p-3 ${
                settings.blockerOverlay === 'default'
                  ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
              }`}
            >
              <div className="h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-md mb-2 flex items-center justify-center overflow-hidden">
                <div className="text-center text-white">
                  <div className="text-lg mb-1">🚫</div>
                  <div className="text-xs font-medium">Site Blocked</div>
                </div>
              </div>
              <div className="text-center">
                <div className="font-medium text-sm text-slate-800 dark:text-slate-200">
                  Current Background
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Default</div>
                {settings.blockerOverlay === 'default' && (
                  <div className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                    ✓ Selected
                  </div>
                )}
              </div>
            </div>

            {/* Add Custom Overlay Card */}
            <div
              onClick={() => {/* Handle custom overlay upload */}}
              className="relative cursor-pointer rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-teal-400 dark:hover:border-teal-500 transition-all p-3 bg-slate-50 dark:bg-slate-800/50"
            >
              <div className="h-24 rounded-md mb-2 flex items-center justify-center">
                <div className="text-center text-slate-500 dark:text-slate-400">
                  <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <div className="text-xs font-medium">Upload Image</div>
                </div>
              </div>
              <div className="text-center">
                <div className="font-medium text-sm text-slate-800 dark:text-slate-200">
                  Add Custom Overlay
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Upload your own</div>
              </div>
            </div>

            {/* Additional overlay options if needed */}
            <div
              onClick={() => updateSetting('blockerOverlay', 'blur')}
              className={`relative cursor-pointer rounded-lg border-2 transition-all p-3 ${
                settings.blockerOverlay === 'blur'
                  ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
              }`}
            >
              <div className="h-24 bg-slate-400 dark:bg-slate-600 rounded-md mb-2 flex items-center justify-center overflow-hidden relative">
                <div className="absolute inset-0 bg-slate-300 dark:bg-slate-500 backdrop-blur-sm"></div>
                <div className="text-center text-white relative z-10">
                  <div className="text-lg mb-1">🌫️</div>
                  <div className="text-xs font-medium">Blurred</div>
                </div>
              </div>
              <div className="text-center">
                <div className="font-medium text-sm text-slate-800 dark:text-slate-200">
                  Blur Effect
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Subtle blur</div>
                {settings.blockerOverlay === 'blur' && (
                  <div className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                    ✓ Selected
                  </div>
                )}
              </div>
            </div>

            <div
              onClick={() => updateSetting('blockerOverlay', 'motivational')}
              className={`relative cursor-pointer rounded-lg border-2 transition-all p-3 ${
                settings.blockerOverlay === 'motivational'
                  ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
              }`}
            >
              <div className="h-24 bg-gradient-to-r from-green-400 to-blue-500 rounded-md mb-2 flex items-center justify-center overflow-hidden">
                <div className="text-center text-white px-2">
                  <div className="text-xs font-medium leading-tight">"Stay Focused"</div>
                  <div className="text-xs opacity-80 mt-1">💪 You got this!</div>
                </div>
              </div>
              <div className="text-center">
                <div className="font-medium text-sm text-slate-800 dark:text-slate-200">
                  Motivational
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Inspiring quotes</div>
                {settings.blockerOverlay === 'motivational' && (
                  <div className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                    ✓ Selected
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // const renderControlsMenu = () => (
  //   <div className="space-y-2">
  //     <SectionHeader
  //       section="widgets"
  //       icon={Settings}
  //       title="Enable/Disable Widgets"
  //       isExpanded={expandedSections.widgets}
  //       onToggle={toggleSection}
  //     />
  //     {expandedSections.widgets && (
  //       <div className="ml-6 space-y-2 pb-4">
  //         <ToggleSwitch
  //           label="Weather Widget"
  //           checked={settings.widgets.weather}
  //           onChange={(value) => updateWidgetSetting('weather', value)}
  //         />
  //         <ToggleSwitch
  //           label="Network Status"
  //           checked={settings.widgets.network}
  //           onChange={(value) => updateWidgetSetting('network', value)}
  //         />
  //         <ToggleSwitch
  //           label="Clipboard Manager"
  //           checked={settings.widgets.clipboard}
  //           onChange={(value) => updateWidgetSetting('clipboard', value)}
  //         />
  //       </div>
  //     )}
  //   </div>
  // );

  const renderComponentsMenu = () => (
    <div className="space-y-2">
      <div className="ml-6 space-y-2 pb-4">
        <ToggleSwitch
          label="Keep menus open across tabs"
          checked={settings.showComponents}
          onChange={(value) => updateSetting('showComponents', value)}
        />
        <div className="text-xs text-slate-500 dark:text-slate-400 pl-2 leading-relaxed">
          {settings.showComponents 
            ? "✓ Component states will persist across tabs. If a component is open, it will stay open when you switch tabs." 
            : "✗ Component states will reset on each new tab. Components will close when switching tabs."}
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2 mt-2">
          <div className="text-xs text-blue-800 dark:text-blue-200">
            <div className="font-medium mb-1">How this works:</div>
            <div className="space-y-1">
              <div>• <strong>Enabled:</strong> Open components stay open across all tabs</div>
              <div>• <strong>Disabled:</strong> Each new tab starts with all components closed</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTimeMenu = () => (
    <div className="space-y-4">
      <div className="ml-6 space-y-2 pb-4">
        <div className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
          Your Region
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search regions..."
            value={settings.regionSearch || ''}
            onChange={(e) => updateSetting('regionSearch', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
          />
          <svg className="absolute right-2 top-2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <div className="space-y-1">
          <button
            onClick={() => updateSetting('selectedRegion', 'UTC+05:30 - Mumbai, Kolkata, Chennai, New Delhi')}
            className={`w-full text-left px-2 py-1 text-xs rounded transition-colors ${
              settings.selectedRegion === 'UTC+05:30 - Mumbai, Kolkata, Chennai, New Delhi'
                ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            UTC+05:30 - Mumbai, Kolkata, Chennai, New Delhi
          </button>
        </div>
      </div>

      <div className="ml-6 space-y-2 pb-4">
        <div className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
          Clock Format
        </div>
        <SelectOption
          label="Clock Display"
          value={settings.clockFormat}
          options={[
            { value: '12h', label: '12 Hour' },
            { value: '24h', label: '24 Hour' }
          ]}
          onChange={(value) => updateSetting('clockFormat', value)}
        />
      </div>
    </div>
  );

  const renderGoalsMenu = () => (
    <div className="space-y-4">
      <div className="ml-6 space-y-2 pb-4">
        <div className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
          Focus Goals
        </div>
        <NumberInput
          label="Focus Goal"
          value={settings.focusGoal}
          onChange={(value) => updateSetting('focusGoal', value)}
          min={1}
          max={120}
          suffix="min"
        />
      </div>

      <div className="ml-6 space-y-2 pb-4">
        <div className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
          Break Goals
        </div>
        <NumberInput
          label="Break Goal"
          value={settings.breakGoal}
          onChange={(value) => updateSetting('breakGoal', value)}
          min={1}
          max={30}
          suffix="min"
        />
        <SelectOption
          label="Preferred Break Type"
          value={settings.preferredBreakType}
          options={[
            { value: 'mindfulness', label: 'Mindfulness' },
            { value: 'creative', label: 'Creative' },
            { value: 'reset', label: 'Reset' },
            { value: 'physical', label: 'Physical' }
          ]}
          onChange={(value) => updateSetting('preferredBreakType', value)}
        />
      </div>
    </div>
  );

  const menuItems = [
    { id: 'customization', icon: Palette, label: 'Customization' },
    // { id: 'controls', icon: Settings, label: 'Controls' },
    { id: 'components', icon: Eye, label: 'Components' },
    { id: 'time', icon: Clock, label: 'Time' },
    { id: 'goals', icon: Target, label: 'Goals' }
  ];

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className={`bg-white dark:bg-slate-900 rounded-xl shadow-lg overflow-hidden transition-all duration-300 ${
        isExpanded ? 'w-96 h-96' : 'w-12 h-12'
      }`}>
        {!isExpanded ? (
          <button
            onClick={() => setIsExpanded(true)}
            className="w-full h-full flex items-center justify-center bg-teal-500 hover:bg-teal-600 rounded-xl transition-colors"
          >
            <Settings size={20} className="text-white" />
          </button>
        ) : (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-teal-500 rounded-md flex items-center justify-center">
                  <Settings size={14} className="text-white" />
                </div>
                <h1 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                  Settings
                </h1>
              </div>
              <button
                onClick={() => setIsExpanded(false)}
                className="w-6 h-6 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex flex-1 min-h-0">
              {/* Sidebar */}
              <div className="w-12 bg-slate-50 dark:bg-slate-800 p-2 border-r border-slate-200 dark:border-slate-700">
                <nav className="space-y-1">
                  {menuItems.map(item => (
                    <MenuButton
                      key={item.id}
                      id={item.id}
                      icon={item.icon}
                      label={item.label}
                      isActive={activeMenu === item.id}
                      onClick={setActiveMenu}
                    />
                  ))}
                </nav>
              </div>

              {/* Main Content */}
              <div className="flex-1 p-3 overflow-y-auto">
                <div className="mb-3">
                  <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 capitalize">
                    {activeMenu}
                  </h2>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2">
                  {activeMenu === 'customization' && renderCustomizationMenu()}
                  {/* {activeMenu === 'controls' && renderControlsMenu()} */}
                  {activeMenu === 'components' && renderComponentsMenu()}
                  {activeMenu === 'time' && renderTimeMenu()}
                  {activeMenu === 'goals' && renderGoalsMenu()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MRSettingsUI;