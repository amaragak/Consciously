import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Slider } from '../ui/slider';
import { ChevronLeft, X } from 'lucide-react';

interface SoundscapesMenuProps {
  isOpen: boolean
  onClose: () => void
  soundscapes?: any[]
  soundVolumes?: Record<string, number>
  onUpdateSoundVolume?: (soundName: string, volume: number) => void
}

const SoundscapesPanel = ({ isOpen, onClose }: SoundscapesMenuProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [volumes, setVolumes] = useState<Record<string, number>>({});

  if (!isOpen) return null;

  const categories = [
    { id: 'rain', label: 'Rain', emoji: '🌧️' },
    { id: 'ocean', label: 'Ocean', emoji: '🌊' },
    { id: 'fireplace', label: 'Fireplace', emoji: '🔥' },
    { id: 'forest', label: 'Forest', emoji: '🌲' }
  ];

  const subSounds: Record<string, Array<{ id: string; label: string; emoji: string }>> = {
    rain: [
      { id: 'light-rain', label: 'Light Rain', emoji: '🌦️' },
      { id: 'thunder', label: 'Thunder', emoji: '⚡' },
      { id: 'wind-rain', label: 'Wind & Rain', emoji: '🌬️' },
      { id: 'rain-leaves', label: 'Rain on Leaves', emoji: '🍃' }
    ],
    ocean: [
      { id: 'waves', label: 'Waves', emoji: '🌊' },
      { id: 'underwater', label: 'Underwater Ambience', emoji: '🐚' },
      { id: 'boats', label: 'Distant Boats', emoji: '🚤' },
      { id: 'whales', label: 'Whale Calls', emoji: '🐬' }
    ],
    fireplace: [
      { id: 'crackling', label: 'Crackling Fire', emoji: '🔥' },
      { id: 'wood-pops', label: 'Wood Pops', emoji: '🍂' },
      { id: 'distant-fire', label: 'Distant Fireplace', emoji: '🔥' },
      { id: 'fire-cafe', label: 'Fire + Cafe Murmur', emoji: '☕' }
    ],
    forest: [
      { id: 'cicadas', label: 'Cicadas', emoji: '🐞' },
      { id: 'wind-trees', label: 'Wind in Trees', emoji: '🍃' },
      { id: 'birds', label: 'Birds Chirping', emoji: '🐦' },
      { id: 'owls', label: 'Owls at Night', emoji: '🦉' }
    ]
  };

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const handleBackClick = () => {
    setSelectedCategory(null);
  };

  const handleVolumeChange = (soundId: string, value: number[]) => {
    setVolumes(prev => ({
      ...prev,
      [soundId]: value[0]
    }));
  };

  // Main Soundscapes Card
  if (!selectedCategory) {
    return (
      <div className="fixed top-20 left-6 z-40">
        <Card className="w-full max-w-md mx-auto bg-white rounded-2xl border border-gray-200 shadow-none">
          <CardHeader className="pb-4 px-6 pt-6">
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold text-gray-900 font-sans">
                Soundscapes
              </CardTitle>
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </CardHeader>
          
          <CardContent className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-3">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  className="bg-gray-50 hover:bg-gray-100 rounded-xl p-4 transition-all duration-200 flex flex-col items-center gap-2 border-0"
                >
                  <span className="text-2xl">{category.emoji}</span>
                  <span className="text-sm font-medium text-gray-900 font-sans">
                    {category.label}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Category Detail Card
  const currentCategory = categories.find(cat => cat.id === selectedCategory);
  const sounds = subSounds[selectedCategory];

  return (
    <div className="fixed top-20 left-6 z-40">
      <Card className="w-full max-w-md mx-auto bg-white rounded-2xl border border-gray-200 shadow-none">
        <CardHeader className="pb-4 px-6 pt-6">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBackClick}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-lg">{currentCategory?.emoji}</span>
              <CardTitle className="text-2xl font-bold text-gray-900 font-sans">
                {currentCategory?.label}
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
          <div className="grid grid-cols-2 gap-3">
            {sounds?.map((sound) => (
              <Card key={sound.id} className="bg-gray-50 border border-gray-100 rounded-xl p-4 shadow-none">
                <div className="flex flex-col items-center space-y-3">
                  <span className="text-xl">{sound.emoji}</span>
                  <span className="text-xs font-medium text-gray-800 text-center font-sans leading-tight">
                    {sound.label}
                  </span>
                  <div className="w-full px-1">
                    <Slider
                      value={[volumes[sound.id] || 0]}
                      onValueChange={(value) => handleVolumeChange(sound.id, value)}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SoundscapesPanel;
