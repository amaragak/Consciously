import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/auth-context';
import { useAppDispatch } from '@/store/hooks';
import { setCurrentPage, setShowBreakLibrary } from '@/store/slices/pageSlice';
import { resetTimerState, setElapsedTime, setIntention, setLastUpdatedAt, setStatus, setTotalDuration } from '@/store/slices/timerSlice';

interface BigWelcomeProps {
  // onStartFocusMode: () => void;
}

export const BigWelcome: React.FC<BigWelcomeProps> = ({ /* onStartFocusMode */ }) => {
  const [animationStage, setAnimationStage] = useState(0);
  const { user } = useAuth();
  const dispatch = useAppDispatch();

  // Animation sequence
  useEffect(() => {
    const timer1 = setTimeout(() => setAnimationStage(1), 100);
    const timer2 = setTimeout(() => setAnimationStage(2), 800);
    const timer3 = setTimeout(() => setAnimationStage(3), 1600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  const getUserDisplayName = () => {
    if (user?.attributes?.email) {
      return user.attributes.email.split('@')[0];
    }
    return 'there';
  };

  const handleStartFocusMode = () => {
    dispatch(resetTimerState({ totalDuration: 25*60 }))
    dispatch(setShowBreakLibrary(false));
    dispatch(setCurrentPage('focus'));
  };

  return (
    <>
      {/* Welcome Message */}
      <div className={`text-center transition-all duration-[2400ms] ease-in-out ${
        animationStage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-0'
      } ${
        animationStage >= 2 ? 'transform -translate-y-12 mb-8' : 'mb-0'
      }`}>
        <h1 className={`font-light text-white transition-all duration-800 ease-in-out ${
          animationStage >= 2 ? 'text-5xl' : 'text-7xl'
        }`}>
          Hello, {getUserDisplayName()}
        </h1>
      </div>

      {/* Start Focus Mode Button */}
      <div className={`mb-8 transition-all duration-800 delay-160 ${
        animationStage >= 2 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
      }`}>
        <button 
          onClick={handleStartFocusMode}
          className="bg-white/10 backdrop-blur-md rounded-full px-8 py-3 border border-white/20 hover:bg-white/20 transition-all text-lg font-medium transform hover:scale-105"
        >
          Start Focus Mode
        </button>
      </div>

      {/* Quote */}
      <div className={`transition-all duration-800 delay-240 ${
        animationStage >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}>
        <p className="text-base text-white leading-relaxed text-center">
          "I'm connected to my why and focused on the next step."
        </p>
      </div>
    </>
  );
}; 