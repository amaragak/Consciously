import { useState, useEffect } from 'react';
import { Sun, Volume2, Wifi, ClipboardList, Flag, Clock, ChevronDown } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';

interface WidgetsMenuProps {
  isOpen: boolean
  onClose: () => void
}

export default function WidgetGridPanel({ isOpen, onClose }: WidgetsMenuProps) {
  const [brightness, setBrightness] = useState(50);
  const [volume, setVolume] = useState(70);
  const [stopwatch, setStopwatch] = useState({ minutes: 5, seconds: 0, running: false });
  const [activeWidget, setActiveWidget] = useState<string | null>(null);
  const { subCardColor, textColor } = useLightDarkMode();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (stopwatch.running && (stopwatch.minutes > 0 || stopwatch.seconds > 0)) {
      timer = setInterval(() => {
        setStopwatch((prev) => {
          const totalSeconds = prev.minutes * 60 + prev.seconds - 1;
          return {
            ...prev,
            minutes: Math.floor(totalSeconds / 60),
            seconds: totalSeconds % 60,
            running: totalSeconds > 0
          };
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [stopwatch.running]);

  if (!isOpen) return null;

  const widgets = [
    {
      key: 'brightness',
      icon: <Sun className="w-5 h-5 text-orange-500" />, 
      label: "Screen Brightness",
      content: (
        <input
          type="range"
          min="0"
          max="100"
          value={brightness}
          onChange={(e) => setBrightness(Number(e.target.value))}
          className="w-full mt-2"
        />
      )
    },
    {
      key: 'clipboard',
      icon: <ClipboardList className="w-5 h-5 text-gray-700" />, 
      label: "Clipboard"
    },
    {
      key: 'volume',
      icon: <Volume2 className="w-5 h-5 text-green-500" />, 
      label: "System Volume",
      content: (
        <input
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="w-full mt-2"
        />
      )
    },
    {
      key: 'network',
      icon: <Wifi className="w-5 h-5 text-purple-500" />, 
      label: "Network Status"
    },
    {
      key: 'milestone',
      icon: <Flag className="w-5 h-5 text-black" />, 
      label: "Milestone"
    }
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {widgets.map((widget, i) => (
        <div
          key={i}
          onClick={() => setActiveWidget(widget.key === activeWidget ? null : widget.key)}
          className="rounded-xl transition-all duration-200 flex flex-col items-center justify-center py-3 px-2 shadow-sm border hover:shadow-md cursor-pointer w-full"
          style={{
            backgroundColor: subCardColor,
            borderColor: subCardColor
          }}
        >
          <div className="bg-white p-2 rounded-full shadow-inner">
            {widget.icon}
          </div>
          <span className="text-xs mt-2 text-center px-1 font-medium leading-snug" style={{ color: textColor }}>
            {widget.label}
          </span>
          {activeWidget === widget.key && widget.content && (
            <div className="w-full mt-2 text-center">
              {widget.content}
            </div>
          )}
        </div>
      ))}

      {/* Stopwatch Widget */}
      {activeWidget === 'stopwatch' ? (
        <div 
          className="col-span-3 rounded-xl p-4 shadow-sm border text-center"
          style={{
            backgroundColor: subCardColor,
            borderColor: subCardColor
          }}
        >
          <div className="text-xl font-bold" style={{ color: textColor }}>
            {`${stopwatch.minutes.toString().padStart(2, '0')}:${stopwatch.seconds.toString().padStart(2, '0')}`}
          </div>
          <div className="text-sm mt-2 flex justify-center items-center gap-1" style={{ color: textColor }}>
            Set: {stopwatch.minutes} min
            <ChevronDown className="w-4 h-4 cursor-pointer" onClick={() => setStopwatch({ ...stopwatch, minutes: stopwatch.minutes + 5 })} />
          </div>
          <button
            onClick={() => setStopwatch({ ...stopwatch, running: !stopwatch.running })}
            className="mt-2 px-4 py-1 text-sm rounded-md bg-black text-white hover:bg-gray-800"
          >
            {stopwatch.running ? 'Stop' : 'Start'}
          </button>
        </div>
      ) : (
        <div
          className="rounded-xl transition-all duration-200 flex flex-col items-center justify-center py-3 px-2 shadow-sm border hover:shadow-md cursor-pointer w-full"
          onClick={() => setActiveWidget('stopwatch')}
          style={{
            backgroundColor: subCardColor,
            borderColor: subCardColor
          }}
        >
          <div className="bg-white p-2 rounded-full shadow-inner">
            <Clock className="w-5 h-5 text-black" />
          </div>
          <span className="text-xs mt-2 text-center px-1 font-medium leading-snug" style={{ color: textColor }}>
            Stopwatch
          </span>
        </div>
      )}
    </div>
  );
}
