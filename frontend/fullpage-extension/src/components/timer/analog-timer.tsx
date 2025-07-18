import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause } from 'lucide-react';

interface AnalogTimerProps {
  // Add props if needed
}

const AnalogTimer: React.FC<AnalogTimerProps> = () => {
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(25 * 60); // 25 minutes in seconds
  const [mode, setMode] = useState('focus'); // 'focus' or 'break'
  const [focusText, setFocusText] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && time > 0) {
      interval = setInterval(() => {
        setTime(time => time - 1);
      }, 1000);
    } else if (time === 0) {
      setIsActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, time]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const switchMode = (newMode: 'focus' | 'break') => {
    setMode(newMode);
    setIsActive(false);
    setTime(newMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = mode === 'focus' ? (25 * 60 - time) / (25 * 60) : (5 * 60 - time) / (5 * 60);
  const circumference = 2 * Math.PI * 165;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress * circumference);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-300 via-orange-400 to-orange-600 flex items-center justify-center p-4">
      {/* Sun */}
      <div className="absolute top-16 right-20 w-16 h-16 bg-white rounded-full opacity-80 shadow-lg"></div>
      
      {/* Ocean waves background effect */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-gray-800 to-transparent"></div>
        <div className="absolute bottom-8 left-0 w-full h-4 bg-gradient-to-r from-transparent via-white to-transparent opacity-50"></div>
        <div className="absolute bottom-12 left-0 w-full h-2 bg-gradient-to-r from-transparent via-white to-transparent opacity-40"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Mode Toggle */}
        <div className="mb-8 bg-black bg-opacity-30 rounded-full p-1 flex">
          <button
            onClick={() => switchMode('focus')}
            className={`px-8 py-3 rounded-full font-semibold transition-all duration-300 ${
              mode === 'focus' 
                ? 'bg-white bg-opacity-90 text-orange-600 shadow-lg' 
                : 'text-white hover:bg-white hover:bg-opacity-20'
            }`}
          >
            Focus
          </button>
          <button
            onClick={() => switchMode('break')}
            className={`px-8 py-3 rounded-full font-semibold transition-all duration-300 ${
              mode === 'break' 
                ? 'bg-white bg-opacity-90 text-orange-600 shadow-lg' 
                : 'text-white hover:bg-white hover:bg-opacity-20'
            }`}
          >
            Break
          </button>
        </div>

        {/* Timer Circle */}
        <div className="relative w-96 h-96 mb-8">
          {/* Background circle */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 350 350">
            <circle
              cx="175"
              cy="175"
              r="165"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="8"
              fill="none"
            />
            {/* Progress circle */}
            <circle
              cx="175"
              cy="175"
              r="165"
              stroke="rgba(255, 255, 255, 0.8)"
              strokeWidth="8"
              fill="none"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out"
              strokeLinecap="round"
            />
            {/* Clock ticks (no numbers) */}
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30) * (Math.PI / 180);
              const x1 = 175 + 155 * Math.cos(angle);
              const y1 = 175 + 155 * Math.sin(angle);
              const x2 = 175 + 145 * Math.cos(angle);
              const y2 = 175 + 145 * Math.sin(angle);
              
              return (
                <g key={i}>
                  {/* Tick mark */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="rgba(255, 255, 255, 0.6)"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
            
            {/* Clock arm - starts at 9 o'clock */}
            {isActive && (
              <line
                x1="175"
                y1="175"
                x2={175 + 120 * Math.cos((progress * 360) * (Math.PI / 180))}
                y2={175 + 120 * Math.sin((progress * 360) * (Math.PI / 180))}
                stroke="rgba(255, 255, 255, 0.8)"
                strokeWidth="5"
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            )}
          </svg>
          
          {/* Timer display above play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="mb-40 px-4 py-2 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg border border-white border-opacity-20">
              <div className="text-white text-3xl font-mono font-bold">
                {formatTime(time)}
              </div>
            </div>
          </div>
          
          {/* Play/Pause Button in exact center */}
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <button
              onClick={toggleTimer}
              className="w-12 h-12 bg-white bg-opacity-20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-opacity-30 transition-all duration-300 border-2 border-white border-opacity-40"
            >
              {isActive ? (
                <Pause className="w-6 h-6 text-white" />
              ) : (
                <Play className="w-6 h-6 text-white ml-0.5" />
              )}
            </button>
          </div>

          {/* Mode display below play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="mt-36 px-4 py-2 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg border border-white border-opacity-20">
              <div className="text-white text-3xl font-semibold capitalize">
                {mode === 'focus' ? 'Focus' : 'Break'}
              </div>
            </div>
          </div>

          {/* Focus text input below mode */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="mt-60">
              {focusText ? (
                <input
                  type="text"
                  value={focusText}
                  onChange={(e) => setFocusText(e.target.value)}
                  placeholder="I will focus on..."
                  className="bg-transparent text-white text-center text-lg placeholder-white placeholder-opacity-70 border-none outline-none w-64"
                  style={{ caretColor: 'white' }}
                />
              ) : (
                <div
                  onClick={() => setFocusText('')}
                  className="text-white text-lg cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
                >
                  I will focus on...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quote */}
        <div className="mt-12 text-white text-lg italic text-center max-w-md">
          "I tune into what matters before I move."
        </div>
      </div>
    </div>
  );
};

export default AnalogTimer;