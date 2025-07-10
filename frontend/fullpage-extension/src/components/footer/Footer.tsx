import React, { useRef, useState, useEffect } from 'react';
import { purposeQuotes } from '../../lib/constants';
import { useLightDarkMode } from '../../context/light-dark-context';
import { useTheme } from '../../hooks/useTheme';
import ThemeButton from './ThemeButton';
import SoundscapesButton from './SoundscapesButton';
import TaskManagerButton from './TaskManagerButton';
import NotesButton from './NotesButton';

interface FooterProps {
  activeMenu: string | null;
  onOpenMenu: (menuName: string) => void;
  showWelcome: boolean;
  shouldDoBigWelcome: boolean;
  breakGoal: number;
  onBreakGoalChange: (goal: number) => void;
}

const randomQuote = purposeQuotes[Math.floor(Math.random() * purposeQuotes.length)];

export default function Footer({
  shouldDoBigWelcome = false,
}: FooterProps) {
  const [showQuote, setShowQuote] = useState(false);

  // Trigger quote fade-in
  useEffect(() => {
    if (!shouldDoBigWelcome) {
      const timer = setTimeout(() => setShowQuote(true), 100);
      return () => clearTimeout(timer);
    }
  }, [shouldDoBigWelcome]);

  return (
    <>
      {/* Random Quote - Centered in Footer */}
      {!shouldDoBigWelcome && (
        <div className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 transition-opacity duration-700 ease-in-out ${
          showQuote ? 'opacity-100' : 'opacity-0'
        }`}>
          <p className="text-white italic text-lg text-center font-['Poppins']">
            "{randomQuote}"
          </p>
        </div>
      )}

      {/* Bottom Left Menu Buttons */}
      <div className="fixed bottom-6 left-6 z-50 flex gap-4">
        <ThemeButton />
        <SoundscapesButton />
      </div>

      {/* Bottom Right Menu Buttons */}
      <div className="fixed right-6 bottom-6 z-30 flex gap-4">
        <TaskManagerButton />
        <NotesButton />
      </div>
    </>
  );
} 