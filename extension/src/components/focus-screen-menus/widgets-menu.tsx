import { useState, useEffect } from 'react';
import { Sun, Volume2, Wifi, ClipboardList, Flag, Clock, ChevronDown } from 'lucide-react';

interface WidgetsMenuProps {
  isOpen: boolean
  onClose: () => void
}

export default function WidgetGridPanel({ isOpen, onClose }: WidgetsMenuProps) {
  const [brightness, setBrightness] = useState(50);
  const [volume, setVolume] = useState(70);
  const [stopwatch, setStopwatch] = useState({ minutes: 5, seconds: 0, running: false });
  const [activeWidget, setActiveWidget] = useState<string | null>(null);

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
    <div className="fixed top-20 left-6 z-40">
      <div className="rounded-3xl bg-white p-4 shadow-2xl max-w-md w-full border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Widgets</h2>
        <div className="grid grid-cols-3 gap-3">
          {widgets.map((widget, i) => (
            <div
              key={i}
              onClick={() => setActiveWidget(widget.key === activeWidget ? null : widget.key)}
              className="rounded-xl bg-gray-50 hover:bg-gray-100 transition-all duration-200 flex flex-col items-center justify-center py-3 px-2 shadow-sm border border-gray-100 hover:shadow-md cursor-pointer w-full"
            >
              <div className="bg-white p-2 rounded-full shadow-inner">
                {widget.icon}
              </div>
              <span className="text-xs mt-2 text-center px-1 text-gray-800 font-medium leading-snug">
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
            <div className="col-span-3 rounded-xl bg-gray-50 p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-xl font-bold">
                {`${stopwatch.minutes.toString().padStart(2, '0')}:${stopwatch.seconds.toString().padStart(2, '0')}`}
              </div>
              <div className="text-sm mt-2 flex justify-center items-center gap-1">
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
              className="rounded-xl bg-gray-50 hover:bg-gray-100 transition-all duration-200 flex flex-col items-center justify-center py-3 px-2 shadow-sm border border-gray-100 hover:shadow-md cursor-pointer w-full"
              onClick={() => setActiveWidget('stopwatch')}
            >
              <div className="bg-white p-2 rounded-full shadow-inner">
                <Clock className="w-5 h-5 text-black" />
              </div>
              <span className="text-xs mt-2 text-center px-1 text-gray-800 font-medium leading-snug">
                Stopwatch
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
