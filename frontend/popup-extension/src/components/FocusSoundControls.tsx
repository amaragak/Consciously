import React from 'react';

interface FocusSoundControlsProps {
  notificationsOn: boolean;
  setNotificationsOn: (value: boolean) => void;
  chimeMuted: boolean;
  setChimeMuted: (value: boolean) => void;
  soundscapeMuted: boolean;
  setSoundscapeMuted: (value: boolean) => void;
}

export default function FocusSoundControls({
  notificationsOn,
  setNotificationsOn,
  chimeMuted,
  setChimeMuted,
  soundscapeMuted,
  setSoundscapeMuted,
}: FocusSoundControlsProps) {
  return (
    <div className="p-4 bg-white bg-opacity-90 backdrop-blur rounded shadow space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">Notifications</span>
        <button onClick={() => setNotificationsOn(!notificationsOn)} className="text-sm border px-2 py-1 rounded ml-auto">
          {notificationsOn ? 'On' : 'Off'}
        </button>
      </div>

      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">Mute Chime</span>
        <button onClick={() => setChimeMuted(!chimeMuted)} className="text-sm border px-2 py-1 rounded ml-auto">
          {chimeMuted ? 'Muted' : 'Unmuted'}
        </button>
      </div>

      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">Mute Soundscape</span>
        <button onClick={() => setSoundscapeMuted(!soundscapeMuted)} className="text-sm border px-2 py-1 rounded ml-auto">
          {soundscapeMuted ? 'Muted' : 'Unmuted'}
        </button>
      </div>
    </div>
  );
} 