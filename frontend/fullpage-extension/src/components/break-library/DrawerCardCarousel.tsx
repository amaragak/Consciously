import { ChevronLeft, ChevronRight } from 'lucide-react';
import ClaudeBreakCard from './ClaudeBreakCard';
import { Break } from './types';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback } from 'react';
import React from 'react';

interface DrawerCardCarouselProps {
  filteredBreaks: Break[];
  loading: boolean;
  numberOfCards: number;
  onVideoClick?: (card: Break) => void;
  onAudioClick?: (card: Break) => void;
  selectedAudioBreakId?: string;
}

export default function DrawerCardCarousel({
  filteredBreaks,
  loading,
  numberOfCards,
  onVideoClick,
  onAudioClick,
  selectedAudioBreakId,
}: DrawerCardCarouselProps) {
  // Smaller cards for drawer - 10rem instead of 14rem
  const cardWidthRem = 10;
  const spacerWidthRem = 0.75;
  // Carousel width = initial spacer + (card + spacer) * numberOfCards
  const carouselMaxWidthRem = spacerWidthRem + (cardWidthRem + spacerWidthRem) * numberOfCards;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    slidesToScroll: numberOfCards,
    containScroll: 'trimSnaps',
    align: 'start',
    duration: 20,
    loop: true,
  });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="flex items-center justify-center gap-4 w-full">
      <button
        onClick={scrollPrev}
        className={`p-3 rounded-full transition-all duration-200 shadow-lg ${
          filteredBreaks.length === 0 || filteredBreaks.length < numberOfCards ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'
        }`}
        disabled={filteredBreaks.length === 0 || filteredBreaks.length < numberOfCards}
      >
        <ChevronLeft size={24} />
      </button>
      <div className="overflow-hidden w-full" style={{ maxWidth: `${carouselMaxWidthRem}rem` }} ref={emblaRef}>
        <div className="flex">
          {filteredBreaks.length > 0 ? (
            <>
              {/* Spacer before first card */}
              <div style={{ width: `${spacerWidthRem}rem`, flexShrink: 0 }} />
              {filteredBreaks.map((card) => (
                <React.Fragment key={card.breakId}>
                  <div
                    className="flex-shrink-0"
                    style={{ width: `${cardWidthRem}rem` }}
                  >
                    <ClaudeBreakCard
                      card={card}
                      width={`${cardWidthRem}rem`}
                      onVideoClick={onVideoClick}
                      onAudioClick={onAudioClick}
                      expanded={selectedAudioBreakId === card.breakId}
                      audioActive={selectedAudioBreakId === card.breakId}
                    />
                  </div>
                  {/* Spacer after each card */}
                  <div style={{ width: `${spacerWidthRem}rem`, flexShrink: 0 }} />
                </React.Fragment>
              ))}
            </>
          ) : (
            <div className="text-white text-center w-full">
              {loading ? 'Loading breaks...' : 'No breaks available'}
            </div>
          )}
        </div>
      </div>
      <button
        onClick={scrollNext}
        className={`p-3 rounded-full transition-all duration-200 shadow-lg ${
          filteredBreaks.length === 0 || filteredBreaks.length < numberOfCards ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'
        }`}
        disabled={filteredBreaks.length === 0 || filteredBreaks.length < numberOfCards}
      >
        <ChevronRight size={24} />
      </button>
    </div>
  );
}

