import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { ChevronLeft, X, Volume2, VolumeX } from 'lucide-react';

interface SoundscapesMenuProps {
  isOpen: boolean
  onClose: () => void
  soundEnabled?: boolean
  activeSound?: string
  onToggleSound?: (soundName: string, soundUrl?: string) => Promise<void>
  onToggleSoundEnabled?: () => void
  onClearActiveSound?: () => void
}

// Sound data from popup extension
const sounds = {
  "files": [
    // Original sounds
    {
      "name": "Rain",
      "path": "/Original/rain/rain3.mp3"
    },
    {
      "name": "Forest",
      "path": "/Original/forest/forest3.mp3"
    },
    {
      "name": "Ocean",
      "path": "/Original/ocean/ocean3.mp3"
    },
    {
      "name": "Campfire",
      "path": "/Original/campfire/campfire3.mp3"
    },
    // New sounds
    {
      "name": " 120Hz Isochronic",
      "path": "/Binaural/ 120Hz Isochronic.mp3"
    },
    {
      "name": "Alpha 129-141Hz",
      "path": "/Binaural/Alpha 129-141Hz.mp3"
    },
    {
      "name": "Alpha 3Hz Static",
      "path": "/Binaural/Alpha 3Hz Static.mp3"
    },
    {
      "name": "Alpha 65-11Hz",
      "path": "/Binaural/Alpha 65-11Hz.mp3"
    },
    {
      "name": "Alpha 8Hz Drone",
      "path": "/Binaural/Alpha 8Hz Drone.mp3"
    },
    {
      "name": "Beta 160Hz Focus",
      "path": "/Binaural/Beta 160Hz Focus.mp3"
    },
    {
      "name": "Beta 3Hz Static",
      "path": "/Binaural/Beta 3Hz Static.mp3"
    },
    {
      "name": "Delta 160-3Hz",
      "path": "/Binaural/Delta 160-3Hz.mp3"
    },
    {
      "name": "Delta 1Hz",
      "path": "/Binaural/Delta 1Hz.mp3"
    },
    {
      "name": "Delta 3Hz Peace",
      "path": "/Binaural/Delta 3Hz Peace.mp3"
    },
    {
      "name": "Delta 3Hz Static",
      "path": "/Binaural/Delta 3Hz Static.mp3"
    },
    {
      "name": "Delta 74Hz Wings",
      "path": "/Binaural/Delta 74Hz Wings.mp3"
    },
    {
      "name": "Gamma 3Hz Healing",
      "path": "/Binaural/Gamma 3Hz Healing.mp3"
    },
    {
      "name": "Gamma 3Hz Static",
      "path": "/Binaural/Gamma 3Hz Static.mp3"
    },
    {
      "name": "Theta 3Hz Static",
      "path": "/Binaural/Theta 3Hz Static.mp3"
    },
    {
      "name": "Theta 3Hz Trillion",
      "path": "/Binaural/Theta 3Hz Trillion.mp3"
    },
    {
      "name": "Crown Chakra",
      "path": "/Chakras/Crown Chakra.mp3"
    },
    {
      "name": "Crown Chakra Kundalini",
      "path": "/Chakras/Crown Chakra Kundalini.mp3"
    },
    {
      "name": "Expanding Heart Chakra",
      "path": "/Chakras/Expanding Heart Chakra.mp3"
    },
    {
      "name": "Heart Chakra",
      "path": "/Chakras/Heart Chakra.mp3"
    },
    {
      "name": "Heart Chakra Kundalini",
      "path": "/Chakras/Heart Chakra Kundalini.mp3"
    },
    {
      "name": "Navel Chakra",
      "path": "/Chakras/Navel Chakra.mp3"
    },
    {
      "name": "Root Chakra",
      "path": "/Chakras/Root Chakra.mp3"
    },
    {
      "name": "Solar Plexus",
      "path": "/Chakras/Solar Plexus.mp3"
    },
    {
      "name": "Solar Plexus Kundalini",
      "path": "/Chakras/Solar Plexus Kundalini.mp3"
    },
    {
      "name": "Third Eye Chakra",
      "path": "/Chakras/Third Eye Chakra.mp3"
    },
    {
      "name": "Third Eye Kundalini",
      "path": "/Chakras/Third Eye Kundalini.mp3"
    },
    {
      "name": "Throat Chakra",
      "path": "/Chakras/Throat Chakra.mp3"
    },
    {
      "name": "Campfire",
      "path": "/Fire/Campfire.mp3"
    },
    {
      "name": "Campfire 1",
      "path": "/Fire/Campfire 1.mp3"
    },
    {
      "name": "Dancing Fire",
      "path": "/Instrumental/Dancing Fire.mp3"
    },
    {
      "name": "Instrumental",
      "path": "/Instrumental/Instrumental.mp3"
    },
    {
      "name": "Shaman Drums Gathering",
      "path": "/Instrumental/Shaman Drums Gathering.mp3"
    },
    {
      "name": "Tanpura",
      "path": "/Instrumental/Tanpura.mp3"
    },
    {
      "name": "Forest Rain",
      "path": "/Nature/Forest Rain.mp3"
    },
    {
      "name": "Morning Birds",
      "path": "/Nature/Morning Birds.mp3"
    },
    {
      "name": "Ocean Waves",
      "path": "/Nature/Ocean Waves.mp3"
    },
    {
      "name": "Ocean Waves 1",
      "path": "/Nature/Ocean Waves 1.mp3"
    },
    {
      "name": "Ocean Waves 2",
      "path": "/Nature/Ocean Waves 2.mp3"
    },
    {
      "name": "Rain",
      "path": "/Nature/Rain.mp3"
    },
    {
      "name": "River Flow",
      "path": "/Nature/River Flow.mp3"
    },
    {
      "name": "Thunderstorm",
      "path": "/Nature/Thunderstorm.mp3"
    },
    {
      "name": "Background Noise",
      "path": "/Noise/Background Noise.mp3"
    },
    {
      "name": "Noise",
      "path": "/Noise/Noise.mp3"
    },
    {
      "name": "Noise 1",
      "path": "/Noise/Noise 1.mp3"
    },
    {
      "name": "Vinyl Crackle",
      "path": "/Vinyl/Vinyl Crackle.mp3"
    }
  ],
  "total_count": 50,
  "categories": {
    "Original": 4,
    "Binaural": 16,
    "Chakras": 12,
    "Fire": 2,
    "Instrumental": 4,
    "Nature": 8,
    "Noise": 3,
    "Vinyl": 1
  }
};

// Sound categories similar to theme categories
const soundCategories = {
  original: {
    name: 'Original',
    icon: '🎵',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Original/'))
  },
  binaural: {
    name: 'Binaural',
    icon: '🧠',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Binaural/'))
  },
  chakras: {
    name: 'Chakras',
    icon: '🕉️',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Chakras/'))
  },
  fire: {
    name: 'Fire',
    icon: '🔥',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Fire/'))
  },
  instrumental: {
    name: 'Instrumental',
    icon: '🎼',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Instrumental/'))
  },
  nature: {
    name: 'Nature',
    icon: '🌿',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Nature/'))
  },
  noise: {
    name: 'Noise',
    icon: '🔊',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Noise/'))
  },
  vinyl: {
    name: 'Vinyl',
    icon: '💿',
    sounds: sounds.files.filter(sound => sound.path.startsWith('/Vinyl/'))
  }
};

// Function to get emoji for individual sounds
const getSoundEmoji = (soundName: string, category: string): string => {
  const lowerName = soundName.toLowerCase();
  
  // Original sounds
  if (category === 'original') {
    if (lowerName.includes('rain')) return '🌧️';
    if (lowerName.includes('forest')) return '🌲';
    if (lowerName.includes('ocean')) return '🌊';
    if (lowerName.includes('campfire')) return '🔥';
    return '🎵';
  }
  
  // Binaural sounds
  if (category === 'binaural') {
    if (lowerName.includes('alpha')) return '🧘';
    if (lowerName.includes('beta')) return '⚡';
    if (lowerName.includes('delta')) return '😴';
    if (lowerName.includes('gamma')) return '✨';
    if (lowerName.includes('theta')) return '🌙';
    if (lowerName.includes('isochronic')) return '🌀';
    return '🧠';
  }
  
  // Chakra sounds
  if (category === 'chakras') {
    if (lowerName.includes('crown')) return '👑';
    if (lowerName.includes('heart')) return '💖';
    if (lowerName.includes('root')) return '🌱';
    if (lowerName.includes('solar')) return '☀️';
    if (lowerName.includes('third eye')) return '👁️';
    if (lowerName.includes('throat')) return '🗣️';
    if (lowerName.includes('navel')) return '🌀';
    if (lowerName.includes('kundalini')) return '🐍';
    return '🕉️';
  }
  
  // Fire sounds
  if (category === 'fire') {
    if (lowerName.includes('campfire')) return '🔥';
    if (lowerName.includes('dancing')) return '💃';
    return '🔥';
  }
  
  // Instrumental sounds
  if (category === 'instrumental') {
    if (lowerName.includes('drum')) return '🥁';
    if (lowerName.includes('tanpura')) return '🪕';
    if (lowerName.includes('instrumental')) return '🎸';
    return '🎼';
  }
  
  // Nature sounds
  if (category === 'nature') {
    if (lowerName.includes('rain')) return '🌧️';
    if (lowerName.includes('ocean') || lowerName.includes('wave')) return '🌊';
    if (lowerName.includes('bird')) return '🐦';
    if (lowerName.includes('forest')) return '🌲';
    if (lowerName.includes('river')) return '🏞️';
    if (lowerName.includes('thunder')) return '⚡';
    return '🌿';
  }
  
  // Noise sounds
  if (category === 'noise') {
    if (lowerName.includes('background')) return '🔊';
    if (lowerName.includes('noise')) return '📻';
    return '🔊';
  }
  
  // Vinyl sounds
  if (category === 'vinyl') {
    if (lowerName.includes('crackle')) return '💿';
    return '💿';
  }
  
  return '🎵';
};

const SoundscapesPanel = ({ 
  isOpen, 
  onClose, 
  soundEnabled = false, 
  activeSound = '', 
  onToggleSound, 
  onToggleSoundEnabled, 
  onClearActiveSound 
}: SoundscapesMenuProps) => {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof soundCategories>('original');
  const mediaUrl = import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';

  if (!isOpen) return null;

  const handleSoundSelect = async (soundName: string, soundPath?: string) => {
    if (onToggleSound) {
      if (soundPath) {
        // Always use the full URL with the sound path
        const fullUrl = `${mediaUrl}/audio/soundscapes${soundPath}`;
        await onToggleSound(soundName, fullUrl);
      } else {
        // Fallback to just the name if no path provided
        await onToggleSound(soundName);
      }
    }
  };

  return (
    <div className="fixed bottom-20 left-6 z-50">
      <div className="max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden" style={{ height: '400px' }}>
        {/* Sticky Header */}
        <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-200 p-4">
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

          <h2 className="text-lg font-bold mb-4 text-gray-900">Ambient Sounds</h2>
          
          {/* Category Selection */}
          <div className="mb-4">
            <div className="flex gap-2 overflow-x-auto overflow-y-hidden pb-2" style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#d1d5db #f3f4f6'
            }}>
              {Object.entries(soundCategories).map(([key, category]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key as keyof typeof soundCategories)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === key
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto overflow-x-hidden" style={{ 
          height: 'calc(400px - 140px)',
          scrollbarWidth: 'thin',
          scrollbarColor: '#d1d5db #f3f4f6'
        }}>
          {/* Sound Grid */}
          <div className="grid grid-cols-3 gap-2">
            {soundCategories[selectedCategory].sounds.map((sound) => {
              const isSelected = activeSound === sound.name;
              const soundPath = sound.path || undefined;
              
              return (
                <button
                  key={sound.name}
                  onClick={() => handleSoundSelect(sound.name, soundPath)}
                  className={`relative group rounded-lg overflow-hidden transition-all duration-200 ${
                    isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : 'hover:scale-105'
                  }`}
                >
                  {/* Background Preview */}
                  <div className="w-full h-16 bg-gradient-to-br from-slate-100 to-slate-200 relative flex items-center justify-center">
                    {/* Sound icon/emoji */}
                    <div className="text-lg">
                      {getSoundEmoji(sound.name, selectedCategory)}
                    </div>
                    
                    {/* Overlay for better text visibility */}
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors" />
                    
                    {/* Sound name */}
                    <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-gradient-to-t from-black/70 to-transparent">
                      <p className="text-white text-xs font-medium truncate leading-tight">{sound.name}</p>
                    </div>
                  </div>
                  
                  {/* Selected indicator */}
                  {isSelected && (
                    <div className="absolute top-1 right-1 w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center">
                      <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoundscapesPanel;
