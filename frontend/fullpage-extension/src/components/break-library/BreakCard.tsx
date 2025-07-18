import { Play, Video, Volume2 } from 'lucide-react';
import { Break } from './types';
import { setPlayerType, setSelectedBreak } from '@/store/slices/breakSlice';
import { setCurrentPage, setShowBreakLibrary } from '@/store/slices/pageSlice';
import { setElapsedTime, setLastUpdatedAt, setStatus, setTotalDuration } from '@/store/slices/timerSlice';
import { useAppDispatch } from '@/store/hooks';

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
function getRandomGradient() {
  return gradients[Math.floor(Math.random() * gradients.length)];
}

interface BreakCardProps {
  card: Break;
  cardNumber: number;
  className?: string;
}

export default function BreakCard({ card, cardNumber, className }: BreakCardProps) {
  const imageUrl = `${import.meta.env.VITE_MEDIA_URL}/Breakcard/${encodeURIComponent(card.title)}.jpg`;
  const gradient = getRandomGradient();
  const cardKey = card.breakId;
  const dispatch = useAppDispatch();

  const handleBreakSelect = (breakItem: Break) => {
    dispatch(setSelectedBreak(breakItem));
    dispatch(setShowBreakLibrary(false));
    dispatch(setCurrentPage('break'));
    dispatch(setTotalDuration(breakItem.duration * 60));
    dispatch(setElapsedTime(0));
    dispatch(setStatus('stopped'));
    dispatch(setLastUpdatedAt(Date.now()))
  };


  const handleVideoClick = () => {
    // setShowVideoPlayer(true);
    // setIsCardSelected(false); // Return to carousel view
    dispatch(setPlayerType('video'));
  };


  const handleAudioClick = () => {
    // setShowAudioPlayer(true);
    // setIsCardSelected(false); // Return to carousel view
    dispatch(setPlayerType('audio'))
  };

  console.log(card)

  return (
    <div
      className={`relative overflow-hidden cursor-pointer rounded-2xl shadow-xl ${className}`}
      style={{
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 10px 20px -5px rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* Gradient background always rendered underneath */}
      <div className="absolute w-full h-full z-0" style={{ background: gradient }} />
      {/* Image background always rendered above gradient */}
      <div className="absolute w-full h-full z-10" style={{
        backgroundImage: `url('${imageUrl}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }} />
      {/* Break Type - top left */}
      <div className="absolute top-2 left-2 z-20">
        <div className="bg-black/70 text-white rounded-full px-2 py-1 flex items-center justify-center text-xs font-bold shadow-lg">
          {card?.breakType}
        </div>
      </div>
      {/* Card content */}
      <div className="absolute left-0 right-0 flex flex-col items-center justify-end px-4 z-20 bottom-6">
        <div className="bg-black/40 backdrop-blur-md rounded-xl px-4 py-3 flex flex-col items-center w-full max-w-[90%] mb-3">
          <h3 className="font-semibold text-white text-center mb-2 text-lg">{card?.title}</h3>
          <p className="text-white text-sm px-2 text-center" style={{textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}>{card?.description}</p>
        </div>
        <div className="mb-4">
          <span className="inline-block bg-black/60 text-white rounded-full px-3 py-1 text-xs font-semibold shadow-md">{card?.duration} min</span>
        </div>
      </div>
      {/* Action buttons */}
      <div className="absolute left-0 right-0 bottom-4 flex justify-center gap-3 px-8 z-30">
        <button 
          className="px-3 py-2 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors flex items-center gap-2 text-sm font-semibold shadow-md"
          onClick={handleVideoClick}
        >
          <Video size={16} /> VIDEO
        </button>
        <button 
          className="px-3 py-2 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors flex items-center gap-2 text-sm font-semibold shadow-md"
          onClick={handleAudioClick}
        >
          <Volume2 size={16} /> AUDIO
        </button>
        <button
          className="px-3 py-2 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors flex items-center gap-2 text-sm font-semibold shadow-md"
          onClick={() => handleBreakSelect(card)}
        >
          <Play size={16} /> TIMER
        </button>
      </div>
    </div>
  );
}
