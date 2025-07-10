import React from 'react';
import { useAuth } from '../../context/auth-context';

interface HomeProps {
  onStartFocusMode: () => void;
}

export const Home: React.FC<HomeProps> = ({ onStartFocusMode }) => {
  const { user } = useAuth();

  const getUserDisplayName = () => {
    if (user?.attributes?.email) {
      return user.attributes.email.split('@')[0];
    }
    return 'there';
  };

  return (
    <div className="text-center animate-in fade-in duration-700">
      <h1 className="font-light text-white text-5xl mb-8">
        Hello, {getUserDisplayName()}
      </h1>
      <button 
        onClick={onStartFocusMode}
        className="bg-white/10 backdrop-blur-md rounded-full px-8 py-3 border border-white/20 hover:bg-white/20 transition-all text-lg font-medium transform hover:scale-105"
      >
        Start Focus Mode
      </button>
    </div>
  );
}; 