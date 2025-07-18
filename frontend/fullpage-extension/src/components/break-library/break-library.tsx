import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Volume2, Video, Play, Pause } from 'lucide-react';
import { BreaksService } from '../../services/BreaksService';
import AudioPlayer from '../media-player/audio-player';
import VideoPlayer from '../media-player/video-player';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPlayerState, setPlayerType, setSelectedBreak } from '@/store/slices/breakSlice';
import { setCurrentPage, setShowBreakLibrary } from '@/store/slices/pageSlice';
import { setElapsedTime, setLastUpdatedAt, setStatus, setTotalDuration } from '@/store/slices/timerSlice';
import { Break } from './types';
import BreakCard from './BreakCard';

const BreakLibrary: React.FC<{}> = ({}) => {
  // Set currentIndex to 0 by default
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCardSelected, setIsCardSelected] = useState(false);
  const [selectedCardData, setSelectedCardData] = useState<any>(null);
  const [bottomCardsStartIndex, setBottomCardsStartIndex] = useState(0);
  const [showAudioPlayer, setShowAudioPlayer] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const dispatch = useAppDispatch();
  const showBreakLibrary = useAppSelector(state => state.page.showBreakLibrary);

  // New state for fetched breaks and filtering
  const [allBreaks, setAllBreaks] = useState<Break[]>([]);
  const [filteredBreaks, setFilteredBreaks] = useState<Break[]>([]);
  // Add filter bar state and logic
  const filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Mindfulness', value: 'Mindfulness' },
    { label: 'Creative', value: 'Creative' },
    { label: 'Reset', value: 'Reset' },
    { label: 'Physical', value: 'Physical' },
  ];

  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showBreakTimer, setShowBreakTimer] = useState(false);
  
  // Animation state for fade-in
  const [isVisible, setIsVisible] = useState(false);
  
  // Animation state for sliding
  const [slideDirection, setSlideDirection] = useState<'left' | 'right' | null>(null);
  const [isSliding, setIsSliding] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);

  // Filter options
  // Remove the entire filterOptions array and the filter section rendering (the div with filter buttons)

  // Track image load errors for each card
  const [imageErrorMap, setImageErrorMap] = useState<{ [key: string]: boolean }>({});

  // Trigger fade-in animation when component mounts
  useEffect(() => {
    if (showBreakLibrary) {
      // Small delay to ensure the component is rendered before starting animation
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [showBreakLibrary]);

  // Fetch breaks from backend
  useEffect(() => {
    const fetchBreaks = async () => {
      try {
        setLoading(true);
        const result = await BreaksService.getAllBreaks();
        if (result.success && result.data) {
          setAllBreaks(result.data);
          setFilteredBreaks(result.data);
        }
      } catch (error) {
        console.error('Error fetching breaks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBreaks();
  }, []);

  // When filter changes, reset currentIndex to 0
  useEffect(() => {
    if (selectedFilter === 'all') {
      setFilteredBreaks(allBreaks);
    } else {
      setFilteredBreaks(allBreaks.filter(b => b.breakType === selectedFilter));
    }
    setCurrentIndex(0); // Center card will be the first break
  }, [selectedFilter, allBreaks]);

  // Get 5 cards to display based on current center index
  const getVisibleCards = () => {
    const visible = [];
    for (let i = -2; i <= 2; i++) {
      const index = (currentIndex + i + filteredBreaks.length) % filteredBreaks.length;
      visible.push({
        ...filteredBreaks[index],
        originalIndex: index,
      });
    }
    return visible;
  };

  const handlePrevious = () => {
    if (isCardSelected) {
      setBottomCardsStartIndex((prev) => Math.max(0, prev - 1));
    } else {
      setSlideDirection('right');
      setIsSliding(true);
      setSlideProgress(0);
      
      // Animate the slide
      const animate = () => {
        setSlideProgress(prev => {
          const next = prev + 0.1;
          if (next >= 1) {
            setCurrentIndex((prev) => (prev - 1 + filteredBreaks.length) % filteredBreaks.length);
            setIsSliding(false);
            setSlideDirection(null);
            setSlideProgress(0);
            return 0;
          }
          requestAnimationFrame(animate);
          return next;
        });
      };
      requestAnimationFrame(animate);
    }
  };

  const handleNext = () => {
    if (isCardSelected) {
      setBottomCardsStartIndex((prev) => Math.min(filteredBreaks.length - 6, prev + 1));
    } else {
      setSlideDirection('left');
      setIsSliding(true);
      setSlideProgress(0);
      
      // Animate the slide
      const animate = () => {
        setSlideProgress(prev => {
          const next = prev + 0.1;
          if (next >= 1) {
            setCurrentIndex((prev) => (prev + 1) % filteredBreaks.length);
            setIsSliding(false);
            setSlideDirection(null);
            setSlideProgress(0);
            return 0;
          }
          requestAnimationFrame(animate);
          return next;
        });
      };
      requestAnimationFrame(animate);
    }
  };

  const handleCloseAudioPlayer = () => {
    setShowAudioPlayer(false);
    setIsPlaying(false);
  };

  const handleCloseVideoPlayer = () => {
    setShowVideoPlayer(false);
    setIsPlaying(false);
  };

  // Handle direct media playback from break library
  const handleDirectMediaPlay = (breakItem: Break, mediaType: 'audio' | 'video') => {
    // Record that a break was started directly (not through timer)
    console.log(`Direct ${mediaType} playback started for break:`, breakItem.title);
    
    // The actual stats recording will be handled by the audio/video player components
    // This is just for logging and any additional unified layout logic
  };

  // Show 6 cards at the bottom
  const getBottomCards = () => {
    return filteredBreaks.slice(bottomCardsStartIndex, bottomCardsStartIndex + 6);
  };


  const visibleCards = getVisibleCards();
  console.log(visibleCards);
  console.log(allBreaks);

  return (
    <div className={`w-full h-full flex flex-col items-center justify-center relative overflow-hidden transition-opacity duration-500 ease-in-out ${
      isVisible ? 'opacity-100' : 'opacity-0'
    }`}>
      {/* Show only audio or video player if active */}
      {showAudioPlayer ? (
        <div className="flex flex-col items-center justify-center w-full h-full relative">
          {/* X close button top right */}
          <button onClick={handleCloseAudioPlayer} className="absolute top-4 right-4 z-20 bg-black/60 hover:bg-black/80 text-white rounded-full p-2">
            <span className="text-xl font-bold">×</span>
          </button>
          <AudioPlayer 
            breakItem={{
              ...((selectedCardData || visibleCards[2]) ?? {}),
              audio_url: `${import.meta.env.VITE_MEDIA_URL}/audio/${encodeURIComponent((selectedCardData || visibleCards[2])?.title || '')}.mp3`
            }}
            onPlay={() => setIsPlaying(true)}
            onStop={handleCloseAudioPlayer}
            onMinimize={handleCloseAudioPlayer}
            isActuallyPlaying={isPlaying}
            onDirectMediaPlay={handleDirectMediaPlay}
          />
        </div>
      ) : showVideoPlayer ? (
        <div className="flex flex-col items-center justify-center w-full h-full relative">
          {/* X close button top right */}
          <button onClick={handleCloseVideoPlayer} className="absolute top-4 right-4 z-20 bg-black/60 hover:bg-black/80 text-white rounded-full p-2">
            <span className="text-xl font-bold">×</span>
          </button>
          <VideoPlayer 
            breakItem={{
              ...((selectedCardData || visibleCards[2]) ?? {}),
              video_url: `${import.meta.env.VITE_MEDIA_URL}/video/${encodeURIComponent((selectedCardData || visibleCards[2])?.title || '')}.mp4`
            }}
            onPlay={() => setIsPlaying(true)}
            onStop={handleCloseVideoPlayer}
            onMinimize={handleCloseVideoPlayer}
            isActuallyPlaying={isPlaying}
            onDirectMediaPlay={handleDirectMediaPlay}
          />
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="flex justify-center gap-2 mb-6 mt-4">
            {filterOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setSelectedFilter(option.value)}
                className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors duration-200 border shadow-sm
                  ${selectedFilter === option.value ? 'bg-blue-600 text-white border-blue-700' : 'bg-white text-gray-700 border-gray-300 hover:bg-blue-50'}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {/* Carousel of cards */}
          <div className="flex items-center justify-center gap-6 w-full">
            <button
              onClick={handlePrevious}
              className={`p-4 rounded-full transition-all duration-200 shadow-lg ${
                filteredBreaks.length === 0 || filteredBreaks.length < 3 ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
              disabled={filteredBreaks.length === 0 || filteredBreaks.length < 3}
            >
              <ChevronLeft size={32} />
            </button>
            <div className="flex gap-4 items-center justify-center">
              {visibleCards.map((card, index) => {
                return (
                  <BreakCard
                    key={card.breakId}
                    card={card}
                    cardNumber={index}
                    className={`w-52 h-80 rounded-2xl`}
                  />
                );
              })}
            </div>
            <button
              onClick={handleNext}
              className={`p-4 rounded-full transition-all duration-200 shadow-lg ${
                filteredBreaks.length === 0 || filteredBreaks.length < 3 ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
              disabled={filteredBreaks.length === 0 || filteredBreaks.length < 3}
            >
              <ChevronRight size={32} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default BreakLibrary;
