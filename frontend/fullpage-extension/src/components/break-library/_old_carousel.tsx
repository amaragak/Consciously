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