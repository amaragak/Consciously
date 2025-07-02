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
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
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
      setSelectedCategory(null); // Go back to folder view after selection
    }
  };

  const renderSoundGrid = (categorySounds: any[]) => (
    <div className="grid grid-cols-2 gap-3">
      {categorySounds.map((sound) => {
        const isActive = activeSound === sound.name;
        const soundPath = sound.path || null;
        
        return (
          <button
            key={sound.name}
            onClick={() => handleSoundSelect(sound.name, soundPath)}
            className={`p-4 rounded-2xl transition-all duration-200 text-center ${
              isActive
                ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg scale-105'
                : 'bg-white border border-slate-200 text-slate-700 hover:shadow-md hover:scale-102'
            }`}
          >
            <div className="text-2xl mb-2">{getSoundEmoji(sound.name, selectedCategory || '')}</div>
            <div className="font-medium text-sm">{sound.name}</div>
          </button>
        );
      })}
    </div>
  );

  // Main Soundscapes Card
  if (!selectedCategory) {
    return (
      <div className="fixed top-20 left-6 z-40">
        <Card className="w-full max-w-md mx-auto bg-white rounded-2xl border border-gray-200 shadow-none">
          <CardHeader className="pb-4 px-6 pt-6">
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold text-gray-900 font-sans">
                Ambient Sounds
              </CardTitle>
              <div className="flex items-center space-x-2">
                {onToggleSoundEnabled && (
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
                )}
                <span className="text-xs text-slate-600">
                  {activeSound ? '1 active' : 'none active'}
                </span>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(soundCategories).map(([categoryKey, category]) => (
                <button
                  key={categoryKey}
                  onClick={() => setSelectedCategory(categoryKey)}
                  className="relative p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all duration-200"
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2">{category.icon}</div>
                    <div className="text-sm font-medium text-slate-700">
                      {category.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {category.sounds.length} sounds
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Category Detail Card
  const currentCategory = soundCategories[selectedCategory as keyof typeof soundCategories];

  return (
    <div className="fixed top-20 left-6 z-40">
      <Card className="w-full max-w-md mx-auto bg-white rounded-2xl border border-gray-200 shadow-none">
        <CardHeader className="pb-4 px-6 pt-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-lg">{currentCategory?.icon}</span>
              <CardTitle className="text-2xl font-bold text-gray-900 font-sans">
                {currentCategory?.name} Sounds
              </CardTitle>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-200 ml-auto"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </CardHeader>
        
        <CardContent className="px-6 pb-6">
          {renderSoundGrid(currentCategory?.sounds || [])}
        </CardContent>
      </Card>
    </div>
  );
};

export default SoundscapesPanel;
