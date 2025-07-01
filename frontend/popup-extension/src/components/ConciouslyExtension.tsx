import React, { useEffect, useState } from 'react';
import { Settings, LogOut } from 'lucide-react';
import { BreakActivity } from '../services/BreaksService';
import { useTheme } from '../hooks/useTheme';
import PopupWrapper from './PopupWrapper';

// Import custom hooks
import { useTimer } from '../hooks/useTimer';
import { useNotifications } from '../hooks/useNotifications';
import { useUserData } from '../hooks/useUserData';
import { useSiteBlocker } from '../hooks/useSiteBlocker';
import { useTabStash } from '../hooks/useTabStash';
import { useMediaPlayer } from '../hooks/useMediaPlayer';
import { useNavigation } from '../hooks/useNavigation';

// Import panel components
import TimerPanel from './TimerPanel';
import SoundsPanel from './SoundsPanel';
import TabStashPanel from './TabStashPanel';
import SiteBlockerPanel from './SiteBlockerPanel';
import BreaksPanel from './BreaksPanel';
import SettingsPanel from './SettingsPanel';
import MediaPlayerComponent from './MediaPlayerComponent';
// import SoundOverlay from './SoundOverlay';

interface ConciouslyExtensionProps {
  onLogout: () => void;
}

const ConciouslyExtension: React.FC<ConciouslyExtensionProps> = ({ onLogout }) => {
  const theme = useTheme();
  const notifications = useNotifications();
  const userData = useUserData();
  const siteBlocker = useSiteBlocker();
  const tabStash = useTabStash();
  const navigation = useNavigation();
  const mediaPlayer = useMediaPlayer();
  const [imageLoaded, setImageLoaded] = useState(false);

  const timer = useTimer({
    userPreferences: userData.userPreferences,
    onTimerComplete: () => {
      navigation.setActivePanel('breaks');
      notifications.playChimeNotification();
    },
    onBreakComplete: () => {
      notifications.playChimeNotification();
    },
    showMediaPlayer: mediaPlayer.showMediaPlayer
  });

  const currentTheme = theme.getCurrentTheme();

  // Handle image loading
  useEffect(() => {
    if (currentTheme.backgroundImage) {
      setImageLoaded(false);
      const img = new Image();
      img.onload = () => setImageLoaded(true);
      img.src = currentTheme.backgroundImage;
    } else {
      setImageLoaded(true);
    }
  }, [currentTheme.backgroundImage]);

  // Initialize data on mount
  useEffect(() => {
    // Connect to background script to signal popup is open
    const port = chrome.runtime.connect({ name: 'popup' });
    
    const initializeApp = async () => {
      // Load notification settings
      await notifications.loadNotificationSettings();
      
      // Load timer state after break library is loaded
      if (userData.breakLibrary.length > 0) {
        await timer.loadTimerState(userData.breakLibrary);
      }
      
      // Trigger sync to ensure UI reflects current audio state
      userData.syncWithStoredState();
    };

    if (!userData.isLoading) {
      initializeApp();
    }
    
    // Cleanup on unmount
    return () => {
      port.disconnect();
    };
  }, [userData.isLoading, userData.breakLibrary.length]);

  // Refresh active tabs when tab stash panel is active
  useEffect(() => {
    if (navigation.activePanel === 'tabstash') {
      tabStash.loadActiveTabs();
      // Set up interval to refresh active tabs
      const interval = setInterval(tabStash.loadActiveTabs, 2000);
      return () => clearInterval(interval);
    }
  }, [navigation.activePanel]);

  // Helper functions
  const handleBreakSelect = (breakItem: BreakActivity): void => {
    timer.handleBreakSelect(breakItem);
    navigation.setActivePanel('timer');
  };

  const handlePassiveStashingChange = (checked: boolean): void => {
    userData.updatePassiveStashing(checked);
  };

  const handleStartMediaPlayer = async (type: 'audio' | 'video'): Promise<void> => {
    await mediaPlayer.startMediaPlayer(type, timer.selectedBreak);
    timer.pauseTimer(); // Pause timer when media player opens
  };

  // Render media player if active
  if (mediaPlayer.showMediaPlayer && timer.selectedBreak && mediaPlayer.mediaPlayerType) {
    return (
      <MediaPlayerComponent
        selectedBreak={timer.selectedBreak}
        mediaPlayerType={mediaPlayer.mediaPlayerType}
        mediaPlayerState={mediaPlayer.mediaPlayerState}
        onClose={() => {
          mediaPlayer.closeMediaPlayer();
          timer.pauseTimer();
        }}
      />
    );
  }

  return (
    <>
      <style>
        {`
          @keyframes slide {
            0% { transform: translateX(0); opacity: 1; }
            20% { transform: translateX(0); opacity: 1; }
            25% { transform: translateX(-100%); opacity: 0; }
            30% { transform: translateX(100%); opacity: 0; }
            35% { transform: translateX(0); opacity: 1; }
            100% { transform: translateX(0); opacity: 1; }
          }
          .animate-slide {
            animation: slide 5s infinite;
          }
        `}
      </style>
      <PopupWrapper>
        <div className={`w-full h-full border border-slate-200 flex flex-col overflow-hidden relative ${
          currentTheme.isDefault ? 'bg-gradient-to-br from-slate-50 to-slate-100' : ''
        }`}>
          {/* Current theme background */}
          {currentTheme.backgroundImage && (
            <div 
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-300 ease-in-out"
              style={{
                backgroundImage: `url("${currentTheme.backgroundImage}")`,
                opacity: imageLoaded ? 1 : 0,
                ...currentTheme.customBackgroundStyle
              }}
            />
          )}
          
          {/* Content overlay to ensure text remains readable */}
          <div className="relative z-10 flex flex-col h-full">
            {/* Header */}
            <div 
              className={`text-white p-3 shadow-lg ${
                currentTheme.name !== 'zen' && currentTheme.name !== 'earth' && currentTheme.name !== 'nebula' ? `bg-gradient-to-r ${currentTheme.headerGradient}` : ''
              }`}
              style={currentTheme.name === 'zen' ? {
                background: 'linear-gradient(to right, #dfddca, #e5e3d0)',
                color: '#374151'
              } : currentTheme.name === 'earth' || currentTheme.name === 'nebula' ? {
                background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0))',
                color: 'white'
              } : {}}
            >
              <div className="flex justify-between items-center">
                <h1 className="text-lg font-bold">conciously</h1>
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1 bg-white/20 rounded-lg p-1">
                        {userData.activeSound && (
                      <button 
                              onClick={userData.toggleSoundMute}
                              className={`px-2 py-1 rounded-md flex items-center text-xs transition-all duration-200 ${
                                userData.soundMuted 
                                  ? 'bg-white/10 text-white/60' 
                                  : 'bg-white text-indigo-700 shadow-md'
                              }`}
                            >
                              <span className={userData.soundMuted ? 'mr-1' : 'animate-pulse mr-1'}>🎵</span>
                              <span className={userData.soundMuted ? '' : 'animate-slide'}>{userData.activeSound}</span>
                            </button>
                      )}
                      <button 
                        onClick={() => timer.setActiveTab('focus')}
                    className={`px-3 py-1 rounded-md font-medium transition-all duration-200 text-sm ${
                          timer.activeTab === 'focus' 
                        ? 'bg-white text-black shadow-md' 
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    Focus
                  </button>
                  <button 
                        onClick={() => timer.setActiveTab('break')}
                    className={`px-3 py-1 rounded-md font-medium transition-all duration-200 text-sm ${
                          timer.activeTab === 'break' 
                        ? 'bg-white text-black shadow-md' 
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    Break
                  </button>
                </div>
                    <button
                      onClick={() => navigation.setActivePanel('settings')}
                      className="p-1 text-white hover:text-white hover:bg-white/10 rounded-md transition-colors"
                      title="Settings"
                    >
                      <Settings size={16} />
                    </button>
                  <button
                    onClick={onLogout}
                    className="p-1 text-white hover:text-white hover:bg-white/10 rounded-md transition-colors"
                    title="Sign Out"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
              
              {/* Sub Navigation */}
              <div className="flex mt-2 bg-white/10 rounded-lg p-1">
                <button 
                      onClick={() => navigation.setActivePanel('timer')}
                  className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
                        navigation.activePanel === 'timer' ? 'bg-white/20' : 'hover:bg-white/10'
                  }`}
                >
                  Timer
                </button>
                    {timer.activeTab === 'focus' && (
                  <button 
                        onClick={() => navigation.setActivePanel('sounds')}
                    className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
                          navigation.activePanel === 'sounds' ? 'bg-white/20' : 'hover:bg-white/10'
                    }`}
                  >
                    Sounds
                  </button>
                )}
                    {timer.activeTab === 'break' && (
                  <button 
                        onClick={() => navigation.setActivePanel('breaks')}
                    className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
                          navigation.activePanel === 'breaks' ? 'bg-white/20' : 'hover:bg-white/10'
                    }`}
                  >
                    Break Library
                  </button>
                )}
                <button 
                      onClick={() => navigation.setActivePanel('tabstash')}
                  className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
                        navigation.activePanel === 'tabstash' ? 'bg-white/20' : 'hover:bg-white/10'
                  }`}
                >
                  Tab Stash
                </button>
                <button 
                      onClick={() => navigation.setActivePanel('blocker')}
                  className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
                        navigation.activePanel === 'blocker' ? 'bg-white/20' : 'hover:bg-white/10'
                  }`}
                >
                  Site Control
                </button>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-3 overflow-y-auto custom-scrollbar">
              {/* Timer Panel */}
                  {navigation.activePanel === 'timer' && (
                    <TimerPanel
                      activeTab={timer.activeTab}
                      isPlaying={timer.isPlaying}
                      timeLeft={timer.timeLeft}
                      breakTimeLeft={timer.breakTimeLeft}
                      selectedBreak={timer.selectedBreak}
                      onStartTimer={timer.startTimer}
                      onPauseTimer={timer.pauseTimer}
                      onResetTimer={timer.resetTimer}
                      onStartMediaPlayer={handleStartMediaPlayer}
                    />
              )}

              {/* Sounds Panel */}
                  {navigation.activePanel === 'sounds' && timer.activeTab === 'focus' && (
                    <SoundsPanel
                      soundEnabled={userData.soundEnabled}
                      activeSound={userData.activeSound}
                      onToggleSound={userData.toggleSound}
                      onToggleSoundEnabled={() => userData.setSoundEnabled(!userData.soundEnabled)}
                      onClearActiveSound={userData.clearActiveSound}
                    />
              )}

              {/* Tab Stash Panel */}
                  {navigation.activePanel === 'tabstash' && (
                    <TabStashPanel
                      passiveStashing={userData.passiveStashing}
                      activeTabs={tabStash.activeTabs}
                      stashedTabs={tabStash.tabStashData}
                      onTogglePassiveStashing={handlePassiveStashingChange}
                      onStashTabs={tabStash.stashTabs}
                      onStashSingleTab={tabStash.stashSingleTab}
                      onRestoreTab={tabStash.restoreTab}
                      onDeleteStashedTab={tabStash.deleteStashedTab}
                    />
              )}

              {/* Site Blocker Panel */}
                  {navigation.activePanel === 'blocker' && (
                    <SiteBlockerPanel
                      blockerMode={siteBlocker.blockerMode}
                      siteGroups={siteBlocker.siteGroups}
                      enabledSites={siteBlocker.enabledSites}
                      onBlockerModeChange={siteBlocker.handleBlockerModeChange}
                      onToggleSiteGroup={siteBlocker.toggleSiteGroup}
                      onAddSiteToGroup={siteBlocker.addSiteToGroup}
                      onRemoveSiteFromGroup={siteBlocker.removeSiteFromGroup}
                      onAddCustomGroup={siteBlocker.addCustomGroup}
                      onAddEnabledSite={siteBlocker.addEnabledSite}
                      onRemoveEnabledSite={siteBlocker.removeEnabledSite}
                    />
                  )}

                  {/* Settings Panel */}
                  {navigation.activePanel === 'settings' && (
                    <SettingsPanel
                      notificationsOn={notifications.notificationsOn}
                      chimeMuted={notifications.chimeMuted}
                      soundscapeMuted={notifications.soundscapeMuted}
                      onNotificationsChange={notifications.setNotificationsOn}
                      onChimeMutedChange={notifications.setChimeMuted}
                      onSoundscapeMutedChange={notifications.setSoundscapeMuted}
                      onBackToTimer={() => navigation.setActivePanel('timer')}
                    />
                  )}

                  {/* Breaks Panel */}
                  {navigation.activePanel === 'breaks' && timer.activeTab === 'break' && (
                    <BreaksPanel
                      breakLibrary={userData.breakLibrary}
                      breakFilter={navigation.breakFilter}
                      selectedBreak={timer.selectedBreak}
                      onFilterChange={navigation.setBreakFilter}
                      onBreakSelect={handleBreakSelect}
                    />
                  )}
            </div>
          </div>
        </div>
      </PopupWrapper>
    </>
  );
};

export default ConciouslyExtension; 