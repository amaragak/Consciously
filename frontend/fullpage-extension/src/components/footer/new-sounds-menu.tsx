import React, { useState, useMemo } from 'react';
import { Music, Brain, Flower2, Flame, Volume2, Leaf, Waves, Music2, Disc3, ChevronDown, ChevronUp } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';
import { useSoundscape } from '../../hooks/useSoundscape';

interface Sound {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface Category {
  id: string;
  name: string;
  icon: any;
  color: string;
}

interface NewSoundscapesMenuProps {
  activeCategory?: string;
}

const NewSoundscapesMenu: React.FC<NewSoundscapesMenuProps> = ({ activeCategory: externalActiveCategory }) => {
  const [internalActiveCategory, setInternalActiveCategory] = useState('original');
  const { textColor, subCardColor } = useLightDarkMode();
  const { activeSound, toggleSound } = useSoundscape();
  const mediaUrl = import.meta.env.VITE_MEDIA_URL || 'https://dfdyd2eaclmeb.cloudfront.net';
  
  // Use external activeCategory if provided, otherwise use internal state
  const activeCategory = externalActiveCategory || internalActiveCategory;
  const setActiveCategory = externalActiveCategory ? (() => {}) : setInternalActiveCategory;

  // Sound data from popup extension - memoized to prevent recreation on every render
  const soundsData = useMemo(() => ({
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
  }), []);

  // Sound categories similar to theme categories - memoized to prevent recalculation
  const soundCategories = useMemo(() => ({
    original: {
      name: 'Original',
      icon: '🎵',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Original/'))
    },
    binaural: {
      name: 'Binaural',
      icon: '🧠',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Binaural/'))
    },
    chakras: {
      name: 'Chakras',
      icon: '🕉️',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Chakras/'))
    },
    fire: {
      name: 'Fire',
      icon: '🔥',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Fire/'))
    },
    instrumental: {
      name: 'Instrumental',
      icon: '🎼',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Instrumental/'))
    },
    nature: {
      name: 'Nature',
      icon: '🌿',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Nature/'))
    },
    noise: {
      name: 'Noise',
      icon: '🔊',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Noise/'))
    },
    vinyl: {
      name: 'Vinyl',
      icon: '💿',
      sounds: soundsData.files.filter(sound => sound.path.startsWith('/Vinyl/'))
    }
  }), [soundsData.files]);

  // Get the current category sounds
  const currentCategory = soundCategories[activeCategory as keyof typeof soundCategories];
  const currentSounds = currentCategory?.sounds || [];

  // Function to get emoji for individual sounds - memoized to prevent recalculation
  const getSoundEmoji = useMemo(() => (soundName: string, category: string): string => {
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
  }, []);

  const categories = [
    { id: 'original', name: 'Original', icon: Music, color: 'bg-blue-500' },
    { id: 'binaural', name: 'Binaural', icon: Brain, color: 'bg-purple-500' },
    { id: 'chakras', name: 'Chakras', icon: Flower2, color: 'bg-violet-500' },
    { id: 'fire', name: 'Fire', icon: Flame, color: 'bg-orange-500' },
    { id: 'instrumental', name: 'Instrumental', icon: Music2, color: 'bg-gray-500' },
    { id: 'nature', name: 'Nature', icon: Leaf, color: 'bg-green-500' },
    { id: 'noise', name: 'Noise', icon: Volume2, color: 'bg-gray-600' },
    { id: 'vinyl', name: 'Vinyl', icon: Disc3, color: 'bg-purple-600' },
  ];

  const handleSoundSelect = useMemo(() => async (soundName: string, soundPath?: string) => {
    if (soundPath) {
      // Always use the full URL with the sound path
      const fullUrl = `${mediaUrl}/audio/soundscapes${soundPath}`;
      await toggleSound(soundName, fullUrl);
    } else {
      // Fallback to just the name if no path provided
      await toggleSound(soundName);
    }
  }, [mediaUrl, toggleSound]);

  const CategoryIcon = ({ category }: { category: Category }) => {
    const IconComponent = category.icon;
    return <IconComponent className="w-4 h-4" />;
  };

  return (
    <div className="p-2 pt-0 -mt-2">
      <h2 className="text-base font-semibold capitalize mb-3" style={{ color: textColor }}>
        {currentCategory?.name || activeCategory}
              </h2>
              
      <div className="grid grid-cols-3 gap-2 overflow-y-auto p-1">
        {currentSounds.map((sound) => {
          const isSelected = activeSound === sound.name;
          
          return (
            <div
              key={sound.name}
              className={`relative group cursor-pointer transition-all duration-200 hover:scale-105 h-16 rounded-xl overflow-hidden ${
                isSelected ? 'ring-2 ring-blue-400 shadow-xl' : 'shadow-md'
              }`}
              onClick={() => handleSoundSelect(sound.name, sound.path)}
            >
              <div className="rounded-xl p-1.5 transition-shadow duration-200 h-full" style={{ backgroundColor: subCardColor }}>
                      <div className="flex flex-col items-center space-y-0.5">
                  <div className="text-base">{getSoundEmoji(sound.name, activeCategory)}</div>
                        <h3 className="text-xs font-medium text-white text-center leading-tight">
                          {sound.name}
                        </h3>
                      </div>
                      
                {/* Play indicator - only show on hover when not selected */}
                      <div className="absolute top-1 right-1">
                  {!isSelected && (
                          <div className="w-4 h-4 bg-white bg-opacity-20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <div className="w-0 h-0 border-l-[3px] border-l-white border-y-[2px] border-y-transparent ml-0.5"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
          );
        })}
        </div>
    </div>
  );
};

export default NewSoundscapesMenu;
