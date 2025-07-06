import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/auth-context';
import { useTheme } from '../../hooks/useTheme';
import { onboardingUtils } from '../../utils/onboarding';
import Header from '../header';
import Footer from '../footer';

interface FirstTimeUserWelcomeProps {
  onStartFocusMode: () => void;
  onOpenSettings?: () => void;
}

export default function FirstTimeUserWelcome({ onStartFocusMode, onOpenSettings }: FirstTimeUserWelcomeProps) {
  const [animationStage, setAnimationStage] = useState(0);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const { user } = useAuth();
  const theme = useTheme();
  const currentTheme = theme.getCurrentTheme();

  useEffect(() => {
    const timeouts = [
      setTimeout(() => setAnimationStage(1), 80),     // Hello [Name] starts fading in
      setTimeout(() => setAnimationStage(2), 2400),   // Fade complete, show focus button and make text smaller
      setTimeout(() => setAnimationStage(3), 3200),   // Show quote
      setTimeout(() => setAnimationStage(4), 3840),   // Show other buttons
    ];

    return () => timeouts.forEach(clearTimeout);
  }, []);



  const handleStartFocusMode = () => {
    // Mark that the user has seen the welcome screen for this session
    onboardingUtils.markWelcomeShown();
    onStartFocusMode();
  };

  const openMenu = (menuName: string) => {
    setActiveMenu(menuName);
  };

  const closeAllMenus = () => {
    setActiveMenu(null);
  };

  // Get user display name
  const getUserDisplayName = () => {
    if (!user) return 'User';
    if (user.attributes?.email) {
      return user.attributes.email.split('@')[0];
    }
    return user.username || 'User';
  };

  return (
    <div 
      className="min-h-screen w-full text-white flex flex-col relative overflow-hidden"
    >
      
      {/* Header */}
      <div className={`transition-all duration-800 relative z-10 ${
        animationStage >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}>
        <Header
          mode="FOCUS"
          activeMenu={activeMenu}
          showCalendar={showCalendar}
          onOpenMenu={openMenu}
          onCloseMenu={closeAllMenus}
          onToggleCalendar={() => setShowCalendar(!showCalendar)}
          onCloseCalendar={() => setShowCalendar(false)}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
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
      </div>

      {/* Footer */}
      <div className={`transition-all duration-800 delay-640 ${
        animationStage >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}>
        <Footer
          activeMenu={activeMenu}
          onOpenMenu={openMenu}
          showWelcome={true}
        />
      </div>
    </div>
  );
} 