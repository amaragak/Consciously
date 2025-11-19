import React from 'react';
import { useAuth } from '../../context/auth-context';
import { setCurrentPage, setShowBreakLibrary } from '@/store/slices/pageSlice';
import { resetTimerState, setStatus, setLastUpdatedAt } from '@/store/slices/timerSlice';
import { useAppDispatch } from '@/store/hooks';

export const Home: React.FC<{}> = ({}) => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();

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
    // Start the timer
    dispatch(setStatus('running'));
    dispatch(setLastUpdatedAt(Date.now()));
  };

  return (
    <div className="text-center animate-in fade-in duration-700">
      <h1 className="font-light text-white text-5xl mb-8">
        Hello, {getUserDisplayName()}
      </h1>
      <button 
        onClick={handleStartFocusMode}
        className="bg-white/10 backdrop-blur-md rounded-full px-8 py-3 border border-white/20 hover:bg-white/20 transition-all text-lg font-medium transform hover:scale-105"
      >
        Start Focus Mode
      </button>
    </div>
  );
};
