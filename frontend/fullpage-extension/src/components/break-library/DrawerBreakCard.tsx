import { Play, Video, Volume2 } from 'lucide-react';
import { useState } from 'react';
import type { Break } from './types';
import { useLightDarkMode } from '../../context/light-dark-context';

// Helper: random gradient generator
const gradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
  'linear-gradient(135deg, #f953c6 0%, #b91d73 100%)',
  'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  'linear-gradient(135deg, #5f2c82 0%, #49a09d 100%)',
  'linear-gradient(135deg, #fc5c7d 0%, #6a82fb 100%)',
  'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
  'linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)',
  'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
];

function getRandomGradient(seed: string) {
  // Create a simple hash from the seed string for consistent randomization
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
}

interface BreakCardProps {
  card: Break;
  width?: string;
  onVideoClick?: (card: Break) => void;
  onAudioClick?: (card: Break) => void;
  expanded?: boolean;
  audioActive?: boolean;
}

export default function DrawerBreakCard({ card, width: passedWidth, onVideoClick, onAudioClick, expanded = false, audioActive = false }: BreakCardProps) {
  const { cardColor } = useLightDarkMode();
// Using different reliable placeholder images based on break type
  const getImageUrl = (breakType: string) => {
    switch (breakType) {
      case 'Mindfulness':
        return "https://source.unsplash.com/400x600/?meditation,mountain,nature";
      case 'Exercise':
        return "https://source.unsplash.com/400x600/?fitness,workout,gym";
      case 'Wellness':
        return "https://source.unsplash.com/400x600/?spa,wellness,relaxation";
      default:
        return "https://source.unsplash.com/400x600/?nature,peaceful";
    }
  };
  
  const getThemeGradient = (breakType: string) => {
    switch (breakType) {
      case 'Mindfulness':
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
      case 'Creative':
        return 'linear-gradient(135deg, #f953c6 0%, #b91d73 100%)';
      case 'Reset':
        return 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)';
      case 'Physical':
        return 'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)';
      default:
        return 'linear-gradient(135deg, #5f2c82 0%, #49a09d 100%)';
    }
  };
  
  // Construct the image URL as specified
  const constructedImageUrl = `${import.meta.env.VITE_MEDIA_URL}/Breakcard/${encodeURIComponent(card.title)}.jpg`;
  const fallbackImageUrl = getImageUrl(card.breakType);
  const gradient = getThemeGradient(card.breakType);

  // Track image load error
  const [imageError, setImageError] = useState(false);

  const imageUrl = !imageError ? constructedImageUrl : fallbackImageUrl;

  const handleBreakSelect = (breakItem: Break) => {
    console.log('Break selected:', breakItem);
  };

  const handleVideoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onVideoClick) {
      onVideoClick(card);
    } else {
      console.log('Video clicked');
    }
  };

  const handleAudioClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAudioClick) {
      onAudioClick(card);
    } else {
      console.log('Audio clicked');
    }
  };

  // Calculate height with adjusted aspect ratio - wider but shorter cards
  const height = passedWidth ? `calc(${passedWidth} * 1.08)` : '30rem';
  const width = passedWidth ? passedWidth : '20rem';

  return (
    <>
      <style>{`
        .drawer-break-card {
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
        }
        .drawer-break-card:hover {
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
        }
        .drawer-break-card-content {
          transform: translateY(60px);
          transition: transform 0.25s ease;
        }
        .drawer-break-card:hover .drawer-break-card-content, .drawer-break-card.expanded .drawer-break-card-content {
          transform: translateY(10px);
        }
        .drawer-break-card-buttons {
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .drawer-break-card:hover .drawer-break-card-buttons, .drawer-break-card.expanded .drawer-break-card-buttons {
          opacity: 1;
        }
        .drawer-break-card-description {
          opacity: 0;
          max-height: 0;
          overflow: hidden;
          transition: opacity 0.25s ease, max-height 0.25s ease;
        }
        .drawer-break-card:hover .drawer-break-card-description, .drawer-break-card.expanded .drawer-break-card-description {
          opacity: 1;
          max-height: 100px;
        }
        @keyframes strobe-border {
          0%, 100% { border-color: #6b7280; } /* dark grey (gray-500) */
          50% { border-color: #fff; } /* white */
        }
        .animate-strobe-border {
          animation: strobe-border 1.6s infinite cubic-bezier(.4,0,.2,1);
        }
      `}</style>
      
      <div 
        className={`drawer-break-card relative overflow-hidden cursor-pointer rounded-3xl border-2 ${audioActive ? 'animate-strobe-border' : 'border-transparent'}${expanded ? ' expanded' : ''}`}
        style={{ width, height }}
        onClick={() => handleBreakSelect(card)}
      >
        {/* Gradient background always rendered underneath */}
        <div className="absolute w-full h-full z-0" style={{ background: gradient }} />
        
        {/* Image background always rendered above gradient if available */}
        {imageUrl && (
          <div 
            className="absolute w-full h-full z-10"
            style={{
              backgroundImage: `url('${imageUrl}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }} 
            onError={() => setImageError(true)}
          />
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 z-15 bg-black/20" />
        
        {/* Break Type - top left */}
        <div className="absolute top-4 left-2 z-20">
          <div
            className="backdrop-blur-lg text-white rounded-full px-2 py-1 text-xs font-bold shadow-xl border border-white/20"
            style={{ backgroundColor: cardColor }}
          >
            {card?.breakType}
          </div>
        </div>
        
        {/* Duration badge - top right */}
        <div className="absolute top-4 right-2 z-20">
          <div
            className="backdrop-blur-lg text-white rounded-full px-2 py-1 text-xs font-bold shadow-xl border border-white/20"
            style={{ backgroundColor: cardColor }}
          >
            {card?.duration} min
          </div>
        </div>

        {/* Content area */}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <div className="px-0 pb-1 pt-20">
            {/* Text content */}
            <div className="drawer-break-card-content">
              <div className="bg-black/40 backdrop-blur-sm rounded-none px-2 pt-3 pb-2 border border-white/10">
                <h3 className="font-bold text-white text-lg w-full">
                  {card?.title}
                </h3>
                {card?.description && (
                  <p className="drawer-break-card-description text-white/90 text-sm leading-relaxed mt-1 w-full">
                    {card.description}
                  </p>
                )}
                
                {/* Buttons */}
                <div className="drawer-break-card-buttons flex justify-center gap-1 mt-3">
                  <button 
                    className="px-3 py-1.5 text-white rounded-lg flex items-center gap-1.5 text-xs font-semibold shadow-lg border border-white/10 hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: cardColor }}
                    onClick={handleVideoClick}
                  >
                    <Video size={14} /> VIDEO
                  </button>
                  <button 
                    className={`px-3 py-1.5 text-white rounded-lg flex items-center gap-1.5 text-xs font-semibold shadow-lg border-2 ${audioActive ? 'animate-strobe-border border-white/10' : 'border-white/10'} hover:opacity-90 transition-opacity`}
                    style={{ backgroundColor: cardColor }}
                    onClick={handleAudioClick}
                  >
                    <Volume2 size={14} /> AUDIO
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

