import { Play, Video, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { useLightDarkMode } from '../../context/light-dark-context';

// Mock Break interface
interface Break {
  breakId: string;
  title: string;
  duration: number;
  breakType: string;
  description?: string;
  image?: string; // Added image property
}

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
}

export default function ClaudeBreakCard({ card, width: passedWidth }: BreakCardProps) {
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
    console.log('Video clicked');
  };

  const handleAudioClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Audio clicked');
  };

  const height = passedWidth ? `calc(${passedWidth} * 1.54)` : '30rem';
  const width = passedWidth ? passedWidth : '20rem';

  return (
    <>
      <style>{`
        .break-card {
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
        }
        
        .break-card:hover {
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
        }
        
        .break-card-content {
          transform: translateY(60px);
          transition: transform 0.25s ease;
        }
        
        .break-card:hover .break-card-content {
          transform: translateY(10px);
        }
        
        .break-card-buttons {
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        
        .break-card:hover .break-card-buttons {
          opacity: 1;
        }
        
        .break-card-description {
          opacity: 0;
          max-height: 0;
          overflow: hidden;
          transition: opacity 0.25s ease, max-height 0.25s ease;
        }
        
        .break-card:hover .break-card-description {
          opacity: 1;
          max-height: 100px;
        }
      `}</style>
      
      <div 
        className="break-card relative overflow-hidden cursor-pointer rounded-3xl border border-white/10"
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
        <div className="absolute top-4 left-4 z-20">
          <div
            className="backdrop-blur-lg text-white rounded-full px-3 py-1.5 text-xs font-bold shadow-xl border border-white/20"
            style={{ backgroundColor: cardColor }}
          >
            {card?.breakType}
          </div>
        </div>
        
        {/* Duration badge - top right */}
        <div className="absolute top-4 right-4 z-20">
          <div
            className="backdrop-blur-lg text-white rounded-full px-3 py-1.5 text-xs font-bold shadow-xl border border-white/20"
            style={{ backgroundColor: cardColor }}
          >
            {card?.duration} min
          </div>
        </div>

        {/* Content area */}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          {/* <div className="bg-gradient-to-t from-black/90 via-black/70 to-transparent px-6 pb-6 pt-20"> */}
          <div className="px-6 pb-6 pt-20">
            {/* Text content */}
            <div className="break-card-content">
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/10 mb-4">
                <h3 className="font-bold text-white text-lg">
                  {card?.title}
                </h3>
                {card?.description && (
                  <p className="break-card-description text-white/90 text-sm leading-relaxed mt-1">
                    {card.description}
                  </p>
                )}
              </div>
              
              {/* Buttons */}
              <div className="break-card-buttons flex justify-center gap-3">
                <button 
                  className="px-4 py-2.5 text-white rounded-full flex items-center gap-2 text-sm font-semibold shadow-lg border border-white/20 hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: cardColor }}
                  onClick={handleVideoClick}
                >
                  <Video size={16} /> VIDEO
                </button>
                <button 
                  className="px-4 py-2.5 text-white rounded-full flex items-center gap-2 text-sm font-semibold shadow-lg border border-white/20 hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: cardColor }}
                  onClick={handleAudioClick}
                >
                  <Volume2 size={16} /> AUDIO
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Demo component
function BreakCardDemo() {
  const sampleCard: Break = {
    breakId: '1',
    title: 'Mountain Meditation',
    duration: 15,
    breakType: 'Mindfulness',
    description: 'A peaceful mountain meditation to clear your mind and find inner peace.',
    image: "https://source.unsplash.com/400x600/?meditation,mountain,nature" // Added image for demo
  };

  const sampleCard2: Break = {
    breakId: '2',
    title: 'Quick Energy Boost',
    duration: 5,
    breakType: 'Exercise',
    description: 'Get energized with this quick workout routine designed to boost your energy.',
    image: "https://source.unsplash.com/400x600/?fitness,workout,gym" // Added image for demo
  };

  const sampleCard3: Break = {
    breakId: '3',
    title: 'Deep Breathing',
    duration: 10,
    breakType: 'Wellness',
    description: 'Focus on your breath and relax with guided breathing exercises.',
    image: "https://source.unsplash.com/400x600/?spa,wellness,relaxation" // Added image for demo
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">Break Cards</h1>
        <div className="flex flex-wrap gap-8 justify-center">
          <ClaudeBreakCard card={sampleCard} />
          <ClaudeBreakCard card={sampleCard2} width="18rem" />
          <ClaudeBreakCard card={sampleCard3} width="22rem" />
        </div>
      </div>
    </div>
  );
}