import React from 'react';

interface CoFocusModeProps {
  isEnabled?: boolean
  onToggleEnabled?: () => void
}

export default function CoFocusMode({ isEnabled = false, onToggleEnabled }: CoFocusModeProps) {
  return (
    <div className="max-w-xs p-4 bg-white rounded-2xl shadow-md">
      <h2 className="text-lg font-bold mb-4 text-gray-900">Co-Focus Mode</h2>
      
      <div className="flex flex-col items-center justify-center h-20">
        <div className="text-4xl mb-2">🚀</div>
        <h3 className="text-base font-semibold text-gray-700 mb-1">Coming Soon</h3>
        <p className="text-xs text-gray-500 text-center">
          Connect and focus with friends in real-time
        </p>
      </div>
    </div>
  );
}
