import React from 'react';
import { Upload } from 'lucide-react';

interface CompactSettingsMenuProps {
  isOpen: boolean
  onClose: () => void
  isMinimized: boolean
  onToggleMinimize: () => void
  soundscapes: any[]
  selectedSoundscape: string
  onSoundscapeChange: (soundscape: string) => void
  customBackgroundImage: string | null
  onSetCustomBackground: (image: string | null) => void
}

function AppearanceSettingsCard({ onClose }: { onClose: () => void }) {
  return (
    <div className="max-w-xs p-4 bg-white rounded-2xl shadow-2xl border border-gray-200">
      {/* Close button */}
      <div className="flex justify-end mb-3">
        <button
          onClick={onClose}
          className="bg-gray-100 hover:bg-gray-200 rounded-full p-1.5 transition-colors"
        >
          <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <h2 className="text-lg font-bold mb-4 text-gray-900">Appearance Settings</h2>
      
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-900 mb-2">Background Theme</h3>
        
        {/* Preview of the selected background */}
        <div className="w-full h-20 rounded-lg mb-2 overflow-hidden relative">
          <div 
            className="w-full h-full bg-gradient-to-br from-orange-400 via-red-500 to-yellow-600 relative"
            style={{
              backgroundImage: `
                radial-gradient(circle at 20% 80%, rgba(120, 53, 15, 0.8) 0%, transparent 50%),
                radial-gradient(circle at 80% 20%, rgba(251, 191, 36, 0.6) 0%, transparent 50%),
                radial-gradient(circle at 40% 40%, rgba(217, 119, 6, 0.7) 0%, transparent 50%)
              `
            }}
          >
            {/* Tree silhouettes */}
            <div className="absolute bottom-0 left-0 w-full h-full">
              <div className="absolute bottom-0 left-3 w-1.5 h-10 bg-amber-900 rounded-t-full opacity-80"></div>
              <div className="absolute bottom-0 left-8 w-2 h-12 bg-amber-800 rounded-t-full opacity-70"></div>
              <div className="absolute bottom-0 right-6 w-1.5 h-8 bg-amber-900 rounded-t-full opacity-75"></div>
              <div className="absolute bottom-0 right-11 w-2.5 h-15 bg-amber-800 rounded-t-full opacity-65"></div>
              
              {/* Falling leaves effect */}
              <div className="absolute top-2 left-5 w-0.5 h-0.5 bg-orange-400 rounded-full opacity-80 animate-pulse"></div>
              <div className="absolute top-4 right-8 w-0.5 h-0.5 bg-red-400 rounded-full opacity-70 animate-pulse"></div>
              <div className="absolute top-6 left-12 w-0.5 h-0.5 bg-yellow-500 rounded-full opacity-90 animate-pulse"></div>
            </div>
          </div>
        </div>
        
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-800 text-xs font-medium">
          <span>🍂</span>
          <span>Autumn Forest</span>
        </div>
        <p className="text-xs text-gray-500 mt-1.5">
          Beautiful autumn forest scene for focused work
        </p>
      </div>
      
      <div className="mb-1">
        <h3 className="text-base font-semibold text-gray-900 mb-2">Custom Background</h3>
        <button className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition text-xs">
          <Upload className="w-3 h-3" />
          Upload Image
        </button>
        <p className="text-xs text-gray-500 mt-1.5">
          Upload a custom background image for your focus sessions
        </p>
      </div>
    </div>
  );
}

export default function CompactSettingsMenu({
  isOpen,
  onClose,
}: CompactSettingsMenuProps) {
  if (!isOpen) return null

  return (
    <div className="fixed bottom-20 left-6 z-50">
      <AppearanceSettingsCard onClose={onClose} />
    </div>
  )
}
