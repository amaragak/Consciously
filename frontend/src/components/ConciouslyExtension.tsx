import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, ChevronLeft, ChevronRight, X, Plus, Trash2, Settings, Volume2, VolumeX, SkipForward, SkipBack, Maximize2, Minimize2, LogOut } from 'lucide-react';
import { BreaksService, BreakActivity } from '../services/BreaksService';
import { UserPreferencesService, UserPreferences } from '../services/UserPreferencesService';
import { FocusSessionsService, FocusSession } from '../services/FocusSessionsService';
import { TabStashService } from '../services/TabStashService';
import { SitePreferencesService } from '../services/SitePreferencesService';
import { MediaPlayerService, MediaPlayerState } from '../services/MediaPlayerService';

// Type Definitions
interface SoundCard {
  name: string;
  variants: string[];
}

interface SelectedSound {
  cardIndex: number;
  variantIndex: number;
  volume: number;
  isPlaying: boolean;
}

// BreakActivity interface imported from BreaksService

interface SiteGroup {
  sites: string[];
  enabled: boolean;
}

interface SiteGroups {
  [key: string]: SiteGroup;
}

type ActiveTab = 'focus' | 'break';
type ActivePanel = 'timer' | 'sounds' | 'breaks' | 'tabstash' | 'blocker';
type BlockerMode = 'blocker' | 'enabler';
type MediaPlayerType = 'audio' | 'video' | null;
type BreakFilter = 'all' | 'mindful' | 'creative' | 'reset' | 'movement';

interface ConciouslyExtensionProps {
  onLogout: () => void;
}

// Data
const soundCards: SoundCard[] = [
  { name: 'Rain', variants: ['Light Rain', 'Heavy Rain', 'Rain on Leaves', 'Thunder Storm'] },
  { name: 'Forest', variants: ['Birds Chirping', 'Rustling Leaves', 'Night Insects', 'Wind Through Trees'] },
  { name: 'Ocean', variants: ['Calm Waves', 'Crashing Waves', 'Seagulls', 'Underwater'] },
  { name: 'Coffee Shop', variants: ['Busy Cafe', 'Quiet Corner', 'Espresso Machine', 'Conversations'] }
];

// Break library will be loaded from BreaksService

const defaultSiteGroups: SiteGroups = {
  Social: { sites: ['facebook.com', 'instagram.com', 'twitter.com', 'linkedin.com', 'reddit.com', 'tiktok.com'], enabled: false },
  Entertainment: { sites: ['youtube.com', 'netflix.com', 'twitch.tv', 'hulu.com', 'disney.com'], enabled: false },
  News: { sites: ['cnn.com', 'bbc.com', 'reuters.com', 'nytimes.com', 'washingtonpost.com'], enabled: false },
  Shopping: { sites: ['amazon.com', 'ebay.com', 'etsy.com', 'walmart.com', 'target.com'], enabled: false },
  Gaming: { sites: ['steam.com', 'twitch.tv', 'ign.com', 'gamespot.com', 'polygon.com'], enabled: false }
};

const ConciouslyExtension: React.FC<ConciouslyExtensionProps> = ({ onLogout }) => {
  // State with proper TypeScript types
  const [activeTab, setActiveTab] = useState<ActiveTab>('focus');
  const [activePanel, setActivePanel] = useState<ActivePanel>('timer');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [breakTimeLeft, setBreakTimeLeft] = useState<number>(5 * 60);
  const [selectedBreak, setSelectedBreak] = useState<BreakActivity | null>(null);
  const [showMediaPlayer, setShowMediaPlayer] = useState<boolean>(false);
  const [mediaPlayerType, setMediaPlayerType] = useState<MediaPlayerType>(null);
  const [soundIndex, setSoundIndex] = useState<number>(0);
  const [selectedVariant, setSelectedVariant] = useState<number>(0);
  const [expandedSoundCard, setExpandedSoundCard] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(50);
  const [selectedSounds, setSelectedSounds] = useState<SelectedSound[]>([]);
  
  // Backend-connected state
  const [breakLibrary, setBreakLibrary] = useState<BreakActivity[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [currentSession, setCurrentSession] = useState<FocusSession | null>(null);
  const [mediaPlayerState, setMediaPlayerState] = useState<MediaPlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isLoading: false
  });
  
  // Tab Stash
  const [passiveStashing, setPassiveStashing] = useState<boolean>(false);
  const [stashedTabs, setStashedTabs] = useState<string[]>([]);
  
  // Site Blocker
  const [blockerMode, setBlockerMode] = useState<BlockerMode>('blocker');
  const [siteGroups, setSiteGroups] = useState<SiteGroups>(defaultSiteGroups);
  const [newSite, setNewSite] = useState<string>('');
  const [newGroupName, setNewGroupName] = useState<string>('');
  const [showAddGroup, setShowAddGroup] = useState<boolean>(false);
  const [enabledSites, setEnabledSites] = useState<string[]>(['github.com', 'stackoverflow.com']);
  const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({});
  const [breakFilter, setBreakFilter] = useState<BreakFilter>('all');

  // Load data from services on component mount
  useEffect(() => {
    const loadInitialData = async () => {
      // Load break library
      const breaksResult = await BreaksService.getAllBreaks();
      console.log('breaksResult', breaksResult);
      if (breaksResult.success && breaksResult.data) {
        setBreakLibrary(breaksResult.data);
      }

      // Load user preferences
      const preferencesResult = await UserPreferencesService.getUserPreferences();
      if (preferencesResult.success && preferencesResult.data) {
        setUserPreferences(preferencesResult.data);
        // Apply preferences to state
        setSoundEnabled(preferencesResult.data.soundEnabled);
        setVolume(preferencesResult.data.volume);
        setSelectedSounds(preferencesResult.data.selectedSounds);
        setTimeLeft(preferencesResult.data.focusTime);
        setBreakTimeLeft(preferencesResult.data.breakTime);
        setPassiveStashing(preferencesResult.data.passiveStashing);
        setExpandedSoundCard(preferencesResult.data.expandedSoundCard);
        setExpandedGroups(preferencesResult.data.expandedGroups);
      }

      // Load site preferences
      const sitePrefsResult = await SitePreferencesService.getSitePreferences();
      if (sitePrefsResult.success && sitePrefsResult.data) {
        setSiteGroups(sitePrefsResult.data.siteGroups);
        setBlockerMode(sitePrefsResult.data.blockerMode);
        setEnabledSites(sitePrefsResult.data.enabledSites);
      }

      // Load stashed tabs
      const tabsResult = await TabStashService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        setStashedTabs(tabsResult.data.tabs.map(tab => tab.title));
      }
    };

    loadInitialData();

    // Initialize media player and set up listener
    MediaPlayerService.initialize();
    MediaPlayerService.addStateListener(setMediaPlayerState);

    // Cleanup on unmount
    return () => {
      MediaPlayerService.removeStateListener(setMediaPlayerState);
    };
  }, []);

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && !showMediaPlayer) {
      if (activeTab === 'focus' && timeLeft > 0) {
        interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      } else if (activeTab === 'break' && breakTimeLeft > 0) {
        interval = setInterval(() => setBreakTimeLeft(prev => prev - 1), 1000);
      }
    }
    if (timeLeft === 0 || breakTimeLeft === 0) {
      setIsPlaying(false);
      // Complete the session when timer ends
      if (currentSession) {
        FocusSessionsService.completeSession(currentSession.sessionId, true);
        setCurrentSession(null);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, timeLeft, breakTimeLeft, activeTab, showMediaPlayer, currentSession]);

  // Helper Functions
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const resetTimer = (): void => {
    setIsPlaying(false);
    if (currentSession) {
      FocusSessionsService.completeSession(currentSession.sessionId, false);
      setCurrentSession(null);
    }
    if (activeTab === 'focus') {
      setTimeLeft(userPreferences?.focusTime || 25 * 60);
    } else {
      setBreakTimeLeft(userPreferences?.breakTime || 5 * 60);
    }
  };

  const startTimer = async (): Promise<void> => {
    setIsPlaying(true);
    
    // Create a new focus session
    const sessionResult = await FocusSessionsService.createSession({
      sessionType: 'focus',
      duration: timeLeft,
      activeTab: 'focus'
    });
    
    if (sessionResult.success && sessionResult.data) {
      setCurrentSession(sessionResult.data);
    }
  };

  const handleBreakSelect = (breakItem: BreakActivity): void => {
    setSelectedBreak(breakItem);
    setActiveTab('break');
    setBreakTimeLeft(breakItem.duration * 60); // Convert minutes to seconds
    setShowMediaPlayer(false);
    setMediaPlayerType(null);
    
    // Start a new break session
    FocusSessionsService.createSession({
      sessionType: 'break',
      duration: breakItem.duration * 60,
      selectedBreak: breakItem.title,
      activeTab: 'break'
    }).then(result => {
      if (result.success && result.data) {
        setCurrentSession(result.data);
      }
    });
  };

  const startMediaPlayer = async (type: 'audio' | 'video'): Promise<void> => {
    if (!selectedBreak) return;

    setMediaPlayerType(type);
    setShowMediaPlayer(true);
    
    try {
      if (type === 'audio') {
        const result = await MediaPlayerService.playAudio(selectedBreak);
        if (!result.success) {
          console.error('Failed to play audio:', result.error);
        }
      } else {
        // For video, we'll need a video element - this will be handled in the media player component
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error starting media player:', error);
    }
  };

  const getCategoryColor = (category: string): string => {
    switch (category) {
      case 'mindful': return 'bg-blue-500 text-white';
      case 'creative': return 'bg-green-500 text-white';
      case 'reset': return 'bg-yellow-500 text-white';
      case 'movement': return 'bg-orange-500 text-white';
      default: return 'bg-indigo-500 text-white';
    }
  };

  const getFilterButtonColor = (filter: BreakFilter): string => {
    if (breakFilter === filter) {
      switch (filter) {
        case 'mindful': return 'bg-blue-500 text-white';
        case 'creative': return 'bg-green-500 text-white';
        case 'reset': return 'bg-yellow-500 text-white';
        case 'movement': return 'bg-orange-500 text-white';
        default: return 'bg-indigo-500 text-white';
      }
    }
    return 'bg-slate-100 text-slate-600 hover:bg-slate-200';
  };

  const getFilteredBreaks = (): BreakActivity[] => {
    return breakFilter === 'all' ? breakLibrary : breakLibrary.filter(b => b.category === breakFilter);
  };

  // Additional helper functions for complete functionality
  const toggleSiteGroup = async (groupName: string): Promise<void> => {
    const newSiteGroups = {
      ...siteGroups,
      [groupName]: {
        ...siteGroups[groupName],
        enabled: !siteGroups[groupName].enabled
      }
    };
    
    setSiteGroups(newSiteGroups);
    
    // Save to backend
    await SitePreferencesService.updateSitePreferences({
      siteGroups: newSiteGroups,
      blockerMode,
      enabledSites
    });
  };

  const addSiteToGroup = (groupName: string, site: string): void => {
    setSiteGroups(prev => ({
      ...prev,
      [groupName]: {
        ...prev[groupName],
        sites: [...prev[groupName].sites, site]
      }
    }));
  };

  const removeSiteFromGroup = (groupName: string, siteIndex: number): void => {
    setSiteGroups(prev => ({
      ...prev,
      [groupName]: {
        ...prev[groupName],
        sites: prev[groupName].sites.filter((_, index) => index !== siteIndex)
      }
    }));
  };

  const addCustomGroup = (): void => {
    if (newGroupName && !siteGroups[newGroupName]) {
      setSiteGroups(prev => ({
        ...prev,
        [newGroupName]: { sites: [], enabled: false }
      }));
      setNewGroupName('');
      setShowAddGroup(false);
    }
  };

  const stashTabs = async (): Promise<void> => {
    const result = await TabStashService.stashCurrentTabs();
    if (result.success) {
      // Reload stashed tabs
      const tabsResult = await TabStashService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        setStashedTabs(tabsResult.data.tabs.map(tab => tab.title));
      }
    }
  };

  const handleVolumeChange = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const newVolume = Number(event.target.value);
    setVolume(newVolume);
    
    // Save to backend
    await UserPreferencesService.updateSoundPreferences({
      soundEnabled,
      volume: newVolume,
      selectedSounds
    });
  };

  const handleNewSiteChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setNewSite(event.target.value);
  };

  const handleNewGroupNameChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setNewGroupName(event.target.value);
  };

  const handlePassiveStashingChange = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const newValue = event.target.checked;
    setPassiveStashing(newValue);
    
    // Save to backend
    await UserPreferencesService.updateUIPreferences({
      passiveStashing: newValue,
      expandedSoundCard,
      expandedGroups
    });
  };

  const toggleSoundVariant = (cardIndex: number, variantIndex: number): void => {
    const existingIndex = selectedSounds.findIndex(
      sound => sound.cardIndex === cardIndex && sound.variantIndex === variantIndex
    );
    
    if (existingIndex >= 0) {
      // Remove if already selected
      setSelectedSounds(prev => prev.filter((_, index) => index !== existingIndex));
    } else {
      // Add new sound
      setSelectedSounds(prev => [...prev, {
        cardIndex,
        variantIndex,
        volume: 50,
        isPlaying: true
      }]);
    }
  };

  const updateSoundVolume = (cardIndex: number, variantIndex: number, newVolume: number): void => {
    setSelectedSounds(prev => prev.map(sound => 
      sound.cardIndex === cardIndex && sound.variantIndex === variantIndex
        ? { ...sound, volume: newVolume }
        : sound
    ));
  };

  const toggleSoundPlayback = (cardIndex: number, variantIndex: number): void => {
    setSelectedSounds(prev => prev.map(sound => 
      sound.cardIndex === cardIndex && sound.variantIndex === variantIndex
        ? { ...sound, isPlaying: !sound.isPlaying }
        : sound
    ));
  };

  const isSoundSelected = (cardIndex: number, variantIndex: number): boolean => {
    return selectedSounds.some(sound => 
      sound.cardIndex === cardIndex && sound.variantIndex === variantIndex
    );
  };

  const getSoundVolume = (cardIndex: number, variantIndex: number): number => {
    const sound = selectedSounds.find(sound => 
      sound.cardIndex === cardIndex && sound.variantIndex === variantIndex
    );
    return sound?.volume || 50;
  };

  const isSoundPlaying = (cardIndex: number, variantIndex: number): boolean => {
    const sound = selectedSounds.find(sound => 
      sound.cardIndex === cardIndex && sound.variantIndex === variantIndex
    );
    return sound?.isPlaying || false;
  };

  const toggleGroupExpansion = (groupName: string): void => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  // Media Player Component
  if (showMediaPlayer && selectedBreak) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 w-[475px] h-[400px] rounded-2xl shadow-2xl border border-slate-700 flex flex-col text-white relative">
        <button 
          onClick={() => {
            MediaPlayerService.stop();
            setShowMediaPlayer(false);
            setIsPlaying(false);
          }}
          className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
          aria-label="Close media player"
        >
          <X size={24} />
        </button>

        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className={`w-48 h-48 bg-gradient-to-br ${
            mediaPlayerType === 'video' 
              ? 'from-purple-600 to-indigo-700' 
              : 'from-indigo-600 to-purple-700'
          } rounded-2xl flex items-center justify-center mb-8 shadow-2xl overflow-hidden`}>
            {mediaPlayerType === 'video' ? (
              <video 
                ref={(videoElement) => {
                  if (videoElement && selectedBreak) {
                    MediaPlayerService.playVideo(selectedBreak, videoElement);
                  }
                }}
                className="w-full h-full object-cover rounded-2xl"
                controls={false}
                playsInline
              />
            ) : (
              <div className="text-center">
                <Volume2 size={48} className="text-white mb-2 mx-auto" />
                <div className="w-16 h-1 bg-white/30 rounded-full mb-1"></div>
                <div className="w-12 h-1 bg-white/50 rounded-full mb-1"></div>
                <div className="w-8 h-1 bg-white/70 rounded-full"></div>
              </div>
            )}
          </div>
          
          <h3 className="text-2xl font-semibold mb-2">{selectedBreak.title}</h3>
          <p className="text-gray-300 text-center mb-8">{selectedBreak.description}</p>
          
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-300">
                {MediaPlayerService.formatTime(mediaPlayerState.currentTime)}
              </span>
              <span className="text-sm text-gray-300">
                {MediaPlayerService.formatTime(mediaPlayerState.duration)}
              </span>
            </div>
            <div className="bg-slate-600 rounded-full h-2 mb-6 cursor-pointer"
                 onClick={(e) => {
                   const rect = e.currentTarget.getBoundingClientRect();
                   const clickX = e.clientX - rect.left;
                   const percentage = clickX / rect.width;
                   const seekTime = percentage * mediaPlayerState.duration;
                   MediaPlayerService.seekTo(seekTime);
                 }}>
              <div 
                className={`h-2 rounded-full ${
                  mediaPlayerType === 'video' ? 'bg-purple-500' : 'bg-indigo-500'
                }`}
                style={{ 
                  width: `${mediaPlayerState.duration > 0 ? (mediaPlayerState.currentTime / mediaPlayerState.duration) * 100 : 0}%` 
                }}
              ></div>
            </div>
            
            <div className="flex items-center justify-center space-x-6">
              <button 
                onClick={() => MediaPlayerService.seekTo(Math.max(0, mediaPlayerState.currentTime - 10))}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Skip backward 10 seconds"
              >
                <SkipBack size={24} />
              </button>
              <button 
                onClick={() => {
                  if (mediaPlayerState.isPlaying) {
                    MediaPlayerService.pause();
                  } else {
                    MediaPlayerService.resume();
                  }
                }}
                className={`${
                  mediaPlayerType === 'video' 
                    ? 'bg-purple-600 hover:bg-purple-700' 
                    : 'bg-indigo-600 hover:bg-indigo-700'
                } p-4 rounded-full transition-colors ${mediaPlayerState.isLoading ? 'opacity-50' : ''}`}
                aria-label={mediaPlayerState.isPlaying ? 'Pause' : 'Play'}
                disabled={mediaPlayerState.isLoading}
              >
                {mediaPlayerState.isPlaying ? <Pause size={28} /> : <Play size={28} />}
              </button>
              <button 
                onClick={() => MediaPlayerService.seekTo(Math.min(mediaPlayerState.duration, mediaPlayerState.currentTime + 10))}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Skip forward 10 seconds"
              >
                <SkipForward size={24} />
              </button>
            </div>
            
            <div className="flex items-center justify-center space-x-2 mt-6">
              <Volume2 size={20} className="text-gray-400" />
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={Math.round(mediaPlayerState.volume * 100)}
                onChange={(e) => {
                  const newVolume = Number(e.target.value) / 100;
                  MediaPlayerService.setVolume(newVolume);
                }}
                className="w-32"
                aria-label="Volume control"
              />
              <span className="text-sm text-gray-400 w-8">{Math.round(mediaPlayerState.volume * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[475px] h-[450px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white p-4 shadow-lg rounded-t-2xl">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-bold">Conciously</h1>
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1 bg-white/20 rounded-lg p-1">
              <button 
                onClick={() => setActiveTab('focus')}
                className={`px-3 py-1 rounded-md font-medium transition-all duration-200 text-sm ${
                  activeTab === 'focus' 
                    ? 'bg-white text-indigo-700 shadow-md' 
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Focus
              </button>
              <button 
                onClick={() => setActiveTab('break')}
                className={`px-3 py-1 rounded-md font-medium transition-all duration-200 text-sm ${
                  activeTab === 'break' 
                    ? 'bg-white text-purple-700 shadow-md' 
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Break
              </button>
            </div>
            <button
              onClick={onLogout}
              className="p-1 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
        
        {/* Sub Navigation */}
        <div className="flex space-x-1 mt-3 bg-white/10 rounded-lg p-1">
          <button 
            onClick={() => setActivePanel('timer')}
            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
              activePanel === 'timer' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Timer
          </button>
          {activeTab === 'focus' && (
            <button 
              onClick={() => setActivePanel('sounds')}
              className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                activePanel === 'sounds' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              Sounds
            </button>
          )}
          {activeTab === 'break' && (
            <button 
              onClick={() => setActivePanel('breaks')}
              className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                activePanel === 'breaks' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              Break Library
            </button>
          )}
          <button 
            onClick={() => setActivePanel('tabstash')}
            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
              activePanel === 'tabstash' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Tab Stash
          </button>
          <button 
            onClick={() => setActivePanel('blocker')}
            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
              activePanel === 'blocker' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Site Control
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
        {/* Timer Panel */}
        {activePanel === 'timer' && (
          <div className="flex flex-col items-center justify-center h-full space-y-6">
            <div className="text-center relative">
              {/* Circular Progress */}
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    className="text-slate-200"
                  />
                  {/* Progress Circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    className={activeTab === 'focus' 
                      ? 'text-indigo-500' 
                      : 'text-purple-500'
                    }
                    style={{
                      strokeDasharray: `${2 * Math.PI * 45}`,
                      strokeDashoffset: `${2 * Math.PI * 45 * (1 - (
                        activeTab === 'focus' 
                          ? ((25 * 60 - timeLeft) / (25 * 60))
                          : ((5 * 60 - breakTimeLeft) / (5 * 60))
                      ))}`,
                      transition: 'stroke-dashoffset 1s ease-in-out'
                    }}
                  />
                </svg>
                
                {/* Timer Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold text-slate-700 mb-1 font-mono">
                    {activeTab === 'focus' ? formatTime(timeLeft) : formatTime(breakTimeLeft)}
                  </div>
                  <div className="text-slate-500 text-sm">
                    {activeTab === 'focus' ? 'Focus Session' : selectedBreak ? selectedBreak.title : 'Break Time'}
                  </div>
                </div>
              </div>
            </div>
            
            {selectedBreak && activeTab === 'break' && (
              <div className="flex space-x-3 mb-4">
                {(selectedBreak.type === 'audio' || selectedBreak.audioUrl) && (
                  <button 
                    onClick={() => startMediaPlayer('audio')}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 text-sm disabled:opacity-50"
                    disabled={!MediaPlayerService.isMediaSupported(selectedBreak)}
                  >
                    🎵 Audio Player
                  </button>
                )}
                {(selectedBreak.type === 'video' || selectedBreak.videoUrl) && (
                  <button 
                    onClick={() => startMediaPlayer('video')}
                    className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 text-sm disabled:opacity-50"
                    disabled={!MediaPlayerService.isMediaSupported(selectedBreak)}
                  >
                    🎬 Video Player
                  </button>
                )}
                {selectedBreak.type === 'guided' && (
                  <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg shadow-md text-sm">
                    📖 Guided Activity
                  </div>
                )}
                {selectedBreak.type === 'reminder' && (
                  <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-4 py-2 rounded-lg shadow-md text-sm">
                    ⏰ Reminder
                  </div>
                )}
              </div>
            )}
            
            <div className="flex space-x-3">
              {!isPlaying ? (
                <button 
                  onClick={startTimer}
                  className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                  aria-label="Start timer"
                >
                  <Play size={20} />
                </button>
              ) : (
                <>
                  <button 
                    onClick={() => setIsPlaying(false)}
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                    aria-label="Pause timer"
                  >
                    <Pause size={20} />
                  </button>
                  <button 
                    onClick={resetTimer}
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                    aria-label="Reset timer"
                  >
                    <Square size={20} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Sounds Panel */}
        {activePanel === 'sounds' && activeTab === 'focus' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-700">Ambient Sounds</h2>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    soundEnabled 
                      ? 'bg-indigo-100 text-indigo-700 shadow-md' 
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                  aria-label={soundEnabled ? 'Disable sound' : 'Enable sound'}
                >
                  {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
                <span className="text-xs text-slate-600">
                  {selectedSounds.length} active
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {soundCards.map((sound: SoundCard, cardIndex: number) => {
                const cardHasSelectedSounds = selectedSounds.some(s => s.cardIndex === cardIndex);
                return (
                  <div 
                    key={sound.name}
                    className={`border border-slate-200 rounded-xl cursor-pointer transition-all duration-200 ${
                      expandedSoundCard === cardIndex 
                        ? 'bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-300 shadow-lg' 
                        : cardHasSelectedSounds
                        ? 'bg-gradient-to-br from-indigo-25 to-indigo-50 border-indigo-200 shadow-md'
                        : 'bg-white shadow-md hover:shadow-lg hover:scale-105'
                    }`}
                  >
                    <div 
                      onClick={() => setExpandedSoundCard(expandedSoundCard === cardIndex ? null : cardIndex)}
                      className="p-3"
                    >
                      <div className="w-full h-16 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg mb-2 flex items-center justify-center relative">
                        <span className="text-slate-600 font-medium text-sm">{sound.name}</span>
                        {cardHasSelectedSounds && (
                          <div className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                    
                    {expandedSoundCard === cardIndex && (
                      <div className="px-3 pb-3 max-h-48 overflow-y-auto">
                        <div className="space-y-2">
                          {sound.variants.map((variant: string, variantIndex: number) => {
                            const isSelected = isSoundSelected(cardIndex, variantIndex);
                            const currentVolume = getSoundVolume(cardIndex, variantIndex);
                            const isPlaying = isSoundPlaying(cardIndex, variantIndex);
                            
                            return (
                              <div key={variant} className="space-y-1">
                                <div
                                  className={`w-full text-left px-2 py-1 rounded text-xs transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'bg-indigo-200 text-indigo-800 border border-indigo-300'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-transparent'
                                  }`}
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    toggleSoundVariant(cardIndex, variantIndex);
                                  }}
                                >
                                  <div className="flex items-center justify-between">
                                    <span>{variant}</span>
                                    {isSelected && (
                                      <button
                                        onClick={(e: React.MouseEvent) => {
                                          e.stopPropagation();
                                          toggleSoundPlayback(cardIndex, variantIndex);
                                        }}
                                        className="text-indigo-600 hover:text-indigo-800 ml-1"
                                        aria-label={isPlaying ? 'Pause sound' : 'Play sound'}
                                      >
                                        {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                                      </button>
                                    )}
                                  </div>
                                </div>
                                
                                {isSelected && (
                                  <div className="flex items-center space-x-2 px-2 py-1 bg-indigo-50 rounded">
                                    <Volume2 size={10} className="text-indigo-600" />
                                    <input 
                                      type="range" 
                                      min="0" 
                                      max="100" 
                                      value={currentVolume}
                                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                        e.stopPropagation();
                                        updateSoundVolume(cardIndex, variantIndex, Number(e.target.value));
                                      }}
                                      className="flex-1 h-1"
                                      aria-label={`Volume for ${variant}`}
                                    />
                                    <span className="text-xs text-indigo-600 w-6">{currentVolume}%</span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        
                        {selectedSounds.filter(s => s.cardIndex === cardIndex).length > 0 && (
                          <div className="mt-2 pt-2 border-t border-indigo-200">
                            <button
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                setSelectedSounds(prev => prev.filter(s => s.cardIndex !== cardIndex));
                              }}
                              className="text-xs text-red-600 hover:text-red-800 flex items-center space-x-1"
                            >
                              <X size={10} />
                              <span>Clear all {sound.name.toLowerCase()}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            {selectedSounds.length > 0 && (
              <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-indigo-800 text-sm">Active Sounds</h3>
                  <button
                    onClick={() => setSelectedSounds([])}
                    className="text-xs text-red-600 hover:text-red-800 flex items-center space-x-1"
                  >
                    <X size={12} />
                    <span>Clear all</span>
                  </button>
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {selectedSounds.map((sound: SelectedSound, index: number) => (
                    <div key={index} className="flex items-center justify-between text-xs bg-white p-2 rounded">
                      <span className="text-slate-700 truncate">
                        {soundCards[sound.cardIndex].name} - {soundCards[sound.cardIndex].variants[sound.variantIndex]}
                      </span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleSoundPlayback(sound.cardIndex, sound.variantIndex)}
                          className="text-indigo-600 hover:text-indigo-800"
                          aria-label={sound.isPlaying ? 'Pause' : 'Play'}
                        >
                          {sound.isPlaying ? <Pause size={10} /> : <Play size={10} />}
                        </button>
                        <span className="text-slate-500">{sound.volume}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab Stash Panel */}
        {activePanel === 'tabstash' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-700">Tab Management</h2>
              <div className="flex items-center space-x-3">
                <label className="flex items-center space-x-2 text-sm">
                  <input 
                    type="checkbox" 
                    checked={passiveStashing}
                    onChange={handlePassiveStashingChange}
                    className="rounded"
                  />
                  <span className="text-xs">Auto-stash</span>
                </label>
                <button 
                  onClick={stashTabs}
                  className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-3 py-1 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 text-sm"
                >
                  Stash Tabs
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-md">
                <h3 className="font-semibold text-slate-700 mb-2 text-sm">Active Tabs (3)</h3>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {['Conciously Extension', 'Work Dashboard', 'Project Notes'].map((tab: string, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                      <span className="text-xs text-slate-600 truncate">{tab}</span>
                      <button 
                        onClick={() => setStashedTabs(prev => [...prev, tab])}
                        className="text-indigo-600 hover:text-indigo-800 text-xs"
                      >
                        Stash
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-md">
                <h3 className="font-semibold text-slate-700 mb-2 text-sm">Stashed ({stashedTabs.length})</h3>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {stashedTabs.map((tab: string, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-indigo-50 rounded-lg">
                      <span className="text-xs text-slate-600 truncate">{tab}</span>
                      <button 
                        onClick={() => setStashedTabs(prev => prev.filter((_, i) => i !== index))}
                        className="text-red-600 hover:text-red-800"
                        aria-label="Remove stashed tab"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  {stashedTabs.length === 0 && (
                    <p className="text-slate-400 text-xs text-center py-4">No stashed tabs</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Site Blocker Panel */}
        {activePanel === 'blocker' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-700">Site Control</h2>
              <div className="flex space-x-1 bg-slate-100 rounded-lg p-1">
                <button 
                  onClick={() => setBlockerMode('blocker')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                    blockerMode === 'blocker' 
                      ? 'bg-red-500 text-white shadow-md' 
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Block Sites
                </button>
                <button 
                  onClick={() => setBlockerMode('enabler')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                    blockerMode === 'enabler' 
                      ? 'bg-green-500 text-white shadow-md' 
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Allow Only
                </button>
              </div>
            </div>

            {blockerMode === 'blocker' ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input 
                    type="text"
                    placeholder="Add site (e.g., example.com)"
                    value={newSite}
                    onChange={handleNewSiteChange}
                    className="flex-1 px-2 py-1 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <button 
                    onClick={() => {
                      if (newSite) {
                        setSiteGroups(prev => ({
                          ...prev,
                          Custom: {
                            ...prev.Custom || { sites: [], enabled: false },
                            sites: [...(prev.Custom?.sites || []), newSite]
                          }
                        }));
                        setNewSite('');
                      }
                    }}
                    className="bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                    aria-label="Add site to custom group"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                  {Object.entries(siteGroups).map(([groupName, group]: [string, SiteGroup]) => {
                    const isExpanded = expandedGroups[groupName];
                    const visibleSites = isExpanded ? group.sites : group.sites.slice(0, 3);
                    const hasMoreSites = group.sites.length > 3;
                    
                    return (
                      <div key={groupName} className={`bg-white rounded-lg p-3 border-2 shadow-sm transition-all duration-200 ${
                        group.enabled 
                          ? 'border-indigo-300 bg-indigo-50' 
                          : 'border-slate-200 hover:border-slate-300'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <h3 className={`font-semibold text-sm ${
                            group.enabled ? 'text-indigo-800' : 'text-slate-700'
                          }`}>
                            {groupName}
                          </h3>
                          <button
                            onClick={() => toggleSiteGroup(groupName)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                              group.enabled 
                                ? 'bg-indigo-600' 
                                : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                group.enabled ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                        
                        <div className="space-y-1 max-h-24 overflow-y-auto">
                          {visibleSites.map((site: string, index: number) => (
                            <div key={index} className="flex items-center justify-between text-xs">
                              <span className={`truncate ${
                                group.enabled ? 'text-indigo-700' : 'text-slate-600'
                              }`}>
                                {site}
                              </span>
                              <button 
                                onClick={() => removeSiteFromGroup(groupName, group.sites.indexOf(site))}
                                className="text-red-500 hover:text-red-700 ml-1"
                                aria-label={`Remove ${site} from ${groupName} group`}
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          ))}
                          
                          {hasMoreSites && !isExpanded && (
                            <button
                              onClick={() => toggleGroupExpansion(groupName)}
                              className={`text-xs underline hover:no-underline ${
                                group.enabled ? 'text-indigo-600 hover:text-indigo-800' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              +{group.sites.length - 3} more sites
                            </button>
                          )}
                          
                          {isExpanded && hasMoreSites && (
                            <button
                              onClick={() => toggleGroupExpansion(groupName)}
                              className={`text-xs underline hover:no-underline ${
                                group.enabled ? 'text-indigo-600 hover:text-indigo-800' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              Show less
                            </button>
                          )}
                        </div>
                        
                        <div className="mt-2">
                          <input 
                            type="text"
                            placeholder="Add site..."
                            className={`w-full px-2 py-1 text-xs border rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                              group.enabled 
                                ? 'border-indigo-300 bg-white' 
                                : 'border-slate-300 bg-white'
                            }`}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && e.currentTarget.value) {
                                addSiteToGroup(groupName, e.currentTarget.value);
                                e.currentTarget.value = '';
                              }
                            }}
                          />
                        </div>
                        
                        {group.enabled && (
                          <div className="mt-2 flex items-center space-x-1">
                            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                            <span className="text-xs text-indigo-700 font-medium">BLOCKING ACTIVE</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {showAddGroup && (
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                    <div className="flex items-center space-x-2">
                      <input 
                        type="text"
                        placeholder="New group name"
                        value={newGroupName}
                        onChange={handleNewGroupNameChange}
                        className="flex-1 px-2 py-1 text-sm border border-slate-300 rounded-lg"
                      />
                      <button 
                        onClick={addCustomGroup}
                        className="bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700 text-sm"
                      >
                        Add
                      </button>
                      <button 
                        onClick={() => setShowAddGroup(false)}
                        className="text-slate-500 hover:text-slate-700"
                        aria-label="Cancel adding group"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => setShowAddGroup(true)}
                  className="w-full bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg p-2 text-slate-600 hover:bg-slate-200 hover:border-slate-400 transition-colors text-sm"
                >
                  <Plus size={16} className="mx-auto mb-1" />
                  Add Custom Group
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                  <h3 className="font-semibold text-green-800 text-sm mb-1">Allow Only Mode</h3>
                  <p className="text-green-700 text-xs">Only these sites will be accessible.</p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input 
                    type="text"
                    placeholder="Add allowed site"
                    value={newSite}
                    onChange={handleNewSiteChange}
                    className="flex-1 px-2 py-1 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <button 
                    onClick={() => {
                      if (newSite) {
                        setEnabledSites(prev => [...prev, newSite]);
                        setNewSite('');
                      }
                    }}
                    className="bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                    aria-label="Add allowed site"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="bg-white rounded-lg p-3 border border-slate-200 shadow-sm max-h-48 overflow-y-auto">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">Allowed Sites ({enabledSites.length})</h3>
                  <div className="space-y-1">
                    {enabledSites.map((site: string, index: number) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-indigo-50 rounded">
                        <span className="text-sm text-slate-600">{site}</span>
                        <button 
                          onClick={() => setEnabledSites(prev => prev.filter((_, i) => i !== index))}
                          className="text-red-600 hover:text-red-800"
                          aria-label={`Remove ${site} from allowed sites`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Breaks Panel */}
        {activePanel === 'breaks' && activeTab === 'break' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-700">Break Activities</h2>
              <span className="text-xs text-slate-500">{getFilteredBreaks().length} activities</span>
            </div>
            
            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setBreakFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('all')}`}
              >
                All
              </button>
              <button
                onClick={() => setBreakFilter('mindful')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('mindful')}`}
              >
                Mindful
              </button>
              <button
                onClick={() => setBreakFilter('creative')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('creative')}`}
              >
                Creative
              </button>
              <button
                onClick={() => setBreakFilter('reset')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('reset')}`}
              >
                Reset
              </button>
              <button
                onClick={() => setBreakFilter('movement')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('movement')}`}
              >
                Movement
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto custom-scrollbar">
              {getFilteredBreaks().map((breakItem: BreakActivity, index: number) => (
                <div 
                  key={`${breakItem.title}-${index}`}
                  className={`bg-white rounded-xl p-3 border border-slate-200 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer transform hover:scale-105 ${
                    selectedBreak?.title === breakItem.title ? 'ring-2 ring-purple-500 bg-purple-50' : ''
                  }`}
                  onClick={() => handleBreakSelect(breakItem)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(breakItem.category)}`}>
                      {breakItem.category}
                    </span>
                    <span className="text-xs text-slate-500">{breakItem.duration} min</span>
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">{breakItem.title}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed">{breakItem.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-500 capitalize">{breakItem.type}</span>
                    {selectedBreak?.title === breakItem.title && (
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConciouslyExtension; 