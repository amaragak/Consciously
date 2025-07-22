import { ChevronLeft, ChevronRight } from 'lucide-react';
import BreakCard from './BreakCard';
import { Break } from './types';
import { useState } from 'react';
import ClaudeBreakCard from './ClaudeBreakCard';

interface CardCarouselProps {
  filteredBreaks: Break[];
  loading: boolean;
  handlePrevious: () => void;
  handleNext: () => void;
  numberOfCards: number;
  currentIndex: number;
}

export default function CardCarousel({
  filteredBreaks,
  loading,
  handlePrevious,
  handleNext,
  numberOfCards,
  currentIndex,
}: CardCarouselProps) {
  const getVisibleCards = () => {
    if (filteredBreaks.length === 0) {
      return [];
    }
    const visible = [];
    const half = Math.floor(numberOfCards / 2);
    for (let i = -half; i < numberOfCards - half; i++) {
      const index = (currentIndex + i + filteredBreaks.length) % filteredBreaks.length;
      visible.push({
        ...filteredBreaks[index],
        originalIndex: index,
      });
    }
    return visible;
  };

  const visibleCards = getVisibleCards();

  return (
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
        {visibleCards.length > 0 ? (
          visibleCards.map((card, index) => (
            // <BreakCard
            //   key={card.breakId}
            //   card={card}
            //   // cardNumber={index}
            //   // className={`w-52 h-80`}
            //   // className='w-80 h-[30rem]'
            //   width={'12rem'}
            // />
            <ClaudeBreakCard
              key={card.breakId}
              card={card}
              width={'14rem'}
            />
          ))
        ) : (
          <div className="text-white text-center">
            {loading ? 'Loading breaks...' : 'No breaks available'}
          </div>
        )}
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
  );
}