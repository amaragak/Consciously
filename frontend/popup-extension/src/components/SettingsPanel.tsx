import React from 'react';
import FocusSoundControls from './FocusSoundControls';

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
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-700">Settings</h2>
        <button
          onClick={onBackToTimer}
          className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm rounded-lg transition-colors"
        >
          Back to Timer
        </button>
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