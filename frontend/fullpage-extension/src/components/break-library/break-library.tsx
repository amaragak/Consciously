import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Volume2, Video, Play, Pause } from 'lucide-react';
import { BreaksService } from '../../services/BreaksService';
import AudioPlayer from '../media-player/audio-player';
import VideoPlayer from '../media-player/video-player-1';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPlayerState, setPlayerType, setSelectedBreak } from '@/store/slices/breakSlice';
import { setCurrentPage, setShowBreakLibrary } from '@/store/slices/pageSlice';
import { setElapsedTime, setLastUpdatedAt, setStatus, setTotalDuration } from '@/store/slices/timerSlice';
import BreakCard from './BreakCard';
import { Break } from './types';
import { useLightDarkMode } from '../../context/light-dark-context';
import CardCarousel from './card-carousel';
import EmblaCardCarousel from './embla-card-carousel';
import AudioStrip from '../media-player/audio-strip';

const BreakLibrary: React.FC<{}> = ({}) => {
  // Set currentIndex to 0 by default
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCardSelected, setIsCardSelected] = useState(false);
  const [selectedCardData, setSelectedCardData] = useState<any>(null);
  const [selectedAudioBreak, setSelectedAudioBreak] = useState<Break | null>(null);
  const [bottomCardsStartIndex, setBottomCardsStartIndex] = useState(0);
  // const [showAudioPlayer, setShowAudioPlayer] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const dispatch = useAppDispatch();
  const showBreakLibrary = useAppSelector(state => state.page.showBreakLibrary);
  const [audioStripShouldRender, setAudioStripShouldRender] = useState(true);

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

  // Get 4 cards to display based on current center index
  const getVisibleCards = () => {
    if (filteredBreaks.length === 0) {
      return [];
    }
    const visible = [];
    for (let i = -1; i <= 2; i++) {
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

  // const handleCloseAudioPlayer = () => {
  //   setShowAudioPlayer(false);
  //   setIsPlaying(false);
  // };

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

  // Add this handler in BreakLibrary
  const handleVideoClick = (card: Break) => {
    // If audio strip is open, fade it out first
    if (selectedAudioBreak) {
      setAudioStripShouldRender(false);
      setTimeout(() => {
        setSelectedAudioBreak(null);
        setAudioStripShouldRender(true);
        setSelectedCardData(card);
        setShowVideoPlayer(true);
      }, 200);
    } else {
      setSelectedCardData(card);
      setShowVideoPlayer(true);
    }
  };

  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [wrapperSize, setWrapperSize] = useState<{ width: number; height: number } | null>(null);
  const [hasMeasured, setHasMeasured] = useState(false);
  const [enableTransition, setEnableTransition] = useState(false);
  const [librarySize, setLibrarySize] = useState<{ width: number; height: number } | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [titleHeight, setTitleHeight] = useState(0);
  const [transitionDone, setTransitionDone] = useState(false);

  // Reset transitionDone when video player is shown
  useEffect(() => {
    if (showVideoPlayer) setTransitionDone(false);
  }, [showVideoPlayer]);

  // Measure the title line height when showing the video player
  useEffect(() => {
    if (showVideoPlayer && titleRef.current) {
      setTitleHeight(titleRef.current.offsetHeight);
    }
  }, [showVideoPlayer, selectedCardData]);

  // Measure child size and animate wrapper
  useEffect(() => {
    if (contentRef.current) {
      const rect = contentRef.current.getBoundingClientRect();
      let width = rect.width;
      let height = rect.height;
      const PAD_X = 16; // px, p-4 left/right
      const PAD_TOP = 16; // px, p-4 top
      const PAD_BOTTOM = 32; // px, pb-8 bottom

      if (!showVideoPlayer) {
        width += PAD_X * 2;
        height += PAD_TOP + PAD_BOTTOM;
        setLibrarySize({ width, height });
        setWrapperSize({ width, height });
      } else if (librarySize) {
        // Set width to fit a 16:9 video plus the title line
        const contentHeight = librarySize.height - titleHeight;
        const videoWidth = Math.round(contentHeight * 16 / 9) - 167;
        setWrapperSize({ width: videoWidth, height: librarySize.height });
      } else {
        setWrapperSize({ width, height });
      }
      setHasMeasured(true);
    }
  }, [showVideoPlayer, filteredBreaks.length, librarySize, titleHeight]);

  // After the first measurement and paint, enable transition for future changes
  useEffect(() => {
    if (hasMeasured && !enableTransition) {
      const id = requestAnimationFrame(() => setEnableTransition(true));
      return () => cancelAnimationFrame(id);
    }
  }, [hasMeasured, enableTransition]);

  const visibleCards = getVisibleCards();
  console.log(visibleCards);
  console.log(allBreaks);

  return (
    <>
      <div className={`w-full h-full flex flex-col items-center justify-center relative overflow-hidden transition-opacity duration-500 ease-in-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}>
        <div
          ref={wrapperRef}
          className={`rounded-2xl mx-auto${enableTransition ? ' transition-all duration-500' : ''}`}
          onTransitionEnd={e => {
            if (e.target === wrapperRef.current && (showVideoPlayer)) setTransitionDone(true);
          }}
          style={{
            backgroundColor: useLightDarkMode().cardColor,
            borderColor: useLightDarkMode().borderColor,
            ...(hasMeasured && wrapperSize ? {
              width: `${wrapperSize.width}px`,
              height: `${wrapperSize.height}px`,
              transition: enableTransition ? 'width 0.5s, height 0.5s' : 'none',
            } : {}),
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: (showVideoPlayer) ? 'flex-start' : 'center',
          }}
        >
          {/* Show only audio or video player if active */}
          <div ref={contentRef} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: (showVideoPlayer) ? 'flex-start' : 'center' }}>
            {/* Title line for measuring height */}
            {showVideoPlayer && (
              <div ref={titleRef} style={{ position: 'absolute', visibility: 'hidden', height: 'auto', whiteSpace: 'nowrap' }}>
                <h1 className="text-2xl font-bold">{selectedCardData?.title || ''}</h1>
              </div>
            )}
          {showVideoPlayer ? (
            <div className="flex flex-col w-full h-full relative">
              <VideoPlayer 
                showDescription={transitionDone}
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
              {/* Filter Bar with Switch to Timer button */}
              <div className="relative flex items-center justify-center mb-6 w-full">
                {/* Centered category selectors */}
                <div 
                  className="flex rounded-full shadow-sm border overflow-hidden mx-auto"
                  style={{ 
                    backgroundColor: useLightDarkMode().subCardColor,
                    borderColor: useLightDarkMode().borderColor,
                    '--hover-color': useLightDarkMode().subCardHover,
                  } as React.CSSProperties}
                >
                  {filterOptions.map((option, index) => (
                    <div key={option.value} className="flex">
                      <button
                        onClick={() => setSelectedFilter(option.value)}
                        className={`px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                          selectedFilter === option.value 
                            ? 'bg-[var(--hover-color)]' 
                            : 'hover:bg-[var(--hover-color)]'
                        }`}
                        style={{
                          color: useLightDarkMode().textColor,
                        }}
                      >
                        {option.label}
                      </button>
                      {index < filterOptions.length - 1 && (
                        <div 
                          className="w-px" 
                          style={{ backgroundColor: useLightDarkMode().borderColor }}
                        ></div>
                      )}
                    </div>
                  ))}
                </div>
                {/* Switch to Timer button, top right */}
                <button
                  onClick={() => dispatch(setShowBreakLibrary(false))}
                  className="absolute right-0 px-5 py-2 bg-white/20 rounded-full text-white font-semibold shadow-lg hover:bg-white/30 transition-all border border-white/20"
                  style={{ top: 0 }}
                >
                  Switch to Timer
                </button>
              </div>
              {/* Carousel of cards */}
              <EmblaCardCarousel
                filteredBreaks={filteredBreaks}
                loading={loading}
                numberOfCards={4}
                onVideoClick={handleVideoClick}
                onAudioClick={(breakItem) => {
                  if (selectedAudioBreak && selectedAudioBreak.breakId === breakItem.breakId) {
                    setSelectedAudioBreak(null);
                  } else {
                    setSelectedAudioBreak(breakItem);
                    setIsPlaying(true);
                  }
                }}
                selectedAudioBreakId={selectedAudioBreak?.breakId}
              />
            </>
          )}
          </div>
        </div>
      </div>
      {selectedAudioBreak && audioStripShouldRender && (
        <AudioStrip
          breakItem={selectedAudioBreak}
          onPlay={() => setIsPlaying(true)}
          onStop={() => setSelectedAudioBreak(null)}
          isActuallyPlaying={isPlaying}
          onRequestClose={() => {
            setSelectedAudioBreak(null);
            setAudioStripShouldRender(true);
          }}
        />
      )}
    </>
  );
};

export default BreakLibrary;
