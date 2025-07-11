import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Volume2, Video, Play, Pause } from 'lucide-react';
import { BreaksService } from '../../services/BreaksService';
import AudioPlayer from '../media-player/audio-player';
import VideoPlayer from '../media-player/video-player';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPlayerState, setPlayerType, setSelectedBreak } from '@/store/slices/breakSlice';
import { setCurrentPage, setShowBreakLibrary } from '@/store/slices/pageSlice';
import { setElapsedTime, setLastUpdatedAt, setStatus, setTotalDuration } from '@/store/slices/timerSlice';

// Use the BreakActivity interface from the service
export type Break = {
  breakId: string;
  title: string;
  description: string;
  duration: number; // in minutes
  breakType: 'Mindfulness' | 'Creative' | 'Reset' | 'Physical';
  category?: string;
};

interface BreakLibraryProps {
  // isOpen?: boolean;
  // onToggle?: () => void;
  // onBreakSelect?: (breakItem: Break) => void;
  // selectedBreak?: Break | null;
  // shouldCollapse?: boolean;
  // onDirectMediaPlay?: (breakItem: Break, mediaType: 'audio' | 'video') => void;
  // breakGoal?: number; // Break goal in minutes
}

const BreakLibrary: React.FC<BreakLibraryProps> = ({
  // isOpen = true,
  // onToggle,
  // onBreakSelect,
  // selectedBreak,
  // shouldCollapse = false,
  // onDirectMediaPlay,
  // breakGoal = 90 // Default to 90 minutes if not provided
}) => {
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

  // const handleCloseBreakLibrary = () => {
  //   setShowBreakLibrary(false);
  //   setShowTimer(true);
  // };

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

  // const handleCardClick = (card: Break) => {
  //   setSelectedCardData(card);
  //   setIsCardSelected(true);
  // };

  // const handleBackToCarousel = () => {
  //   setIsCardSelected(false);
  //   setSelectedCardData(null);
  //   setShowBreakTimer(false); // Reset break timer state
  // };

  const handleVideoClick = () => {
    // setShowVideoPlayer(true);
    setIsCardSelected(false); // Return to carousel view
    dispatch(setPlayerType('video'));
  };

  const handleAudioClick = () => {
    // setShowAudioPlayer(true);
    setIsCardSelected(false); // Return to carousel view
    dispatch(setPlayerType('audio'))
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

  const handleBreakSelect = (breakItem: Break) => {
    // setSelectedBreak(breakItem);
    // setShowBreakLibrary(false);
    // setShowTimer(true);
    // setMode("BREAK");
    // // Use the selected break's duration (in minutes) for the timer
    // setTime(breakItem.duration * 60);
    // setInitialTime(breakItem.duration * 60);
    // setStartTime(Date.now());
    
    dispatch(setSelectedBreak(breakItem));
    dispatch(setShowBreakLibrary(false));
    dispatch(setCurrentPage('break'));
    // dispatch(setBreakTimer({
    //   totalDuration: breakItem.duration * 60,
    //   timeElapsed: 0,
    //   startTime: Date.now()
    // }))

    dispatch(setTotalDuration(breakItem.duration * 60));
    dispatch(setElapsedTime(0));
    dispatch(setStatus('stopped'));
    dispatch(setLastUpdatedAt(Date.now()))
  };

  // Show 6 cards at the bottom
  const getBottomCards = () => {
    return filteredBreaks.slice(bottomCardsStartIndex, bottomCardsStartIndex + 6);
  };

  const visibleCards = getVisibleCards();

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
                let cardClasses = '';
                let containerClasses = 'flex items-center';
                if (index === 0 || index === 1 || index === 3 || index === 4) {
                  cardClasses = 'w-52 h-80 rounded-2xl';
                } else {
                  cardClasses = 'w-80 h-[30rem] rounded-2xl';
                }
                const isCenter = index === 2;
                const imageUrl = `${import.meta.env.VITE_MEDIA_URL}/Breakcard/${encodeURIComponent(card.title)}.jpg`;

                return (
                  <div key={`${card.originalIndex}-${index}`} className={containerClasses}>
                    <div
                      className={`relative overflow-hidden cursor-pointer transition-all duration-500 ease-in-out ${cardClasses} ${
                        isCenter
                          ? 'shadow-2xl'
                          : 'shadow-xl'
                      }`}
                      style={{
                        backgroundImage: `url('${imageUrl}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                        boxShadow: isCenter 
                          ? '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 10px 20px -5px rgba(0, 0, 0, 0.3)'
                          : '0 20px 40px -8px rgba(0, 0, 0, 0.4), 0 8px 16px -4px rgba(0, 0, 0, 0.3)',
                        transform: (() => {
                          if (!isSliding) return 'translateX(0px) scale(1)';
                          
                          const translateX = slideDirection === 'left' ? -slideProgress * 100 : slideProgress * 100;
                          let scale = 1;
                          
                          if (isCenter) {
                            // Center card shrinks as it slides out
                            scale = 1 - slideProgress * 0.3;
                          } else {
                            // Side cards grow as they slide to center
                            scale = 0.65 + slideProgress * 0.35;
                          }
                          
                          return `translateX(${translateX}px) scale(${scale})`;
                        })()
                      }}
                    >
                      {/* Blur overlay for side cards */}
                      {index !== 2 && (
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-0"></div>
                      )}
                      {/* Break Type - moved to top left corner */}
                      <div className="absolute top-2 left-2 z-10">
                        <div className="bg-black/70 text-white rounded-full px-2 py-1 flex items-center justify-center text-xs font-bold shadow-lg">
                          {card?.breakType}
                        </div>
                      </div>
                      {/* Card Number */}
                      <div className="absolute top-2 right-2 z-10">
                        <div className="bg-black/70 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg">
                          {card.originalIndex + 1}
                        </div>
                      </div>
                      {/* Card content - adjusted positioning for side cards vs center card */}
                      <div className={`absolute left-0 right-0 flex flex-col items-center justify-end px-4 z-10 ${
                        isCenter ? 'bottom-20' : 'bottom-6'
                      }`}>
                        {/* Blurry box for title and description */}
                        <div className="bg-black/40 backdrop-blur-md rounded-xl px-4 py-3 flex flex-col items-center w-full max-w-[90%] mb-3">
                          <h3 className={`font-semibold text-white text-center mb-2 ${index === 2 ? 'text-2xl' : index === 1 || index === 3 ? 'text-xl' : 'text-lg'}`}>{card?.title}</h3>
                          {index === 2 && (
                            <p className="text-white text-sm px-2 text-center" style={{textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}>{card?.description}</p>
                          )}
                        </div>
                        {/* Duration badge */}
                        <div className="mb-4">
                          <span className="inline-block bg-black/60 text-white rounded-full px-3 py-1 text-xs font-semibold shadow-md">{card?.duration} min</span>
                        </div>
                      </div>
                      {/* Action buttons only for center card, styled as in screenshot */}
                      {isCenter && (
                        <div className="absolute left-0 right-0 bottom-4 flex justify-center gap-3 px-8 z-20">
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
                      )}
                    </div>
                  </div>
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
