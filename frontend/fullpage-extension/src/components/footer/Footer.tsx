import { useState, useEffect } from 'react';
import { purposeQuotes } from '../../lib/constants';
import SettingsButton from './SettingsButton';
import ThemeButton from './ThemeButton';
import SoundscapesButton from './SoundscapesButton';
import TaskManagerButton from './TaskManagerButton';
import NotesButton from './NotesButton';
import GratitudeButton from './GratitudeButton';
import ChatButton from './ChatButton';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setSelectedAudioBreak, setIsAudioPlaying } from '@/store/slices/pageSlice';
import AudioStrip from '../media-player/audio-strip';

const randomQuote = purposeQuotes[Math.floor(Math.random() * purposeQuotes.length)];

interface FooterProps {
  shouldDoBigWelcome: boolean;
}

export default function Footer({
  shouldDoBigWelcome = false,
}: FooterProps) {
  const [showQuote, setShowQuote] = useState(false);
  const dispatch = useAppDispatch();
  const selectedAudioBreak = useAppSelector((state) => state.page.selectedAudioBreak);
  const isAudioPlaying = useAppSelector((state) => state.page.isAudioPlaying);

  // Trigger quote fade-in
  useEffect(() => {
    if (!shouldDoBigWelcome && !selectedAudioBreak) {
      const timer = setTimeout(() => setShowQuote(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShowQuote(false);
    }
  }, [shouldDoBigWelcome, selectedAudioBreak]);

  return (
    <>
      {/* Footer Container */}
      <div className="fixed bottom-0 left-0 right-0 z-40">
        {/* Audio Player - Full width at bottom */}
        {selectedAudioBreak && (
          <AudioStrip
            breakItem={selectedAudioBreak}
            onPlay={() => dispatch(setIsAudioPlaying(true))}
            onStop={() => {
              dispatch(setSelectedAudioBreak(null));
              dispatch(setIsAudioPlaying(false));
            }}
            isActuallyPlaying={isAudioPlaying}
            onRequestClose={() => {
              dispatch(setSelectedAudioBreak(null));
              dispatch(setIsAudioPlaying(false));
            }}
          />
        )}

        {/* Random Quote - Centered above audio player or at bottom */}
        {!selectedAudioBreak && !shouldDoBigWelcome && (
          <div className={`transition-opacity duration-700 ease-in-out pb-6 ${
            showQuote ? 'opacity-100' : 'opacity-0'
          }`}>
            <p className="text-white italic text-lg text-center font-['Poppins']">
              "{randomQuote}"
            </p>
          </div>
        )}
      </div>

      {/* Bottom Left Menu Buttons */}
      <div className="fixed bottom-6 left-6 z-50 flex gap-4">
        <SettingsButton />
        <ThemeButton />
        <SoundscapesButton />
      </div>

      {/* Bottom Right Menu Buttons */}
      <div className="fixed right-6 bottom-6 z-50 flex gap-4">
        <GratitudeButton />
        <TaskManagerButton />
        <NotesButton />
        <ChatButton />
      </div>
    </>
  );
}
