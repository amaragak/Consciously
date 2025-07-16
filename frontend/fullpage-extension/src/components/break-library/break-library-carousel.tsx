import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';

interface Card {
  id: number;
  title: string;
  content: string;
  image: string;
}

const SAMPLE_CARDS: Card[] = [
  { id: 1, title: 'Scenic Mountains', content: 'Beautiful mountain landscape', image: 'https://picsum.photos/400/300?random=1' },
  { id: 2, title: 'Ocean Waves', content: 'Relaxing ocean scenery', image: 'https://picsum.photos/400/300?random=2' },
  { id: 3, title: 'Forest Trail', content: 'Peaceful forest path', image: 'https://picsum.photos/400/300?random=3' },
  { id: 4, title: 'City Lights', content: 'Urban night skyline', image: 'https://picsum.photos/400/300?random=4' },
  { id: 5, title: 'Desert Sunset', content: 'Golden desert landscape', image: 'https://picsum.photos/400/300?random=5' },
  { id: 6, title: 'Lake Reflection', content: 'Serene lake view', image: 'https://picsum.photos/400/300?random=6' },
  { id: 7, title: 'Snow Peaks', content: 'Winter mountain scene', image: 'https://picsum.photos/400/300?random=7' },
  { id: 8, title: 'Tropical Beach', content: 'Paradise beach setting', image: 'https://picsum.photos/400/300?random=8' },
];

const Carousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(2);
  const [lastIndex, setLastIndex] = useState(2);
  
  const cardWidth = 192;
  const cardHeight = 256;
  const centerScale = 1.2;
  const cardGap = 20;
  
  // Calculate the 5 visible positions
  const positions = [-2, -1, 0, 1, 2];
  const positionPixels = {
    [-2]: -(((cardWidth * centerScale) / 2) + cardGap + cardWidth + cardGap + (cardWidth / 2)),
    [-1]: -(((cardWidth * centerScale) / 2) + cardGap + (cardWidth / 2)),
    [0]: 0,
    [1]: ((cardWidth * centerScale) / 2) + cardGap + (cardWidth / 2),
    [2]: ((cardWidth * centerScale) / 2) + cardGap + cardWidth + cardGap + (cardWidth / 2)
  };
  
  // Get which cards should be in which positions
  const getVisibleCards = () => {
    const visible: {[key: number]: number} = {};
    positions.forEach((pos) => {
      const cardIndex = (currentIndex + pos + SAMPLE_CARDS.length) % SAMPLE_CARDS.length;
      visible[cardIndex] = pos;
    });
    return visible;
  };
  
  const visibleCards = getVisibleCards();
  
  const nextSlide = () => {
    setLastIndex(currentIndex);
    setCurrentIndex((prev) => (prev + 1) % SAMPLE_CARDS.length);
  };
  
  const prevSlide = () => {
    setLastIndex(currentIndex);
    setCurrentIndex((prev) => (prev - 1 + SAMPLE_CARDS.length) % SAMPLE_CARDS.length);
  };
  
  const handleCardClick = (index: number) => {
    setLastIndex(currentIndex);
    setCurrentIndex(index);
  };

  return (
    <div className="relative w-full">
      <div className="relative w-full overflow-hidden" style={{ height: `${cardHeight * centerScale}px` }}>
        {SAMPLE_CARDS.map((card, index) => {
          const position = visibleCards[index];
          const isVisible = position !== undefined;
          
          if (!isVisible) {
            // Determine which edge this card should appear at based on navigation direction
            const movingForward = currentIndex > lastIndex || (currentIndex === 0 && lastIndex === SAMPLE_CARDS.length - 1);
            const movingBackward = currentIndex < lastIndex || (currentIndex === SAMPLE_CARDS.length - 1 && lastIndex === 0);
            
            let hiddenPosition;
            if (movingForward) {
              hiddenPosition = positionPixels[2]; // Enter from right
            } else if (movingBackward) {
              hiddenPosition = positionPixels[-2]; // Enter from left
            } else {
              hiddenPosition = positionPixels[2]; // Default to right
            }
            
            return (
              <div
                key={card.id}
                className="absolute rounded-xl shadow-lg cursor-pointer overflow-hidden bg-gray-900"
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  top: '50%',
                  left: '50%',
                  transform: `translateX(calc(-50% + ${hiddenPosition}px)) translateY(-50%)`,
                  zIndex: -5,
                  opacity: 0,
                  transition: 'opacity 0.45s cubic-bezier(0.25, 0.1, 0.25, 1) 0.3s', // ONLY opacity, NO transform
                  pointerEvents: 'none'
                }}
                onClick={() => handleCardClick(index)}
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${card.image})` }}
                >
                  <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                </div>
                
                <div className="relative z-10 p-4 h-full flex flex-col">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2 text-white drop-shadow-lg">#{index + 1} - {card.title}</h3>
                    <p className="text-center text-sm text-gray-200 drop-shadow">{card.content}</p>
                  </div>
                  
                  <div className="flex justify-center">
                    <button 
                      className="bg-white bg-opacity-20 hover:bg-opacity-30 backdrop-blur-sm rounded-full p-3 transition-all duration-200 hover:scale-110"
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log(`Playing ${card.title}`);
                      }}
                    >
                      <Play className="w-6 h-6 text-white fill-white" />
                    </button>
                  </div>
                </div>
              </div>
            );
          }
          
          const scale = position === 0 ? centerScale : 1;
          const zIndex = position === 0 ? 10 : Math.abs(position) === 1 ? 5 : 1;
          
          return (
            <div
              key={card.id}
              className="absolute rounded-xl shadow-lg cursor-pointer overflow-hidden bg-gray-900"
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                top: '50%',
                left: '50%',
                transform: `translateX(calc(-50% + ${positionPixels[position]}px)) translateY(-50%) scale(${scale})`,
                zIndex,
                opacity: 1,
                transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
              }}
              onClick={() => handleCardClick(index)}
            >
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${card.image})` }}
              >
                <div className="absolute inset-0 bg-black bg-opacity-40"></div>
              </div>
              
              <div className="relative z-10 p-4 h-full flex flex-col">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2 text-white drop-shadow-lg">#{index + 1} - {card.title}</h3>
                  <p className="text-center text-sm text-gray-200 drop-shadow">{card.content}</p>
                </div>
                
                <div className="flex justify-center">
                  <button 
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 backdrop-blur-sm rounded-full p-3 transition-all duration-200 hover:scale-110"
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log(`Playing ${card.title}`);
                    }}
                  >
                    <Play className="w-6 h-6 text-white fill-white" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        
        <button
          onClick={prevSlide}
          className="absolute left-8 top-1/2 transform -translate-y-1/2 z-20 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-3 shadow-lg transition-all duration-300 hover:scale-110"
        >
          <ChevronLeft className="w-6 h-6 text-gray-800" />
        </button>
        
        <button
          onClick={nextSlide}
          className="absolute right-8 top-1/2 transform -translate-y-1/2 z-20 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-3 shadow-lg transition-all duration-300 hover:scale-110"
        >
          <ChevronRight className="w-6 h-6 text-gray-800" />
        </button>
      </div>
      
      <div className="flex justify-center space-x-2 mt-4">
        {SAMPLE_CARDS.map((_, index) => (
          <button
            key={index}
            onClick={() => handleCardClick(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentIndex 
                ? 'bg-white scale-125' 
                : 'bg-white bg-opacity-50 hover:bg-opacity-75'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Carousel;