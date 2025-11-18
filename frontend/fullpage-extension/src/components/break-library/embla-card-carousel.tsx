import { ChevronLeft, ChevronRight } from 'lucide-react';
import ClaudeBreakCard from './ClaudeBreakCard';
import { Break } from './types';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback } from 'react';
import React from 'react';

interface CardCarouselProps {
  filteredBreaks: Break[];
  loading: boolean;
  numberOfCards: number;
  onVideoClick?: (card: Break) => void;
  onAudioClick?: (card: Break) => void;
  selectedAudioBreakId?: string;
}

export default function EmblaCardCarousel({
  filteredBreaks,
  loading,
  numberOfCards,
  onVideoClick,
  onAudioClick,
  selectedAudioBreakId,
}: CardCarouselProps) {

  const cardWidthRem = 14
  const spacerWidthRem = 1; // Spacer on each side (increased to prevent showing 5th card)
  // Carousel width = initial spacer + (card + spacer) * numberOfCards
  // This ensures exactly numberOfCards are visible with no partial 5th card
  const carouselMaxWidthRem = spacerWidthRem + (cardWidthRem + spacerWidthRem) * numberOfCards;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    slidesToScroll: numberOfCards,
    containScroll: 'trimSnaps',
    align: 'start',
    duration: 20, // Lower is faster (default is 25, min recommended is 20)
    loop: true, // Enable cyclic/looping carousel
  });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="flex items-center justify-center gap-6 w-full">
      <button
        onClick={scrollPrev}
        className={`p-4 rounded-full transition-all duration-200 shadow-lg ${
          filteredBreaks.length === 0 || filteredBreaks.length < 3 ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'
        }`}
        disabled={filteredBreaks.length === 0 || filteredBreaks.length < 3}
      >
        <ChevronLeft size={32} />
      </button>
      <div className="overflow-hidden w-full" style={{ maxWidth: `${carouselMaxWidthRem}rem` }} ref={emblaRef}>
        <div className="flex">
          {filteredBreaks.length > 0 ? (
            <>
              {/* Half spacer before first card */}
              <div style={{ width: `${spacerWidthRem}rem`, flexShrink: 0 }} />
              {filteredBreaks.map((card, index) => (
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
                  {/* Half spacer after each card */}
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
        className={`p-4 rounded-full transition-all duration-200 shadow-lg ${
          filteredBreaks.length === 0 || filteredBreaks.length < 3 ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-700'
        }`}
        disabled={filteredBreaks.length === 0 || filteredBreaks.length < 3}
      >
        <ChevronRight size={32} />
      </button>
    </div>
  );
}