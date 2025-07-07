import React, { useRef, useState, useEffect } from 'react';
import { Button } from './ui/button';
import { NotebookText, CheckCircle, Volume2, VolumeX } from 'lucide-react';
import { useLightDarkMode } from '../context/light-dark-context';
import { useUserDataContext } from '../context/user-data-context';
import { purposeQuotes } from '../lib/constants';
import MenuButton from './ui/menu-button';

interface FooterProps {
  activeMenu: string | null;
  onOpenMenu: (menuName: string) => void;
  showWelcome?: boolean;
  shouldDoBigWelcome?: boolean;
  // Button refs for menu positioning
  compactSettingsButtonRef?: React.RefObject<HTMLButtonElement>;
  soundscapesButtonRef?: React.RefObject<HTMLButtonElement>;
  taskManagerButtonRef?: React.RefObject<HTMLButtonElement>;
  notesButtonRef?: React.RefObject<HTMLButtonElement>;
}

const randomQuote = purposeQuotes[Math.floor(Math.random() * purposeQuotes.length)];

export default function Footer({
  activeMenu,
  onOpenMenu,
  showWelcome = false,
  shouldDoBigWelcome = false,
  compactSettingsButtonRef,
  soundscapesButtonRef,
  taskManagerButtonRef,
  notesButtonRef
}: FooterProps) {
  const { textColor, borderColor, menuButtonColor, menuButtonHoverColor, menuButtonBorder } = useLightDarkMode();
  const userData = useUserDataContext();
  const [showQuote, setShowQuote] = useState(false);
  
  // Use provided refs or create new ones
  const compactSettingsRef = compactSettingsButtonRef || useRef<HTMLButtonElement>(null);
  const soundscapesRef = soundscapesButtonRef || useRef<HTMLButtonElement>(null);
  const taskManagerRef = taskManagerButtonRef || useRef<HTMLButtonElement>(null);
  const notesRef = notesButtonRef || useRef<HTMLButtonElement>(null);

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
        <MenuButton
          ref={compactSettingsRef}
          onClick={() => onOpenMenu("compactSettings")}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          tooltip="Theme"
          isActive={activeMenu === "compactSettings"}
          tooltipPosition="bottom"
          className="p-4"
        />
        
        <MenuButton
          ref={soundscapesRef}
          onClick={() => onOpenMenu("soundscapes")}
          icon={
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                />
              </svg>
              {userData.activeSound && (
                <>
                  <span className="text-sm font-medium truncate max-w-24">
                    {userData.activeSound}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      userData.toggleSoundMute();
                    }}
                    className="p-1 rounded-lg hover:bg-white/20 transition-colors"
                  >
                    {userData.soundMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </>
              )}
            </div>
          }
          tooltip="Ambient Sounds"
          isActive={activeMenu === "soundscapes"}
          tooltipPosition="bottom"
          className={userData.activeSound ? 'p-3' : 'p-4'}
        />
      </div>

      {/* Bottom Right Menu Buttons */}
      <div className="fixed right-6 bottom-6 z-30 flex gap-4">
        <MenuButton
          ref={taskManagerRef}
          onClick={() => onOpenMenu("taskManager")}
          icon={<CheckCircle className="w-6 h-6" />}
          tooltip="Tasks"
          isActive={activeMenu === "taskManager"}
          tooltipPosition="bottom"
          className="p-4"
        />
        <MenuButton
          ref={notesRef}
          onClick={() => activeMenu === "notesOverlay" ? onOpenMenu("") : onOpenMenu("notesOverlay")}
          icon={<NotebookText className="w-6 h-6" />}
          tooltip="Notes"
          isActive={activeMenu === "notesOverlay"}
          tooltipPosition="bottom"
          className="p-4"
        />
      </div>
    </>
  );
} 