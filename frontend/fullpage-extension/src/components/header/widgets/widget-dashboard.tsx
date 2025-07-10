import React, { useState } from 'react';
import { useLightDarkMode } from '../../../context/light-dark-context';
import { useAppDispatch } from '../../../store/hooks';
import { setActiveMenu } from '../../../store/slices/pageSlice';
import NetworkWidget from './network-widget';
import WeatherWidget from './weather-widget';
import ClipboardWidget from './clipboard-widget';
import { Wifi, Cloud, ClipboardList, ArrowLeft } from 'lucide-react';

const widgetList = [
  { key: 'Network', label: 'Network', icon: <Wifi className="w-8 h-8" /> },
  { key: 'Weather', label: 'Weather', icon: <Cloud className="w-8 h-8" /> },
  { key: 'Clipboard', label: 'Clipboard', icon: <ClipboardList className="w-8 h-8" /> },
];

export default function WidgetDashboard() {
  const [activeWidget, setActiveWidget] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const { textColor, menuButtonColor, menuButtonHoverColor, menuButtonBorder } = useLightDarkMode();

  const handleClose = () => {
    dispatch(setActiveMenu(null));
  };

  return (
    <div>
      {/* Icon grid - show only when no widget is active */}
      {!activeWidget && (
        <div className="flex justify-center mb-6">
          <div className="grid grid-cols-3 gap-4">
            {widgetList.map(widget => (
              <button
                key={widget.key}
                onClick={() => setActiveWidget(widget.key)}
                className={`rounded-2xl flex flex-col items-center justify-center p-4 shadow-sm transition-all w-28 h-28 ${activeWidget === widget.key ? 'ring-2 ring-blue-400' : ''}`}
                style={{ background: menuButtonColor, border: `1px solid ${menuButtonBorder}` }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = menuButtonHoverColor)}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = menuButtonColor)}
              >
                {widget.icon}
                <span className="font-semibold text-sm mt-2" style={{ color: textColor }}>{widget.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Expanded widget */}
      {activeWidget && (
        <div className="flex flex-col items-center">
          <button
            onClick={() => setActiveWidget(null)}
            className="self-start mb-2 flex items-center gap-1 text-sm hover:underline"
            style={{ color: textColor }}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="w-full max-w-lg min-w-[340px]">
            {activeWidget === 'Network' && <NetworkWidget onClose={() => setActiveWidget(null)} />}
            {activeWidget === 'Weather' && <WeatherWidget onClose={() => setActiveWidget(null)} />}
            {activeWidget === 'Clipboard' && <ClipboardWidget onClose={() => setActiveWidget(null)} />}
          </div>
        </div>
      )}
    </div>
  );
} 