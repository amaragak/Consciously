import { useState, useEffect, useRef } from 'react';
import Header from './header/Header';
import Footer from './footer/Footer';
import { useAuth } from '../context/auth-context';
import { useSessionTracking } from '../hooks/use-session-tracking';
import { useLightDarkMode } from '../context/light-dark-context';
import { UserDataProvider, useUserDataContext } from '../context/user-data-context';
import { CentralContent } from './central-content';
import { Break } from './break-library/break-library';

// Dummy variable to control animation style
const shouldDoBigWelcome = false;

interface UnifiedLayoutProps {
  showWelcome: boolean;
  onExit: () => void;
  setShowWelcome: (show: boolean) => void;
}

export default function UnifiedLayout({
  showWelcome,
  onExit,
  setShowWelcome,
}: UnifiedLayoutProps) {
  return (
    <UserDataProvider>
      <UnifiedLayoutContent 
        showWelcome={showWelcome}
        onExit={onExit}
        setShowWelcome={setShowWelcome}
      />
    </UserDataProvider>
  );
}

// Separate component for the content that uses the context
function UnifiedLayoutContent({
  showWelcome,
  // onStartFocusMode,
  onExit,
  setShowWelcome,
}: UnifiedLayoutProps) {

  // Break library state
  const [showEnergyPopup, setShowEnergyPopup] = useState(false);
  const [energyPromptType, setEnergyPromptType] = useState<"start" | "end">("start");
  const [energyCallback, setEnergyCallback] = useState<((energy: number) => void) | null>(null);

  // Persistent break goal state
  const [breakGoal, setBreakGoal] = useState(90); // Default 90 minutes
  const [breakGoalLoaded, setBreakGoalLoaded] = useState(false);

  // Load break goal from localStorage on mount
  useEffect(() => {
    const savedBreakGoal = localStorage.getItem('conciously_breakGoal');
    if (savedBreakGoal) {
      setBreakGoal(parseInt(savedBreakGoal)); // treat as minutes
    }
    setBreakGoalLoaded(true);
  }, []);

  // Save break goal to localStorage when it changes
  useEffect(() => {
    if (breakGoalLoaded) {
      localStorage.setItem('conciously_breakGoal', breakGoal.toString());
    }
  }, [breakGoal, breakGoalLoaded]);

  const handleEnergySelect = (energy: string | number) => {
    if (energyCallback) {
      energyCallback(typeof energy === 'string' ? parseInt(energy) : energy);
    }
  };

  return (
    <div className="min-h-screen w-full text-white flex flex-col relative overflow-hidden">
      <Header />

      {/* Central Content */}
      <CentralContent
        shouldDoBigWelcome={shouldDoBigWelcome}
        showEnergyPopup={showEnergyPopup}
        energyPromptType={energyPromptType}
        onEnergySelect={handleEnergySelect}
        onCloseEnergyPopup={() => {
          setShowEnergyPopup(false);
          setEnergyCallback(null);
        }}
      />

      {/* Footer - Always rendered, never re-rendered */}
      <Footer shouldDoBigWelcome={shouldDoBigWelcome} />
    </div>
  );
}
