import React from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';

interface SoundsPanelProps {
  soundEnabled: boolean;
  activeSound: string;
  onToggleSound: (soundName: string) => Promise<void>;
  onToggleSoundEnabled: () => void;
  onClearActiveSound: () => void;
}

const soundButtons = [
  { name: 'Rain', icon: '🌧️' },
  { name: 'Forest', icon: '🌲' },
  { name: 'Ocean', icon: '🌊' },
  { name: 'Campfire', icon: '🔥' }
];

const SoundsPanel: React.FC<SoundsPanelProps> = ({
  soundEnabled,
  activeSound,
  onToggleSound,
  onToggleSoundEnabled,
  onClearActiveSound
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-700">Ambient Sounds</h2>
        <div className="flex items-center space-x-2">
          <button 
            onClick={onToggleSoundEnabled}
            className={`p-2 rounded-xl transition-all duration-200 ${
              soundEnabled 
                ? 'bg-indigo-100 text-indigo-700 shadow-md' 
                : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
            }`}
            aria-label={soundEnabled ? 'Disable sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <span className="text-xs text-slate-600">
            {activeSound ? '1 active' : 'none active'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {soundButtons.map((sound) => {
          const isActive = activeSound === sound.name;
          return (
            <button
              key={sound.name}
              onClick={async () => await onToggleSound(sound.name)}
              className={`p-4 rounded-2xl transition-all duration-200 text-center ${
                isActive
                  ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg scale-105'
                  : 'bg-white border border-slate-200 text-slate-700 hover:shadow-md hover:scale-102'
              }`}
            >
              <div className="text-2xl mb-2">{sound.icon}</div>
              <div className="font-medium text-sm">{sound.name}</div>
            </button>
          );
        })}
      </div>
      
      {activeSound && (
        <div className="bg-indigo-50 rounded-2xl p-3 border border-indigo-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-indigo-800 text-sm">Active Sound</h3>
            <button
              onClick={onClearActiveSound}
              className="text-xs text-red-600 hover:text-red-800 flex items-center space-x-1 p-1 rounded-lg hover:bg-red-50"
            >
              <X size={12} />
              <span>Clear</span>
            </button>
          </div>
          <div className="flex items-center space-x-2 bg-white px-2 py-1 rounded-lg text-xs">
            <span className="text-indigo-700 font-medium">{activeSound}</span>
            <button
              onClick={onClearActiveSound}
              className="text-red-500 hover:text-red-700"
              aria-label={`Remove ${activeSound}`}
            >
              <X size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SoundsPanel; 