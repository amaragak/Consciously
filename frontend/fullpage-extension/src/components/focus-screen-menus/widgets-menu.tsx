import { useState, useEffect } from 'react';
import { useLightDarkMode } from '../../context/light-dark-context';
import NetworkWidget from '../widgets/network-widget';
import WeatherWidget from '../widgets/weather-widget';
import ClipboardWidget from '../widgets/clipboard-widget';
import { Wifi, Sun, ClipboardList } from 'lucide-react';

interface WidgetsMenuProps {
  isOpen: boolean
  onClose: () => void
  setPanelTitle: (title: string) => void
}

export default function WidgetGridPanel({ isOpen, onClose, setPanelTitle }: WidgetsMenuProps) {
  const [activeFloatingWidget, setActiveFloatingWidget] = useState<string | null>(null);
  const [showWeatherPopup, setShowWeatherPopup] = useState(false);
  const [showClipboardPopup, setShowClipboardPopup] = useState(false);
  const { subCardColor, textColor } = useLightDarkMode();
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null);
  const [expandedWidget, setExpandedWidget] = useState<string | null>(null);

  // Update panel title when expandedWidget changes
  useEffect(() => {
    if (setPanelTitle) {
      setPanelTitle(expandedWidget ? expandedWidget.charAt(0).toUpperCase() + expandedWidget.slice(1) : 'Widgets');
    }
  }, [expandedWidget, setPanelTitle]);

  if (!isOpen) return null;

  const toggleFloatingWidget = (widgetKey: string) => {
    setActiveFloatingWidget(activeFloatingWidget === widgetKey ? null : widgetKey);
  };

  const toggleWeatherPopup = () => {
    setShowWeatherPopup(!showWeatherPopup);
  };

  const toggleClipboardPopup = () => {
    setShowClipboardPopup(!showClipboardPopup);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      {!expandedWidget ? (
        <div className="grid grid-cols-3 gap-4 justify-items-center">
          <button onClick={() => setExpandedWidget('network')} className="rounded-2xl bg-gray-800 hover:bg-gray-700 text-white py-5 px-2 flex flex-col items-center shadow-sm transition-all w-24">
            <Wifi className="w-7 h-7 mb-2" />
            <span className="font-semibold text-base">Network</span>
          </button>
          <button onClick={() => setExpandedWidget('weather')} className="rounded-2xl bg-gray-800 hover:bg-gray-700 text-white py-5 px-2 flex flex-col items-center shadow-sm transition-all w-24">
            <Sun className="w-7 h-7 mb-2" />
            <span className="font-semibold text-base">Weather</span>
          </button>
          <button onClick={() => setExpandedWidget('clipboard')} className="rounded-2xl bg-gray-800 hover:bg-gray-700 text-white py-5 px-2 flex flex-col items-center shadow-sm transition-all w-24">
            <ClipboardList className="w-7 h-7 mb-2" />
            <span className="font-semibold text-base">Clipboard</span>
          </button>
        </div>
      ) : (
        <div className="w-full relative" style={{ minHeight: 48 }}>
          {expandedWidget === 'network' && <NetworkWidget expanded={true} />}
          {expandedWidget === 'weather' && <WeatherWidget expanded={true} />}
          {expandedWidget === 'clipboard' && <ClipboardWidget expanded={true} />}
        </div>
      )}
    </div>
  );
}
