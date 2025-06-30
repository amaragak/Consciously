import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, ChevronLeft, ChevronRight, X, Plus, Trash2, Settings, Volume2, VolumeX, SkipForward, SkipBack, Maximize2, Minimize2, LogOut, Video, Music } from 'lucide-react';
import { BreaksService, BreakActivity } from '../services/BreaksService';
import { UserPreferencesService, UserPreferences } from '../services/UserPreferencesService';
import { FocusSessionsService, FocusSession } from '../services/FocusSessionsService';
import { TabStashService } from '../services/TabStashService';
import { SitePreferencesService } from '../services/SitePreferencesService';
import { MediaPlayerService, MediaPlayerState } from '../services/MediaPlayerService';
import { AuthService } from '../services/AuthService';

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
type BreakFilter = 'all' | 'Mindfulness' | 'Creative' | 'Reset' | 'Physical';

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

// Demo video URL from CloudFront distribution
const DEMO_VIDEO_URL = `${import.meta.env.VITE_MEDIA_URL}/video/rain.mp4`;

// Break library will be loaded from BreaksService

const defaultSiteGroups: SiteGroups = {
  Social: { sites: ['facebook.com', 'instagram.com', 'twitter.com', 'linkedin.com', 'reddit.com', 'tiktok.com'], enabled: false },
  Entertainment: { sites: ['youtube.com', 'netflix.com', 'twitch.tv', 'hulu.com', 'disney.com'], enabled: false },
  News: { sites: ['cnn.com', 'bbc.com', 'reuters.com', 'nytimes.com', 'washingtonpost.com'], enabled: false },
  Shopping: { sites: ['amazon.com', 'ebay.com', 'etsy.com', 'walmart.com', 'target.com'], enabled: false },
  Gaming: { sites: ['steam.com', 'twitch.tv', 'ign.com', 'gamespot.com', 'polygon.com'], enabled: false }
};

const ConciouslyExtension: React.FC<ConciouslyExtensionProps> = ({ onLogout }) => {
  // Default site groups
  const defaultSiteGroups: SiteGroups = {
    Social: { sites: ['facebook.com', 'instagram.com', 'twitter.com', 'linkedin.com', 'reddit.com', 'tiktok.com'], enabled: false },
    Entertainment: { sites: ['youtube.com', 'netflix.com', 'twitch.tv', 'hulu.com', 'disney.com'], enabled: false },
    News: { sites: ['cnn.com', 'bbc.com', 'reuters.com', 'nytimes.com', 'washingtonpost.com'], enabled: false },
    Shopping: { sites: ['amazon.com', 'ebay.com', 'etsy.com', 'walmart.com', 'target.com'], enabled: false },
    Gaming: { sites: ['steam.com', 'twitch.tv', 'ign.com', 'gamespot.com', 'polygon.com'], enabled: false }
  };

  // State with proper TypeScript types
  const [activeTab, setActiveTab] = useState<ActiveTab>('focus');
  const [activePanel, setActivePanel] = useState<ActivePanel>('timer');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [breakTimeLeft, setBreakTimeLeft] = useState<number>(5 * 60);
  const [timerStartTime, setTimerStartTime] = useState<number | null>(null);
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

  // State for handling actual tab data
  const [tabStashData, setTabStashData] = useState<{tabId: string, title: string, url: string, favicon?: string}[]>([]);
  const [activeTabs, setActiveTabs] = useState<{id?: number, title?: string, url?: string, favIconUrl?: string}[]>([]);

  // Add user name state
  const [userName, setUserName] = useState<string | null>(null);

  // Timer persistence functions
  const saveTimerState = async () => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      const timerState = {
        isPlaying,
        timeLeft,
        breakTimeLeft,
        activeTab,
        timerStartTime,
        selectedBreak: selectedBreak ? {
          breakId: selectedBreak.breakId,
          title: selectedBreak.title,
          breakType: selectedBreak.breakType
        } : null,
        lastUpdate: Date.now()
      };
      
      try {
        await chrome.storage.local.set({ timerState });
        console.log('Timer state saved:', timerState);
      } catch (error) {
        console.error('Failed to save timer state:', error);
      }
    }
  };

  const loadTimerState = async () => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      try {
        const result = await chrome.storage.local.get(['timerState']);
        if (result.timerState) {
          const state = result.timerState;
          console.log('Loaded timer state:', state);
          
          // If timer was playing, calculate elapsed time and update
          if (state.isPlaying && state.timerStartTime && state.lastUpdate) {
            const now = Date.now();
            const elapsedSinceLastUpdate = Math.floor((now - state.lastUpdate) / 1000);
            
            if (state.activeTab === 'focus') {
              const newTimeLeft = Math.max(0, state.timeLeft - elapsedSinceLastUpdate);
              setTimeLeft(newTimeLeft);
              
              if (newTimeLeft === 0) {
                // Timer finished while popup was closed
                setIsPlaying(false);
                setActiveTab('break');
                setActivePanel('breaks');
                setTimerStartTime(null);
                if (currentSession) {
                  FocusSessionsService.completeSession(currentSession.sessionId, true);
                  setCurrentSession(null);
                }
              } else {
                setIsPlaying(true);
                setTimeLeft(newTimeLeft);
                setTimerStartTime(state.timerStartTime);
              }
            } else if (state.activeTab === 'break') {
              const newBreakTimeLeft = Math.max(0, state.breakTimeLeft - elapsedSinceLastUpdate);
              setBreakTimeLeft(newBreakTimeLeft);
              
              if (newBreakTimeLeft === 0) {
                // Break timer finished while popup was closed
                setIsPlaying(false);
                setTimerStartTime(null);
                if (currentSession) {
                  FocusSessionsService.completeSession(currentSession.sessionId, true);
                  setCurrentSession(null);
                }
              } else {
                setIsPlaying(true);
                setBreakTimeLeft(newBreakTimeLeft);
                setTimerStartTime(state.timerStartTime);
              }
            }
            
            setActiveTab(state.activeTab);
            
            // Restore selected break if it exists
            if (state.selectedBreak) {
              // Find the break in the library by breakId
              const foundBreak = breakLibrary.find(b => b.breakId === state.selectedBreak.breakId);
              if (foundBreak) {
                setSelectedBreak(foundBreak);
              }
            }
          } else {
            // Timer was not playing, just restore the state
            setTimeLeft(state.timeLeft);
            setBreakTimeLeft(state.breakTimeLeft);
            setActiveTab(state.activeTab);
            setIsPlaying(false);
            setTimerStartTime(null);
          }
        }
      } catch (error) {
        console.error('Failed to load timer state:', error);
      }
    }
  };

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

      // Load site preferences - first from Chrome storage for immediate UI, then sync with backend
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.sync.get(['siteGroups', 'blockerMode', 'enabledSites'], (chromeResult) => {
          console.log('Loaded from Chrome storage:', chromeResult);
          
          // Use stored data or fallback to defaults
          const loadedGroups = chromeResult.siteGroups || defaultSiteGroups;
          const loadedMode = chromeResult.blockerMode || 'blocker';
          const loadedSites = chromeResult.enabledSites || ['github.com', 'stackoverflow.com'];
          
          // Merge stored groups with defaults to ensure all groups exist
          const mergedGroups = { ...defaultSiteGroups };
          if (chromeResult.siteGroups) {
            Object.keys(chromeResult.siteGroups).forEach(groupName => {
              mergedGroups[groupName] = chromeResult.siteGroups[groupName];
            });
          }
          
          setSiteGroups(mergedGroups);
          setBlockerMode(loadedMode);
          setEnabledSites(loadedSites);
          
          console.log('Applied site groups:', mergedGroups);
          console.log('Applied blocker mode:', loadedMode);
          console.log('Applied enabled sites:', loadedSites);
        });
      }

      // Also load from backend and sync (but don't overwrite recent user changes)
      try {
        const sitePrefsResult = await SitePreferencesService.getSitePreferences();
        if (sitePrefsResult.success && sitePrefsResult.data) {
          console.log('Loaded from backend:', sitePrefsResult.data);
          
          // Only update Chrome storage with backend data, don't update UI state immediately
          // This prevents overwriting user changes that happened during the backend call
          if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.sync.set({
              backendSiteGroups: sitePrefsResult.data.siteGroups,
              backendBlockerMode: sitePrefsResult.data.blockerMode,
              backendEnabledSites: sitePrefsResult.data.enabledSites
            });
          }
          
          console.log('Backend data cached, UI state preserved');
        }
      } catch (error) {
        console.log('Backend not available, using Chrome storage only:', error);
      }

      // Load stashed tabs
      const tabsResult = await TabStashService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        setTabStashData(tabsResult.data.tabs);
        setStashedTabs(tabsResult.data.tabs.map(tab => tab.title));
      }

      // Load active browser tabs
      loadActiveTabs();

      // Load user name
      const name = await AuthService.getCurrentUserName();
      setUserName(name);
      
      // Load persisted timer state after break library is loaded
      await loadTimerState();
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

  // Save timer state whenever timer-related state changes
  useEffect(() => {
    if (breakLibrary.length > 0) { // Only save after initial load is complete
      saveTimerState();
    }
  }, [isPlaying, timeLeft, breakTimeLeft, activeTab, timerStartTime, selectedBreak]);

  // Function to load active browser tabs
  const loadActiveTabs = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({currentWindow: true}, (tabs) => {
        const filteredTabs = tabs.filter(tab => 
          !tab.pinned && 
          tab.url && 
          !tab.url.startsWith('chrome://') &&
          !tab.url.startsWith('chrome-extension://') &&
          !tab.url.startsWith('moz-extension://') &&
          !tab.url.startsWith('edge-extension://')
        );
        setActiveTabs(filteredTabs);
      });
    }
  };

  // Refresh active tabs when tab stash panel is active
  useEffect(() => {
    if (activePanel === 'tabstash') {
      loadActiveTabs();
      // Set up interval to refresh active tabs
      const interval = setInterval(loadActiveTabs, 2000); // Refresh every 2 seconds
      return () => clearInterval(interval);
    }
  }, [activePanel]);

  // Function to notify all tabs about blocking rule changes
  const notifyTabsOfBlockingChanges = (siteGroups: SiteGroups, blockerMode: BlockerMode, enabledSites: string[]) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          if (tab.id && tab.url && !tab.url.startsWith('chrome://')) {
            chrome.tabs.sendMessage(tab.id, {
              action: 'updateBlockingRules',
              siteGroups,
              blockerMode,
              enabledSites
            }).catch(() => {
              // Ignore errors for tabs that don't have content script
            });
          }
        });
      });
    }
  };

  // Function to stash a single tab
  const stashSingleTab = async (tab: {id?: number, title?: string, url?: string, favIconUrl?: string}) => {
    if (!tab.title || !tab.url || !tab.id) {
      console.error('Invalid tab data for stashing:', tab);
      return;
    }
    
    console.log('Stashing single tab:', tab.title, tab.url);
    
    try {
      // Add to backend/storage first
      const result = await TabStashService.stashTab({
        title: tab.title,
        url: tab.url,
        favicon: tab.favIconUrl
      });
      
      if (result.success) {
        console.log('Tab stashed successfully, will close browser tab:', tab.id);
        
        // Update UI state immediately to show tab has been stashed
        setTabStashData(prev => [...prev, {
          tabId: result.data?.tabId || `temp-${Date.now()}`,
          title: tab.title || 'Untitled',
          url: tab.url || '',
          favicon: tab.favIconUrl
        }]);
        
        // Remove from active tabs immediately
        setActiveTabs(prev => prev.filter(activeTab => activeTab.id !== tab.id));
        
        // Close the browser tab with a small delay to prevent popup from closing
        setTimeout(() => {
          if (typeof chrome !== 'undefined' && chrome.tabs) {
            chrome.tabs.remove(tab.id!, () => {
              if (chrome.runtime.lastError) {
                console.error('Error closing tab:', chrome.runtime.lastError);
                // If tab close failed, reload to get accurate state
                loadActiveTabs();
                loadStashedTabs();
              } else {
                console.log('Tab closed successfully');
                // Refresh data from backend after successful close
                setTimeout(() => {
                  loadStashedTabs();
                }, 200);
              }
            });
          }
        }, 50); // Small delay to prevent extension popup from closing
        
      } else {
        console.error('Failed to stash tab:', result);
      }
    } catch (error) {
      console.error('Error stashing tab:', error);
    }
  };

  // Timer Effect - Updated to open break library when focus timer ends
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && !showMediaPlayer) {
      if (activeTab === 'focus' && timeLeft > 0) {
        interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      } else if (activeTab === 'break' && breakTimeLeft > 0) {
        interval = setInterval(() => setBreakTimeLeft(prev => prev - 1), 1000);
      }
    }
    if (timeLeft === 0) {
      // Focus timer finished - open break library
      setIsPlaying(false);
      setTimerStartTime(null);
      setActiveTab('break');
      setActivePanel('breaks');
      
      // Clear background alarms
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({action: 'stopTimer'}, (response) => {
          console.log('Timer alarms cleared on completion:', response);
        });
      }
      
      if (currentSession) {
        FocusSessionsService.completeSession(currentSession.sessionId, true);
        setCurrentSession(null);
      }
    } else if (breakTimeLeft === 0) {
      setIsPlaying(false);
      setTimerStartTime(null);
      
      // Clear background alarms
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({action: 'stopTimer'}, (response) => {
          console.log('Break timer alarms cleared on completion:', response);
        });
      }
      
      if (currentSession) {
        FocusSessionsService.completeSession(currentSession.sessionId, true);
        setCurrentSession(null);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, timeLeft, breakTimeLeft, activeTab, showMediaPlayer, currentSession]);

  // Helper function to save site preferences to backend (updated version)
  const saveSitePreferencesUpdated = async (updates: {
    siteGroups?: SiteGroups;
    blockerMode?: BlockerMode;
    enabledSites?: string[];
  }) => {
    const updatedPrefs = {
      siteGroups: updates.siteGroups || siteGroups,
      blockerMode: updates.blockerMode || blockerMode,
      enabledSites: updates.enabledSites || enabledSites
    };
    
    // Update Chrome storage immediately for instant UI feedback
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.set({
        siteGroups: updatedPrefs.siteGroups,
        blockerMode: updatedPrefs.blockerMode,
        enabledSites: updatedPrefs.enabledSites,
        lastUpdate: Date.now() // Add timestamp to track when user made changes
      });
      console.log('Saved to Chrome storage with timestamp:', updatedPrefs);
    }
    
    // Notify all tabs about the change immediately
    notifyTabsOfBlockingChanges(updatedPrefs.siteGroups, updatedPrefs.blockerMode, updatedPrefs.enabledSites);
    
    // Save to backend in background
    try {
      await SitePreferencesService.updateSitePreferences(updatedPrefs);
      console.log('Saved to backend:', updatedPrefs);
    } catch (error) {
      console.log('Backend save failed, but Chrome storage updated:', error);
    }
  };

  // Helper Functions
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const resetTimer = (): void => {
    setIsPlaying(false);
    setTimerStartTime(null);
    
    // Clear background alarms
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({action: 'stopTimer'}, (response) => {
        console.log('Timer alarms cleared:', response);
      });
    }
    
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
    setTimerStartTime(Date.now());
    
    // Set up background alarms for overlay notifications
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      if (activeTab === 'focus') {
        chrome.runtime.sendMessage({action: 'startFocusTimer'}, (response) => {
          console.log('Focus timer alarms set:', response);
        });
      } else {
        chrome.runtime.sendMessage({action: 'startBreakTimer'}, (response) => {
          console.log('Break timer alarms set:', response);
        });
      }
    }
    
    if (activeTab === 'focus' && !currentSession) {
      // Start a new focus session
      const sessionResult = await FocusSessionsService.createSession({
        sessionType: 'focus',
        duration: timeLeft,
        activeTab: 'focus'
      });
      if (sessionResult.success && sessionResult.data) {
        setCurrentSession(sessionResult.data);
      }
    }
  };

  const handleBreakSelect = (breakItem: BreakActivity): void => {
    setSelectedBreak(breakItem);
    setActivePanel('timer'); // Switch to timer component
    
    // Reset break timer to selected break duration if available
    if (breakItem.duration) {
      setBreakTimeLeft(breakItem.duration * 60); // Convert minutes to seconds
    } else {
      setBreakTimeLeft(userPreferences?.breakTime || 5 * 60);
    }
  };

  const startMediaPlayer = async (type: 'audio' | 'video'): Promise<void> => {
    if (!selectedBreak) return;
    
    setMediaPlayerType(type);
    setShowMediaPlayer(true);
    setIsPlaying(false); // Pause timer when media player opens
    
    // Initialize media service
    if (type === 'audio') {
      await MediaPlayerService.playAudio(selectedBreak);
    }
  };

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      Mindfulness: 'from-blue-500 to-indigo-600',
      Creative: 'from-purple-500 to-pink-600',
      Reset: 'from-green-500 to-emerald-600',
      Physical: 'from-red-500 to-orange-600'
    };
    return colors[category] || 'from-gray-500 to-slate-600';
  };

  const getFilterButtonColor = (filter: BreakFilter): string => {
    if (breakFilter === filter) {
      const colors: Record<string, string> = {
        all: 'bg-slate-600',
        Mindfulness: 'bg-blue-600',
        Creative: 'bg-purple-600',
        Reset: 'bg-green-600',
        Physical: 'bg-red-600'
      };
      return `${colors[filter]} text-white`;
    }
    return 'bg-slate-100 text-slate-600 hover:bg-slate-200';
  };

  const getFilteredBreaks = (): BreakActivity[] => {
    return breakFilter === 'all' ? breakLibrary : breakLibrary.filter(item => item.breakType === breakFilter);
  };

  const toggleSiteGroup = async (groupName: string): Promise<void> => {
    console.log(`Toggling site group: ${groupName}`);
    console.log('Current state:', siteGroups[groupName]?.enabled);
    
    const newSiteGroups = {
      ...siteGroups,
      [groupName]: {
        ...siteGroups[groupName],
        enabled: !siteGroups[groupName].enabled
      }
    };
    
    console.log('New state:', newSiteGroups[groupName].enabled);
    
    // Update state immediately for instant UI feedback
    setSiteGroups(newSiteGroups);
    
    // Save to Chrome storage immediately (don't wait for backend)
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.set({
        siteGroups: newSiteGroups,
        blockerMode,
        enabledSites
      });
      console.log('Immediately saved to Chrome storage');
    }
    
    // Save to backend in background without awaiting
    saveSitePreferencesUpdated({ siteGroups: newSiteGroups }).catch(error => {
      console.log('Backend save failed for toggle:', error);
    });
  };

  const addSiteToGroup = async (groupName: string, site: string): Promise<void> => {
    const newSiteGroups = {
      ...siteGroups,
      [groupName]: {
        ...siteGroups[groupName],
        sites: [...siteGroups[groupName].sites, site]
      }
    };
    
    setSiteGroups(newSiteGroups);
    
    // Save to backend
    await saveSitePreferencesUpdated({ siteGroups: newSiteGroups });
  };

  const removeSiteFromGroup = async (groupName: string, siteIndex: number): Promise<void> => {
    const newSiteGroups = {
      ...siteGroups,
      [groupName]: {
        ...siteGroups[groupName],
        sites: siteGroups[groupName].sites.filter((_, index) => index !== siteIndex)
      }
    };
    
    setSiteGroups(newSiteGroups);
    
    // Save to backend
    await saveSitePreferencesUpdated({ siteGroups: newSiteGroups });
  };

  const addCustomGroup = async (): Promise<void> => {
    if (newGroupName && !siteGroups[newGroupName]) {
      const newSiteGroups = {
        ...siteGroups,
        [newGroupName]: { sites: [], enabled: false }
      };
      
      setSiteGroups(newSiteGroups);
      setNewGroupName('');
      setShowAddGroup(false);
      
      // Save to backend
      await saveSitePreferencesUpdated({ siteGroups: newSiteGroups });
    }
  };

  const handleBlockerModeChange = async (mode: BlockerMode): Promise<void> => {
    setBlockerMode(mode);
    
    // Save to backend
    await saveSitePreferencesUpdated({ blockerMode: mode });
  };

  const addEnabledSite = async (site: string): Promise<void> => {
    const newEnabledSites = [...enabledSites, site];
    setEnabledSites(newEnabledSites);
    
    // Save to backend
    await saveSitePreferencesUpdated({ enabledSites: newEnabledSites });
  };

  const removeEnabledSite = async (index: number): Promise<void> => {
    const newEnabledSites = enabledSites.filter((_, i) => i !== index);
    setEnabledSites(newEnabledSites);
    
    // Save to backend
    await saveSitePreferencesUpdated({ enabledSites: newEnabledSites });
  };

  const stashTabs = async (): Promise<void> => {
    // Use background script to stash tabs safely
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({action: 'stashTabs'}, (response) => {
        console.log('Stash tabs response:', response);
        if (response && response.success) {
          // Reload stashed tabs from backend
          loadStashedTabs();
          loadActiveTabs(); // Refresh active tabs list
        }
      });
    }
  };

  // Helper function to reload stashed tabs
  const loadStashedTabs = async () => {
    const tabsResult = await TabStashService.getTabs();
    if (tabsResult.success && tabsResult.data) {
      setTabStashData(tabsResult.data.tabs);
      setStashedTabs(tabsResult.data.tabs.map(tab => tab.title));
    }
  };

  const restoreTab = async (tabData: {tabId: string, url: string}): Promise<void> => {
    const result = await TabStashService.restoreTab(tabData.url);
    if (result.success) {
      // Remove from stashed tabs
      await TabStashService.deleteTab(tabData.tabId);
      
      // Reload stashed tabs
      const tabsResult = await TabStashService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        setTabStashData(tabsResult.data.tabs);
        setStashedTabs(tabsResult.data.tabs.map(tab => tab.title));
      }
    }
  };

  const deleteStashedTab = async (tabId: string): Promise<void> => {
    const result = await TabStashService.deleteTab(tabId);
    if (result.success) {
      // Reload stashed tabs
      const tabsResult = await TabStashService.getTabs();
      if (tabsResult.success && tabsResult.data) {
        setTabStashData(tabsResult.data.tabs);
        setStashedTabs(tabsResult.data.tabs.map(tab => tab.title));
      }
    }
  };

  // Sound and UI handler functions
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

  // Media Player Component - Updated UI based on provided designs
  if (showMediaPlayer && selectedBreak) {
    return (
      <div className="w-[475px] h-[415px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col text-white relative overflow-hidden">
        {/* Background image for video player */}
        {mediaPlayerType === 'video' && (
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: 'url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDc1IiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQ3NSA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0NzUiIGhlaWdodD0iNDAwIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMF8xKSIvPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDBfbGluZWFyXzBfMSIgeDE9IjAiIHkxPSIwIiB4Mj0iNDc1IiB5Mj0iNDAwIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiMyZDViNDIiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMWY0YjJmIi8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==")'
            }}
          />
        )}
        
        {/* Close button positioned absolutely */}
        <button 
          onClick={() => {
            MediaPlayerService.stop();
            setShowMediaPlayer(false);
            setIsPlaying(false);
            setMediaPlayerType(null);
          }}
          className="absolute top-4 right-4 text-white hover:text-gray-300 z-20"
          aria-label="Close media player"
        >
          <X size={24} />
        </button>

        {/* Video Player Screen */}
        {mediaPlayerType === 'video' ? (
          <div className="flex-1 flex flex-col relative">
            {/* Video Screen Area */}
            <div className="flex-1 relative bg-black">
              {/* Actual video element */}
              <video 
                ref={(videoElement) => {
                  if (videoElement) {
                    // Set video source to demo video
                    videoElement.src = DEMO_VIDEO_URL;

                    // Add error handling and debugging
                    videoElement.addEventListener('loadstart', () => {
                      console.log('Video loadstart:', DEMO_VIDEO_URL);
                    });
                    
                    videoElement.addEventListener('canplay', () => {
                      console.log('Video canplay:', DEMO_VIDEO_URL);
                    });
                    
                    videoElement.addEventListener('error', (e) => {
                      console.error('Video error:', e);
                      console.error('Video error details:', videoElement.error);
                      console.error('Video networkState:', videoElement.networkState);
                      console.error('Video readyState:', videoElement.readyState);
                    });
                    
                    videoElement.addEventListener('abort', () => {
                      console.log('Video abort:', DEMO_VIDEO_URL);
                    });
                    
                    videoElement.addEventListener('stalled', () => {
                      console.log('Video stalled:', DEMO_VIDEO_URL);
                    });
                  }
                }}
                className="w-full h-full object-cover"
                controls={false}
                playsInline
                muted
                poster="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDc1IiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQ3NSAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0NzUiIGhlaWdodD0iMzAwIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMF8xKSIvPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDBfbGluZWFyXzBfMSIgeDE9IjAiIHkxPSIwIiB4Mj0iNDc1IiB5Mj0iMzAwIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiMyZDViNDIiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMWY0YjJmIi8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=="
              />
              
              {/* Video overlay with title */}
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                <div className="text-center">
                  <h3 className="text-2xl font-semibold mb-2">{selectedBreak.title}</h3>
                  <p className="text-sm opacity-80">Video Content</p>
                </div>
              </div>
            </div>
            
            {/* Video Controls Bar */}
            <div className="bg-black bg-opacity-80 p-3 space-y-2">
              {/* Progress bar */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-2 text-sm">
                  <span>{MediaPlayerService.formatTime(mediaPlayerState.currentTime)}</span>
                  <span>{MediaPlayerService.formatTime(mediaPlayerState.duration)}</span>
                </div>
                <div className="bg-gray-600 rounded-full h-1 cursor-pointer"
                     onClick={(e) => {
                       const rect = e.currentTarget.getBoundingClientRect();
                       const clickX = e.clientX - rect.left;
                       const percentage = clickX / rect.width;
                       const seekTime = percentage * mediaPlayerState.duration;
                       MediaPlayerService.seekTo(seekTime);
                     }}>
                  <div 
                    className="h-1 rounded-full bg-purple-500"
                    style={{ 
                      width: `${mediaPlayerState.duration > 0 ? (mediaPlayerState.currentTime / mediaPlayerState.duration) * 100 : 0}%` 
                    }}
                  ></div>
                </div>
              </div>
              
              {/* Control buttons */}
              <div className="flex items-center justify-center space-x-4">
                <button 
                  onClick={() => MediaPlayerService.seekTo(Math.max(0, mediaPlayerState.currentTime - 10))}
                  className="text-white hover:text-gray-300 transition-colors"
                  aria-label="Skip backward 10 seconds"
                >
                  <SkipBack size={20} />
                </button>
                <button 
                  onClick={() => {
                    if (mediaPlayerState.isPlaying) {
                      MediaPlayerService.pause();
                    } else {
                      MediaPlayerService.resume();
                    }
                  }}
                  className="bg-purple-600 hover:bg-purple-700 p-3 rounded-full transition-colors"
                  aria-label={mediaPlayerState.isPlaying ? 'Pause' : 'Play'}
                >
                  {mediaPlayerState.isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                <button 
                  onClick={() => MediaPlayerService.seekTo(Math.min(mediaPlayerState.duration, mediaPlayerState.currentTime + 10))}
                  className="text-white hover:text-gray-300 transition-colors"
                  aria-label="Skip forward 10 seconds"
                >
                  <SkipForward size={20} />
                </button>
                <button 
                  className="text-white hover:text-gray-300 transition-colors"
                  aria-label="Volume control"
                >
                  <Volume2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Audio Player */
          <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-10" 
               style={{ backgroundColor: '#1e293b' }}>
            
            {/* Audio visualization */}
            <div className="w-32 h-32 bg-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xl">
              <div className="text-center">
                <div className="w-16 h-1 bg-white/30 rounded-full mb-1 mx-auto"></div>
                <div className="w-12 h-1 bg-white/50 rounded-full mb-1 mx-auto"></div>
                <div className="w-8 h-1 bg-white/70 rounded-full mx-auto"></div>
              </div>
            </div>
            
            <h3 className="text-2xl font-semibold mb-2 text-center">{selectedBreak.title}</h3>
            
            {/* Progress bar */}
            <div className="w-full max-w-md mb-6">
              <div className="flex items-center justify-between mb-2 text-sm">
                <span>{MediaPlayerService.formatTime(mediaPlayerState.currentTime)}</span>
                <span>{MediaPlayerService.formatTime(mediaPlayerState.duration)}</span>
              </div>
              <div className="bg-gray-400 rounded-full h-1 cursor-pointer"
                   onClick={(e) => {
                     const rect = e.currentTarget.getBoundingClientRect();
                     const clickX = e.clientX - rect.left;
                     const percentage = clickX / rect.width;
                     const seekTime = percentage * mediaPlayerState.duration;
                     MediaPlayerService.seekTo(seekTime);
                   }}>
                <div 
                  className="h-1 rounded-full bg-purple-500"
                  style={{ 
                    width: `${mediaPlayerState.duration > 0 ? (mediaPlayerState.currentTime / mediaPlayerState.duration) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </div>
            
            {/* Control buttons */}
            <div className="flex items-center justify-center space-x-6 mb-6">
              <button 
                onClick={() => MediaPlayerService.seekTo(Math.max(0, mediaPlayerState.currentTime - 10))}
                className="text-white hover:text-gray-300 transition-colors"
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
                className="bg-purple-600 hover:bg-purple-700 p-4 rounded-full transition-colors"
                aria-label={mediaPlayerState.isPlaying ? 'Pause' : 'Play'}
              >
                {mediaPlayerState.isPlaying ? <Pause size={28} /> : <Play size={28} />}
              </button>
              <button 
                onClick={() => MediaPlayerService.seekTo(Math.min(mediaPlayerState.duration, mediaPlayerState.currentTime + 10))}
                className="text-white hover:text-gray-300 transition-colors"
                aria-label="Skip forward 10 seconds"
              >
                <SkipForward size={24} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-[475px] h-[435px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white p-4 shadow-lg rounded-t-2xl">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-bold">conciously</h1>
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
              className="p-1 text-white/70 hover:text-white hover:bg-white/10 rounded-md transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
        
        {/* Sub Navigation */}
        <div className="flex mt-3 bg-white/10 rounded-lg p-1">
          <button 
            onClick={() => setActivePanel('timer')}
            className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
              activePanel === 'timer' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Timer
          </button>
          {activeTab === 'focus' && (
            <button 
              onClick={() => setActivePanel('sounds')}
              className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
                activePanel === 'sounds' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              Sounds
            </button>
          )}
          {activeTab === 'break' && (
            <button 
              onClick={() => setActivePanel('breaks')}
              className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
                activePanel === 'breaks' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              Break Library
            </button>
          )}
          <button 
            onClick={() => setActivePanel('tabstash')}
            className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
              activePanel === 'tabstash' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Tab Stash
          </button>
          <button 
            onClick={() => setActivePanel('blocker')}
            className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-all ${
              activePanel === 'blocker' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Site Control
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-3 overflow-y-auto custom-scrollbar">
        {/* Timer Panel */}
        {activePanel === 'timer' && (
          <div className="flex flex-col items-center justify-center h-full space-y-3">            
            <div className="text-center relative">
              {/* Circular Progress */}
              <div className="relative w-[270px] h-[270px] flex items-center justify-center">
                <svg className="w-[270px] h-[270px] transform -rotate-90" viewBox="0 0 100 100">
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
                  <div className="text-5xl font-bold text-slate-700 mb-2 font-mono">
                    {activeTab === 'focus' ? formatTime(timeLeft) : formatTime(breakTimeLeft)}
                  </div>
                  <div className="text-slate-500 text-xs mb-3">
                    {activeTab === 'focus' ? 'Focus Session' : selectedBreak ? selectedBreak.title : 'Break Time'}
                  </div>
                  
                  {/* Play/Pause Button Inside Circle */}
                  <div className="mb-2">
                    {!isPlaying ? (
                      <button 
                        onClick={startTimer}
                        className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white p-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                        aria-label="Start timer"
                      >
                        <Play size={16} />
                      </button>
                    ) : (
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => {
                            setIsPlaying(false);
                            setTimerStartTime(null);
                            
                            // Clear background alarms when paused
                            if (typeof chrome !== 'undefined' && chrome.runtime) {
                              chrome.runtime.sendMessage({action: 'stopTimer'}, (response) => {
                                console.log('Timer alarms cleared on pause:', response);
                              });
                            }
                          }}
                          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                          aria-label="Pause timer"
                        >
                          <Pause size={14} />
                        </button>
                        <button 
                          onClick={resetTimer}
                          className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                          aria-label="Reset timer"
                        >
                          <Square size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Audio and video buttons inside timer circle, under play button */}
                  {selectedBreak && activeTab === 'break' && (
                    <div className="flex justify-center space-x-2">
                      <button 
                        onClick={() => startMediaPlayer('audio')}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-1.5 rounded-full shadow-md transition-all duration-200"
                        title="Audio Player"
                      >
                        <Music size={12} />
                      </button>
                      <button 
                        onClick={() => startMediaPlayer('video')}
                        className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white p-1.5 rounded-full shadow-md transition-all duration-200"
                        title="Video Player"
                      >
                        <Video size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sounds Panel */}
        {activePanel === 'sounds' && activeTab === 'focus' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-700">Ambient Sounds</h2>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-2 rounded-xl transition-all duration-200 ${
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
                    className={`border border-slate-200 rounded-2xl cursor-pointer transition-all duration-200 ${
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
                      <div className="w-full h-16 bg-gradient-to-br from-slate-200 to-slate-300 rounded-xl mb-2 flex items-center justify-center relative">
                        <span className="text-slate-600 font-medium text-sm">{sound.name}</span>
                        {cardHasSelectedSounds && (
                          <div className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                    
                    {expandedSoundCard === cardIndex && (
                      <div className="px-3 pb-3 max-h-40 overflow-y-auto custom-scrollbar">
                        <div className="space-y-2">
                          {sound.variants.map((variant: string, variantIndex: number) => {
                            const isSelected = isSoundSelected(cardIndex, variantIndex);
                            const currentVolume = getSoundVolume(cardIndex, variantIndex);
                            const isPlaying = isSoundPlaying(cardIndex, variantIndex);
                            
                            return (
                              <div key={variant} className="space-y-1">
                                <div
                                  className={`w-full text-left px-2 py-1 rounded-xl text-xs transition-colors cursor-pointer ${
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
                                        className="text-indigo-600 hover:text-indigo-800 ml-1 p-1 rounded-full hover:bg-indigo-100"
                                        aria-label={isPlaying ? 'Pause sound' : 'Play sound'}
                                      >
                                        {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                                      </button>
                                    )}
                                  </div>
                                </div>
                                
                                {isSelected && (
                                  <div className="flex items-center space-x-2 px-2 py-1 bg-indigo-50 rounded-xl">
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
                              className="text-xs text-red-600 hover:text-red-800 flex items-center space-x-1 p-1 rounded-lg hover:bg-red-50"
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
              <div className="bg-indigo-50 rounded-2xl p-3 border border-indigo-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-indigo-800 text-sm">Active Sounds</h3>
                  <button
                    onClick={() => setSelectedSounds([])}
                    className="text-xs text-red-600 hover:text-red-800 flex items-center space-x-1 p-1 rounded-lg hover:bg-red-50"
                  >
                    <X size={12} />
                    <span>Clear all</span>
                  </button>
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {selectedSounds.map((sound: SelectedSound, index: number) => (
                    <div key={index} className="flex items-center justify-between text-xs bg-white p-2 rounded-xl">
                      <span className="text-slate-700 truncate">
                        {soundCards[sound.cardIndex].name} - {soundCards[sound.cardIndex].variants[sound.variantIndex]}
                      </span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleSoundPlayback(sound.cardIndex, sound.variantIndex)}
                          className="text-indigo-600 hover:text-indigo-800 p-1 rounded-full hover:bg-indigo-100"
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
                    className="rounded-md"
                  />
                  <span className="text-xs">Auto-stash</span>
                </label>
                <button 
                  onClick={stashTabs}
                  className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-3 py-1 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 text-sm"
                >
                  Stash Tabs
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-3 border border-slate-200 rounded-2xl shadow-md">
                <h3 className="font-semibold text-slate-700 mb-2 text-sm">Active Tabs ({activeTabs.length})</h3>
                <div className="space-y-1 max-h-44 overflow-y-auto custom-scrollbar">
                  {activeTabs.map((tab, index) => (
                    <div key={tab.id || index} className="flex items-center justify-between p-2 bg-slate-50 rounded-xl">
                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                        {tab.favIconUrl && (
                          <img 
                            src={tab.favIconUrl} 
                            alt="" 
                            className="w-4 h-4 flex-shrink-0 rounded"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                        <span className="text-xs text-slate-600 truncate" title={tab.title}>
                          {tab.title || 'Untitled'}
                        </span>
                      </div>
                      <button 
                        onClick={() => stashSingleTab(tab)}
                        className="text-indigo-600 hover:text-indigo-800 text-xs flex-shrink-0 ml-2 px-2 py-1 rounded-lg hover:bg-indigo-50"
                        title="Stash this tab"
                      >
                        Stash
                      </button>
                    </div>
                  ))}
                  {activeTabs.length === 0 && (
                    <p className="text-slate-400 text-xs text-center py-4">No active tabs</p>
                  )}
                </div>
              </div>

              <div className="bg-white p-3 border border-slate-200 rounded-2xl shadow-md">
                <h3 className="font-semibold text-slate-700 mb-2 text-sm">Stashed ({tabStashData.length})</h3>
                <div className="space-y-1 max-h-44 overflow-y-auto custom-scrollbar">
                  {tabStashData.map((tab, index) => (
                    <div key={tab.tabId} className="flex items-center justify-between p-2 bg-indigo-50 rounded-xl">
                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                        {tab.favicon && (
                          <img 
                            src={tab.favicon} 
                            alt="" 
                            className="w-4 h-4 flex-shrink-0 rounded"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                        <span className="text-xs text-slate-600 truncate" title={tab.title}>
                          {tab.title}
                        </span>
                      </div>
                      <div className="flex space-x-1 flex-shrink-0">
                        <button 
                          onClick={() => restoreTab({ tabId: tab.tabId, url: tab.url })}
                          className="text-indigo-600 hover:text-indigo-800 text-xs px-2 py-1 rounded-lg hover:bg-indigo-100"
                          title="Restore tab"
                        >
                          Open
                        </button>
                        <button 
                          onClick={() => deleteStashedTab(tab.tabId)}
                          className="text-red-600 hover:text-red-800 p-1 rounded-lg hover:bg-red-50"
                          aria-label="Delete stashed tab"
                          title="Delete"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {tabStashData.length === 0 && (
                    <p className="text-slate-400 text-xs text-center py-4">No stashed tabs</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Site Blocker Panel */}
        {activePanel === 'blocker' && (
          <div className="space-y-3 h-full flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-700">Site Control</h2>
              <div className="flex space-x-1 bg-slate-100 rounded-xl p-1">
                <button 
                  onClick={() => handleBlockerModeChange('blocker')}
                  className={`px-2 py-1 text-xs font-medium rounded-lg transition-all ${
                    blockerMode === 'blocker' 
                      ? 'bg-red-700 text-white shadow-md' 
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Block Sites
                </button>
                <button 
                  onClick={() => handleBlockerModeChange('enabler')}
                  className={`px-2 py-1 text-xs font-medium rounded-lg transition-all ${
                    blockerMode === 'enabler' 
                      ? 'bg-green-700 text-white shadow-md' 
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Allow Only
                </button>
              </div>
            </div>

            {blockerMode === 'blocker' ? (
              <div className="flex-1 flex flex-col">
                <div className="flex-1 mb-3">
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
                    {Object.entries(siteGroups).map(([groupName, group]: [string, SiteGroup]) => {
                      const visibleSites = group.sites.slice(0, 2);
                      const remainingSites = group.sites.length - 2;
                      
                      return (
                        <div key={groupName} className={`bg-white p-2 border rounded-2xl shadow-sm transition-all duration-200 ${
                          group.enabled 
                            ? 'border-indigo-300 bg-indigo-50' 
                            : 'border-slate-200 hover:border-slate-300'
                        }`}>
                          <div className="flex items-center justify-between mb-1">
                            <h3 className={`font-medium text-xs ${
                              group.enabled ? 'text-indigo-800' : 'text-slate-700'
                            }`}>
                              {groupName}
                            </h3>
                            <button
                              onClick={() => toggleSiteGroup(groupName)}
                              className={`relative inline-flex h-3 w-6 items-center rounded-full transition-colors ${
                                group.enabled 
                                  ? 'bg-indigo-600' 
                                  : 'bg-gray-300'
                              }`}
                            >
                              <span
                                className={`inline-block h-2 w-2 transform rounded-full bg-white transition-transform ${
                                  group.enabled ? 'translate-x-3' : 'translate-x-0.5'
                                }`}
                              />
                            </button>
                          </div>
                          
                          <div className="space-y-1 mb-1">
                            {visibleSites.map((site: string, index: number) => (
                              <div key={index} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-1 py-0.5">
                                <span className={`truncate text-xs ${
                                  group.enabled ? 'text-indigo-700' : 'text-slate-600'
                                }`}>
                                  {site}
                                </span>
                                <button 
                                  onClick={() => removeSiteFromGroup(groupName, group.sites.indexOf(site))}
                                  className="text-red-500 hover:text-red-700 ml-1 flex-shrink-0 p-0.5 rounded hover:bg-red-100"
                                  aria-label={`Remove ${site} from ${groupName} group`}
                                >
                                  <X size={10} />
                                </button>
                              </div>
                            ))}
                            
                            {remainingSites > 0 && (
                              <div className={`text-xs px-1 py-0.5 rounded-lg ${
                                group.enabled ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                              }`}>
                                +{remainingSites} more
                              </div>
                            )}
                          </div>
                          
                          <input 
                            type="text"
                            placeholder="Add..."
                            className="w-full px-1 py-0.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                            onKeyPress={async (e) => {
                              if (e.key === 'Enter' && e.currentTarget.value) {
                                await addSiteToGroup(groupName, e.currentTarget.value);
                                e.currentTarget.value = '';
                              }
                            }}
                          />
                          
                          {group.enabled && (
                            <div className="mt-0.5 flex items-center space-x-1">
                              <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>
                              <span className="text-xs text-indigo-700 font-medium">ACTIVE</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {showAddGroup && (
                  <div className="bg-slate-50 p-3 border border-slate-200 rounded-2xl mb-2">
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
                        className="bg-indigo-600 text-white px-3 py-1 hover:bg-indigo-700 text-sm rounded-lg"
                      >
                        Add
                      </button>
                      <button 
                        onClick={() => setShowAddGroup(false)}
                        className="text-slate-500 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200"
                        aria-label="Cancel adding group"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => setShowAddGroup(true)}
                  className="w-full bg-slate-100 border-2 border-dashed border-slate-300 rounded-2xl p-2 text-slate-600 hover:bg-slate-200 hover:border-slate-400 transition-colors text-sm mt-auto"
                >
                  <Plus size={16} className="mx-auto mb-1" />
                  Add Custom Group
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <input 
                    type="text"
                    placeholder="Add allowed site"
                    value={newSite}
                    onChange={handleNewSiteChange}
                    className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <button 
                    onClick={async () => {
                      if (newSite) {
                        await addEnabledSite(newSite);
                        setNewSite('');
                      }
                    }}
                    className="bg-indigo-600 text-white px-2 py-1 rounded-lg hover:bg-indigo-700 transition-colors text-xs"
                    aria-label="Add allowed site"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <div className="bg-white p-2 border border-slate-200 rounded-2xl shadow-sm flex-1 overflow-hidden">
                  <h3 className="font-medium text-slate-700 mb-1 text-xs">Allowed Sites ({enabledSites.length})</h3>
                  <div className="space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
                    {enabledSites.map((site: string, index: number) => (
                      <div key={index} className="flex items-center justify-between p-1 bg-indigo-50 rounded-lg">
                        <span className="text-xs text-slate-600">{site}</span>
                        <button 
                          onClick={() => removeEnabledSite(index)}
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-100"
                          aria-label={`Remove ${site} from allowed sites`}
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Breaks Panel - Updated with rounded edges */}
        {activePanel === 'breaks' && activeTab === 'break' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-700">Break Activities</h2>
              <span className="text-xs text-slate-500">{getFilteredBreaks().length} activities</span>
            </div>
            
            {/* Filter Buttons - Updated with rounded edges */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setBreakFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('all')}`}
              >
                All
              </button>
              <button
                onClick={() => setBreakFilter('Mindfulness')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Mindfulness')}`}
              >
                Mindfulness
              </button>
              <button
                onClick={() => setBreakFilter('Creative')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Creative')}`}
              >
                Creative
              </button>
              <button
                onClick={() => setBreakFilter('Reset')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Reset')}`}
              >
                Reset
              </button>
              <button
                onClick={() => setBreakFilter('Physical')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Physical')}`}
              >
                Physical
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto custom-scrollbar">
              {getFilteredBreaks().map((breakItem: BreakActivity, index: number) => (
                <div 
                  key={`${breakItem.title}-${index}`}
                  className={`bg-white p-2.5 border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer h-40 flex flex-col ${
                    selectedBreak?.title === breakItem.title ? 'ring-2 ring-purple-500 bg-purple-50' : ''
                  }`}
                  onClick={() => handleBreakSelect(breakItem)}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <h3 className="font-semibold text-slate-800 text-sm pr-2 line-clamp-1">{breakItem.title}</h3>
                    <span className="text-sm font-medium text-purple-600 flex-shrink-0">{breakItem.duration}:00</span>
                  </div>
                  
                  <div className="flex-1 mb-2">
                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-4 h-16">{breakItem.description}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center space-x-1">
                      {/* Show audio and video icons for all breaks */}
                      <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        audio
                      </span>
                      <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                        video
                      </span>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(breakItem.breakType)}`}>
                      {breakItem.breakType.toLowerCase()}
                    </span>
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