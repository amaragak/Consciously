import React, { useState } from 'react';
import { Volume2, Play, Pause, Square } from 'lucide-react';

export default function MindfulnessPlayer() {
  const [volume, setVolume] = useState(75);
  const [progress, setProgress] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  return (
    <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-lg p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 font-sans">
          Mindfulness
        </h1>
        <p className="text-gray-600 text-base font-sans">
          Follow along with the guided video
        </p>
      </div>

      {/* Video Player Area */}
      <div className="bg-gray-100 rounded-2xl aspect-video mb-6 flex items-center justify-center relative overflow-hidden">
        {/* Play Button */}
        <button className="bg-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow duration-200 group">
          <Play className="w-6 h-6 text-gray-700 ml-1 group-hover:text-gray-900 transition-colors" fill="currentColor" />
        </button>
      </div>
      {/* Progress Bar with Time Labels */}
      <div className="flex items-center space-x-3 mb-8">
        <div className="relative">
          <button 
            onClick={() => setShowVolumeSlider(!showVolumeSlider)}
            className="p-1 rounded hover:bg-gray-100 transition-colors"
          >
            <Volume2 className="w-5 h-5 text-gray-600" />
          </button>
          
          {/* Vertical Volume Slider */}
          {showVolumeSlider && (
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white rounded-full shadow-lg px-3 py-4 z-10 w-12">
              <div className="h-20 flex flex-col items-center justify-end relative">
                <div className="w-1 h-full bg-gray-200 rounded-full relative">
                  <div 
                    className="w-1 bg-black rounded-full absolute bottom-0 transition-all duration-150"
                    style={{ height: `${volume}%` }}
                  ></div>
                  <div 
                    className="w-3 h-3 bg-black rounded-full absolute left-1/2 transform -translate-x-1/2 cursor-pointer transition-all duration-150"
                    style={{ bottom: `calc(${volume}% - 6px)` }}
                  ></div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                                     value={100 - volume}
                   onChange={(e) => setVolume(100 - parseInt(e.target.value))}
                   className="absolute w-full h-full opacity-0 cursor-pointer transform rotate-180"
                   style={{ 
                     writingMode: 'bt-lr' as any,
                     WebkitAppearance: 'slider-vertical'
                   }}
                />
              </div>
              <div className="text-xs text-gray-600 text-center mt-2 font-mono">{volume}</div>
            </div>
          )}
        </div>
        <span className="text-sm text-gray-600 font-mono leading-none">0:50</span>
        <div className="flex-1 flex items-center">
          <input
            type="range"
            min="0"
            max="300"
            value={progress}
                         onChange={(e) => setProgress(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #000000 0%, #000000 ${(progress/300)*100}%, #e5e7eb ${(progress/300)*100}%, #e5e7eb 100%)`
            }}
          />
        </div>
        <span className="text-sm text-gray-600 font-mono leading-none">5:00</span>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center space-x-6">
        <button className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors">
          -10
        </button>
        
        <button className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
          <Square className="w-5 h-5 text-gray-700" fill="currentColor" />
        </button>
        
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-4 bg-black rounded-full hover:bg-gray-800 transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 text-white" fill="currentColor" />
          ) : (
            <Play className="w-6 h-6 text-white ml-0.5" fill="currentColor" />
          )}
        </button>
        
        <button className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors">
          +10
        </button>
        
        <button className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors">
          Z
        </button>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .vertical-slider {
          transform: rotate(-90deg);
          transform-origin: center;
        }

        .vertical-slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .vertical-slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #000000;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
}
