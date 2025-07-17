import React, { useState } from 'react';
import { Menu } from '../ui/menu';
import SoundscapesMenu from './soundscapes-menu';
import { useSoundscape } from '@/hooks/useSoundscape';
import NewSoundscapesMenu from './new-sounds-menu';
import { Music, Brain, Flower2, Flame, Volume2, Leaf, Waves, Music2, Disc3, LucideIcon } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';

interface SoundscapesPopupProps {
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function SoundscapesPopup({
  buttonRef,
}: SoundscapesPopupProps) {
  const soundscape = useSoundscape();
  const [activeCategory, setActiveCategory] = useState('original');
  const { textColor } = useLightDarkMode();

  // Create the category buttons for subMenuButtons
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

  const MenuButton = ({ id, icon: Icon, label, isActive, onClick }: {
    id: string;
    icon: LucideIcon;
    label: string;
    isActive: boolean;
    onClick: (id: string) => void;
  }) => (
    <div className="relative group">
      <button
        onClick={() => onClick(id)}
        className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
          isActive 
            ? 'bg-teal-500 text-white' 
            : 'hover:bg-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        <Icon size={14} style={{ color: textColor }} />
      </button>
      
      {/* Tooltip */}
      <div className="absolute left-10 top-1/2 -translate-y-1/2 bg-slate-800 dark:bg-slate-700 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
        {label}
        <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 bg-slate-800 dark:bg-slate-700 rotate-45"></div>
      </div>
    </div>
  );

  const subMenuButtons = categories.map(category => (
    <MenuButton
      key={category.id}
      id={category.id}
      icon={category.icon}
      label={category.name}
      isActive={activeCategory === category.id}
      onClick={(id) => setActiveCategory(id)}
    />
  ));

  return (
    <Menu
      id="soundscapes"
      title="Ambient Sounds"
      content={
        <NewSoundscapesMenu activeCategory={activeCategory} />
      }
      position="bottom-left"
      buttonRef={buttonRef}
      customWidth="480px"
      customHeight="420px"
      subMenuButtons={subMenuButtons}
    />
  );
} 