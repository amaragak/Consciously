import React from 'react';

interface FocusButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

export default function FocusButton({ onClick, children, className = "" }: FocusButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-8 py-2 rounded-full bg-white/20 backdrop-blur text-white text-lg font-semibold border border-white/40 shadow-lg transition-all duration-300 hover:bg-white/30 ${className}`}
    >
      {children}
    </button>
  );
} 