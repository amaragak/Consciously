import React, { useState } from 'react';
import { Music, Brain, Flower2, Flame, Volume2, Leaf, Waves, Music2, Disc3, ChevronDown, ChevronUp } from 'lucide-react';

const AmbientSounds = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Original');
  const [playingSound, setPlayingSound] = useState(null);
  const [mixerSounds, setMixerSounds] = useState([]);
  const [volumes, setVolumes] = useState({});

  const categories = [
    { id: 'Original', name: 'Original', icon: Music, color: 'bg-blue-500' },
    { id: 'Binaural', name: 'Binaural', icon: Brain, color: 'bg-purple-500' },
    { id: 'Chakras', name: 'Chakras', icon: Flower2, color: 'bg-violet-500' },
    { id: 'Fire', name: 'Fire', icon: Flame, color: 'bg-orange-500' },
    { id: 'Instrumental', name: 'Instrumental', icon: Music2, color: 'bg-gray-500' },
    { id: 'Nature', name: 'Nature', icon: Leaf, color: 'bg-green-500' },
    { id: 'Noise', name: 'Noise', icon: Volume2, color: 'bg-gray-600' },
    { id: 'Vinyl', name: 'Vinyl', icon: Disc3, color: 'bg-purple-600' },
  ];

  const sounds = {
    Original: [
      { id: 'rain', name: 'Raining today', icon: '🌧️', color: 'bg-blue-600' },
      { id: 'forest', name: 'Forest', icon: '🌲', color: 'bg-green-600' },
      { id: 'ocean', name: 'Ocean', icon: '🌊', color: 'bg-blue-500' },
      { id: 'campfire', name: 'Campfire', icon: '🔥', color: 'bg-orange-600' },
      { id: 'wind', name: 'Wind', icon: '💨', color: 'bg-gray-500' },
      { id: 'birds', name: 'Birds', icon: '🐦', color: 'bg-green-500' },
      { id: 'thunder', name: 'Thunder', icon: '⛈️', color: 'bg-gray-700' },
      { id: 'stream', name: 'Stream', icon: '🏞️', color: 'bg-blue-400' },
      { id: 'cafe', name: 'Cafe', icon: '☕', color: 'bg-amber-600' },
    ],
    Binaural: [
      { id: 'focus', name: 'Focus', icon: '🧠', color: 'bg-purple-600' },
      { id: 'relaxation', name: 'Relaxation', icon: '😌', color: 'bg-indigo-600' },
      { id: 'meditation', name: 'Meditation', icon: '🧘', color: 'bg-violet-600' },
      { id: 'sleep', name: 'Sleep', icon: '😴', color: 'bg-blue-700' },
      { id: 'creativity', name: 'Creativity', icon: '🎨', color: 'bg-pink-600' },
      { id: 'energy', name: 'Energy', icon: '⚡', color: 'bg-yellow-600' },
      { id: 'calm', name: 'Calm', icon: '🕊️', color: 'bg-teal-600' },
      { id: 'study', name: 'Study', icon: '📚', color: 'bg-blue-600' },
      { id: 'healing', name: 'Healing', icon: '💚', color: 'bg-green-600' },
    ],
    Chakras: [
      { id: 'root', name: 'Root', icon: '🔴', color: 'bg-red-600' },
      { id: 'sacral', name: 'Sacral', icon: '🟠', color: 'bg-orange-600' },
      { id: 'solar', name: 'Solar', icon: '🟡', color: 'bg-yellow-600' },
      { id: 'heart', name: 'Heart', icon: '💚', color: 'bg-green-600' },
      { id: 'throat', name: 'Throat', icon: '🔵', color: 'bg-blue-600' },
      { id: 'third', name: 'Third Eye', icon: '🟣', color: 'bg-indigo-600' },
      { id: 'crown', name: 'Crown', icon: '⚪', color: 'bg-purple-600' },
      { id: 'balance', name: 'Balance', icon: '⚖️', color: 'bg-violet-600' },
      { id: 'cleanse', name: 'Cleanse', icon: '✨', color: 'bg-white' },
    ],
    Fire: [
      { id: 'bonfire', name: 'Bonfire', icon: '🔥', color: 'bg-orange-600' },
      { id: 'fireplace', name: 'Fireplace', icon: '🏠', color: 'bg-red-600' },
      { id: 'candle', name: 'Candle', icon: '🕯️', color: 'bg-yellow-600' },
      { id: 'torch', name: 'Torch', icon: '🔦', color: 'bg-orange-500' },
      { id: 'crackling', name: 'Crackling', icon: '🪵', color: 'bg-amber-700' },
      { id: 'ember', name: 'Ember', icon: '✨', color: 'bg-red-500' },
      { id: 'furnace', name: 'Furnace', icon: '🔥', color: 'bg-red-700' },
      { id: 'hearth', name: 'Hearth', icon: '🏡', color: 'bg-orange-700' },
      { id: 'warmth', name: 'Warmth', icon: '🌡️', color: 'bg-yellow-700' },
    ],
    Instrumental: [
      { id: 'piano', name: 'Piano', icon: '🎹', color: 'bg-gray-600' },
      { id: 'guitar', name: 'Guitar', icon: '🎸', color: 'bg-amber-600' },
      { id: 'flute', name: 'Flute', icon: '🎵', color: 'bg-blue-600' },
      { id: 'strings', name: 'Strings', icon: '🎻', color: 'bg-purple-600' },
      { id: 'harp', name: 'Harp', icon: '🎼', color: 'bg-gold-600' },
      { id: 'cello', name: 'Cello', icon: '🎻', color: 'bg-brown-600' },
      { id: 'saxophone', name: 'Saxophone', icon: '🎷', color: 'bg-brass-600' },
      { id: 'drums', name: 'Drums', icon: '🥁', color: 'bg-red-600' },
      { id: 'ambient', name: 'Ambient', icon: '🎧', color: 'bg-indigo-600' },
    ],
    Nature: [
      { id: 'birds', name: 'Birds', icon: '🐦', color: 'bg-green-600' },
      { id: 'wind', name: 'Wind', icon: '💨', color: 'bg-gray-500' },
      { id: 'thunder', name: 'Thunder', icon: '⛈️', color: 'bg-gray-700' },
      { id: 'stream', name: 'Stream', icon: '🏞️', color: 'bg-blue-600' },
      { id: 'jungle', name: 'Jungle', icon: '🌿', color: 'bg-green-700' },
      { id: 'desert', name: 'Desert', icon: '🏜️', color: 'bg-yellow-700' },
      { id: 'mountain', name: 'Mountain', icon: '🏔️', color: 'bg-slate-600' },
      { id: 'beach', name: 'Beach', icon: '🏖️', color: 'bg-blue-400' },
      { id: 'forest', name: 'Forest', icon: '🌲', color: 'bg-green-800' },
    ],
    Noise: [
      { id: 'white', name: 'White', icon: '⚪', color: 'bg-gray-600' },
      { id: 'brown', name: 'Brown', icon: '🤎', color: 'bg-amber-700' },
      { id: 'pink', name: 'Pink', icon: '🩷', color: 'bg-pink-600' },
      { id: 'fan', name: 'Fan', icon: '🌪️', color: 'bg-gray-500' },
      { id: 'static', name: 'Static', icon: '📺', color: 'bg-gray-700' },
      { id: 'air', name: 'Air Con', icon: '❄️', color: 'bg-blue-300' },
      { id: 'generator', name: 'Generator', icon: '⚡', color: 'bg-yellow-600' },
      { id: 'machine', name: 'Machine', icon: '⚙️', color: 'bg-gray-800' },
      { id: 'hum', name: 'Hum', icon: '🔊', color: 'bg-slate-600' },
    ],
    Vinyl: [
      { id: 'crackle', name: 'Crackle', icon: '📀', color: 'bg-purple-600' },
      { id: 'jazz', name: 'Jazz', icon: '🎷', color: 'bg-amber-600' },
      { id: 'classical', name: 'Classical', icon: '🎼', color: 'bg-indigo-600' },
      { id: 'oldies', name: 'Oldies', icon: '🎤', color: 'bg-red-600' },
      { id: 'blues', name: 'Blues', icon: '🎸', color: 'bg-blue-700' },
      { id: 'soul', name: 'Soul', icon: '💫', color: 'bg-purple-700' },
      { id: 'funk', name: 'Funk', icon: '🕺', color: 'bg-orange-700' },
      { id: 'swing', name: 'Swing', icon: '💃', color: 'bg-green-700' },
      { id: 'vintage', name: 'Vintage', icon: '📻', color: 'bg-amber-800' },
    ],
  };

  const toggleSound = (soundId) => {
    const sound = sounds[activeCategory]?.find(s => s.id === soundId);
    if (!sound) return;

    // Check if sound is already in mixer
    const existingIndex = mixerSounds.findIndex(s => s.id === soundId);
    
    if (existingIndex !== -1) {
      // Remove from mixer
      setMixerSounds(prev => prev.filter(s => s.id !== soundId));
      setVolumes(prev => {
        const newVolumes = { ...prev };
        delete newVolumes[soundId];
        return newVolumes;
      });
    } else {
      // Add to mixer (max 3 sounds)
      if (mixerSounds.length < 3) {
        setMixerSounds(prev => [...prev, sound]);
        setVolumes(prev => ({ ...prev, [soundId]: 70 })); // Default volume 70%
      }
    }
  };

  const updateVolume = (soundId, volume) => {
    setVolumes(prev => ({ ...prev, [soundId]: volume }));
  };

  const removeSoundFromMixer = (soundId) => {
    setMixerSounds(prev => prev.filter(s => s.id !== soundId));
    setVolumes(prev => {
      const newVolumes = { ...prev };
      delete newVolumes[soundId];
      return newVolumes;
    });
  };

  const CategoryIcon = ({ category }) => {
    const IconComponent = category.icon;
    return <IconComponent className="w-4 h-4" />;
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Collapsed State - Small Icon */}
      {!isExpanded && (
        <button
          onClick={toggleExpanded}
          className="w-12 h-12 bg-gray-800 hover:bg-gray-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110"
        >
          <Waves className="w-6 h-6" />
        </button>
      )}

      {/* Expanded State - Full Component */}
      {isExpanded && (
        <div className="bg-gray-900 rounded-3xl shadow-2xl border border-gray-700 overflow-hidden w-full max-w-md">
          {/* Header */}
          <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Waves className="w-5 h-5 text-blue-400" />
              <h1 className="text-white font-semibold text-sm">Ambient Sounds</h1>
            </div>
            <button
              onClick={toggleExpanded}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="flex">
            {/* Sidebar */}
            <div className="w-12 bg-gray-800 p-1 border-r border-gray-700">
              <nav className="space-y-1">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full flex items-center justify-center p-2 rounded-lg transition-all duration-200 ${
                      activeCategory === category.id
                        ? `${category.color} text-white shadow-lg`
                        : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                    }`}
                    title={category.name}
                  >
                    <CategoryIcon category={category} />
                  </button>
                ))}
              </nav>
            </div>

            {/* Main Content */}
            <div className="w-96 p-3">
              <h2 className="text-white font-medium text-sm mb-3">
                {activeCategory}
              </h2>
              
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {sounds[activeCategory]?.map((sound) => (
                  <div
                    key={sound.id}
                    className={`relative group cursor-pointer transition-all duration-200 hover:scale-105 ${
                      mixerSounds.some(s => s.id === sound.id) ? 'ring-2 ring-green-400' : ''
                    }`}
                    onClick={() => toggleSound(sound.id)}
                  >
                    <div className={`${sound.color} rounded-lg p-1.5 shadow-md hover:shadow-lg transition-shadow duration-200`}>
                      <div className="flex flex-col items-center space-y-0.5">
                        <div className="text-base">{sound.icon}</div>
                        <h3 className="text-xs font-medium text-white text-center leading-tight">
                          {sound.name}
                        </h3>
                      </div>
                      
                      {/* Play/Pause indicator */}
                      <div className="absolute top-1 right-1">
                        {mixerSounds.some(s => s.id === sound.id) ? (
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        ) : (
                          <div className="w-4 h-4 bg-white bg-opacity-20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <div className="w-0 h-0 border-l-[3px] border-l-white border-y-[2px] border-y-transparent ml-0.5"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mixer Footer */}
          <div className="bg-gray-800 border-t border-gray-700 px-4 py-3 min-h-[120px]">
            <div className="flex items-center justify-center mb-3 relative">
              <h3 className="text-white font-medium text-sm">Mixer</h3>
              <span className="text-gray-400 text-xs absolute right-0">{mixerSounds.length}/3</span>
            </div>
            
            {mixerSounds.length === 0 ? (
              <div className="text-gray-500 text-xs text-center py-4">
                Select up to 3 sounds to mix
              </div>
            ) : (
              <div className="flex space-x-3 justify-center">
                {mixerSounds.map((sound) => (
                  <div key={sound.id} className="w-20">
                    {/* Sound Card in Mixer */}
                    <div className={`${sound.color} rounded-lg p-1.5 mb-2 relative group`}>
                      <div className="flex flex-col items-center space-y-0.5">
                        <div className="text-sm">{sound.icon}</div>
                        <h3 className="text-xs font-medium text-white text-center leading-tight">
                          {sound.name}
                        </h3>
                      </div>
                      
                      {/* Remove button */}
                      <button
                        onClick={() => removeSoundFromMixer(sound.id)}
                        className="absolute top-1 right-1 w-4 h-4 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      >
                        <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    
                    {/* Volume Control */}
                    <div className="space-y-1">
                      {/* Volume slider */}
                      <div className="flex flex-col items-center">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={volumes[sound.id] || 70}
                          onChange={(e) => updateVolume(sound.id, parseInt(e.target.value))}
                          className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                          style={{
                            background: `linear-gradient(to right, #10b981 0%, #10b981 ${volumes[sound.id] || 70}%, #4b5563 ${volumes[sound.id] || 70}%, #4b5563 100%)`
                          }}
                        />
                        <span className="text-gray-400 text-xs mt-0.5">{volumes[sound.id] || 70}%</span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Empty slots */}
                {Array.from({ length: 3 - mixerSounds.length }).map((_, index) => (
                  <div key={`empty-${index}`} className="w-20">
                    <div className="border-2 border-dashed border-gray-600 rounded-lg p-1.5 mb-2 h-12 flex items-center justify-center">
                      <span className="text-gray-500 text-xs">Empty</span>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full bg-gray-700 rounded-full h-1.5"></div>
                      <span className="text-gray-600 text-xs text-center block">--%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AmbientSounds;