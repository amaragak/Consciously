import { useState, useEffect, useRef } from "react"
import { Button } from "./components/ui/button"
import { TaskProvider, useTaskContext } from "./context/task-context"
import BreakLibrary, { Break } from "./components/break-library/break-library"
import AudioPlayer from "./components/media-player/audio-player"
import VideoPlayer from "./components/media-player/video-player"
import QuestionPopup from "./components/popups/question-popup"
import FocusSettingsPanel from "./components/focus-screen-menus/focus-settings-panel"
import WidgetsMenu from "./components/focus-screen-menus/widgets-menu"
import SoundscapesMenu from "./components/focus-screen-menus/soundscapes-menu"
import SiteBlockerMenu from "./components/focus-screen-menus/site-blocker-menu"
import TabStashMenu from "./components/focus-screen-menus/tab-stash-menu"
import CompactSettingsMenu from "./components/focus-screen-menus/compact-settings-menu"
import { Settings, CheckCircle, NotebookText, BarChart3, XCircle, Clock, Volume2, Video, Play, Pause, Square } from "lucide-react"
import TaskManager from "./components/task-panel/task-manager"
import NotesOverlay from "./components/notes-panel/notes-overlay"
import FocusStatsCompact from "./components/focus-screen-menus/focus-stats-compact"
import BreakStatsCompact from "./components/focus-screen-menus/break-stats-compact"
import Calendar from "./components/calendar/calendar"
import { useAuth } from "./context/auth-context"
import { getAuthenticatedClient } from "./lib/supabase"
import { useTheme } from "./hooks/useTheme"
import { useUserData } from "./hooks/useUserData"

type FocusMode = "FOCUS" | "BREAK"

const defaultBackgroundImage = "/1.png"

let currentSessionIdRef: string | null = null;

async function updateUserBreak(userId: string, breakId: string, updates: Record<string, any>) {
    const supabase = await getAuthenticatedClient()
    if (!supabase) return null;

    // Check for existing in-progress break session
    const { data: existing } = await supabase
        .from("user_breaks")
        .select("id")
        .eq("user_id", userId)
        .eq("break_id", breakId)
        .is("ended_at", null)
        .order("started_at", { ascending: false })
        .limit(1)
        .single();

    if (existing) {
        // Update existing session
        const updateData = {
            ...updates,
            last_activity_at: new Date().toISOString(),
            current_position: updates.current_position || 0
        }
        const { data, error } = await supabase
            .from("user_breaks")
            .update(updateData)
            .eq("id", existing.id)
            .select()
            .single();
        if (error) console.error("Error updating user break:", error);
        return data;
    } else {
        // Create new session
        const insertData = { 
            user_id: userId, 
            break_id: breakId,
            total_duration_seconds: updates.total_duration_seconds || 0,
            playback_events: [],
            ...updates 
        }
        const { data, error } = await supabase
            .from("user_breaks")
            .insert([insertData])
            .select()
            .single();
        if (error) console.error("Error inserting user break:", error);
        if (data) currentSessionIdRef = data.id;
        return data;
    }
}

async function logPlaybackEvent(sessionId: string, event: string, position: number) {
    const supabase = await getAuthenticatedClient()
    if (!supabase || !sessionId) return;

    const eventData = {
        type: event,
        position: position,
        timestamp: new Date().toISOString()
    };

    // Get current events and append new one
    const { data: session } = await supabase
        .from("user_breaks")
        .select("playback_events")
        .eq("id", sessionId)
        .single();

    const currentEvents = session?.playback_events || [];
    const updatedEvents = [...currentEvents, eventData];

    await supabase
        .from("user_breaks")
        .update({ 
            playback_events: updatedEvents,
            current_position: position,
            last_activity_at: new Date().toISOString()
        })
        .eq("id", sessionId);
}

const soundscapes = [
  {
    name: "Rain",
    icon: "🌧️",
    category: "Nature",
    subSounds: [
      { name: "Light Rain", icon: "🌦️", volume: 50 },
      { name: "Thunder", icon: "⚡", volume: 30 },
      { name: "Wind & Rain", icon: "💨", volume: 40 },
      { name: "Rain on Leaves", icon: "🍃", volume: 60 },
    ],
  },
  {
    name: "Ocean",
    icon: "🌊",
    category: "Nature",
    subSounds: [
      { name: "Gentle Waves", icon: "〰️", volume: 50 },
      { name: "Crashing Waves", icon: "🌊", volume: 40 },
      { name: "Seagulls", icon: "🕊️", volume: 20 },
      { name: "Beach Ambience", icon: "🏖️", volume: 35 },
    ],
  },
  {
    name: "Fireplace",
    icon: "🔥",
    category: "Cozy",
    subSounds: [
      { name: "Crackling Fire", icon: "🔥", volume: 50 },
      { name: "Wood Burning", icon: "🪵", volume: 45 },
      { name: "Ember Pops", icon: "✨", volume: 25 },
      { name: "Cozy Warmth", icon: "🏠", volume: 40 },
    ],
  },
  {
    name: "Forest",
    icon: "🌲",
    category: "Nature",
    subSounds: [
      { name: "Bird Songs", icon: "🐦", volume: 50 },
      { name: "Wind in Trees", icon: "🌳", volume: 40 },
      { name: "Rustling Leaves", icon: "🍂", volume: 35 },
      { name: "Forest Stream", icon: "💧", volume: 45 },
    ],
  },
]

function FocusScreenContent() {
  const { user } = useAuth()
  const { getCurrentTask, addTask } = useTaskContext()
  const theme = useTheme()
  const currentTheme = theme.getCurrentTheme()
  const userData = useUserData()
  const [imageLoaded, setImageLoaded] = useState(false)
  const [mode, setMode] = useState<"FOCUS" | "BREAK">("FOCUS")

  // Handle image loading for theme background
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
  const [time, setTime] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [intention, setIntention] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [showBreakLibrary, setShowBreakLibrary] = useState(false)
  const [selectedBreak, setSelectedBreak] = useState<Break | null>(null)
  const [showAudioPlayer, setShowAudioPlayer] = useState(false)
  const [showVideoPlayer, setShowVideoPlayer] = useState(false)
  const [isAudioMinimized, setIsAudioMinimized] = useState(false)
  const [isVideoMinimized, setIsVideoMinimized] = useState(false)
  const [showEnergyPopup, setShowEnergyPopup] = useState(false)
  const [energyPromptType, setEnergyPromptType] = useState<"start" | "end">("start")
  const [energyCallback, setEnergyCallback] = useState<((energy: number) => void) | null>(null)
  const [showMediaTypeSelection, setShowMediaTypeSelection] = useState(false)
  const [selectedMediaType, setSelectedMediaType] = useState<'audio' | 'video' | null>(null)
  const [breakStartTime, setBreakStartTime] = useState<number | null>(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [playbackPosition, setPlaybackPosition] = useState(0)
  const [minimizedAudioPosition, setMinimizedAudioPosition] = useState({ x: 0, y: 0 })
  const [minimizedVideoPosition, setMinimizedVideoPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  // Theme and appearance
  const [selectedSoundscape, setSelectedSoundscape] = useState("ocean")
  const [soundVolumes, setSoundVolumes] = useState<Record<string, number>>({})

  // Menu states - only one can be open at a time
  const [activeTopMenu, setActiveTopMenu] = useState<string | null>(null)
  const [showCompactSettings, setShowCompactSettings] = useState(false)
  const [isSettingsMinimized, setIsSettingsMinimized] = useState(false)

  // Site Blocker State
  const [blockedGroups, setBlockedGroups] = useState<
    Array<{
      id: string
      name: string
      urls: string[]
      enabled: boolean
    }>
  >([])
  const [showAddGroupPopup, setShowAddGroupPopup] = useState(false)
  const [newGroupName, setNewGroupName] = useState("")
  const [newGroupUrls, setNewGroupUrls] = useState([""])

  // New states for TaskManager and NotesOverlay visibility
  const [showTaskManager, setShowTaskManager] = useState(false)
  const [showNotesOverlay, setShowNotesOverlay] = useState(false)
  const [showFocusStatsPanel, setShowFocusStatsPanel] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)

  const intentionInputRef = useRef<HTMLInputElement>(null)
  const focusStatsButtonRef = useRef<HTMLButtonElement>(null)

  // Update intention with current task
  useEffect(() => {
    const currentTask = getCurrentTask()
    if (currentTask && mode === "FOCUS") {
      setIntention(currentTask.text)
    } else if (mode === "FOCUS" && !intention) {
      setIntention("")
    }
  }, [getCurrentTask, mode])

  // Track elapsed time when break is running
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning && mode === "BREAK") {
      interval = setInterval(() => {
        setElapsedTime(prev => {
          const newElapsed = prev + 1
          setPlaybackPosition(newElapsed)
          
          // Update position in database every 5 seconds
          if (newElapsed % 5 === 0 && user && selectedBreak && currentSessionIdRef) {
            updateUserBreak(user.id, selectedBreak.id, { 
              current_position: newElapsed,
              last_activity_at: new Date().toISOString()
            })
          }
          
          return newElapsed
        })
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, mode, user, selectedBreak])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning && time > 0) {
      interval = setInterval(() => setTime((t) => t - 1), 1000)
    } else if (isRunning && time === 0 && mode === "BREAK") {
      setIsRunning(false)
      
      // Close media players when break ends
      setShowAudioPlayer(false)
      setShowVideoPlayer(false)
      
      promptForEnergy("end", (energy) => {
        if (user && selectedBreak) {
          updateUserBreak(user.id, selectedBreak.id, {
            status: "completed",
            ended_at: new Date().toISOString(),
            energy_after: energy,
          })
        }
        handleModeChange("FOCUS")
      })
    }
    return () => clearInterval(interval)
  }, [isRunning, time, user, selectedBreak, mode])

  const promptForEnergy = (type: "start" | "end", cb: (energy: number) => void) => {
    setEnergyPromptType(type)
    setEnergyCallback(() => cb)
    setShowEnergyPopup(true)
  }

  const handleEnergySelect = (energy: string | number) => {
    setShowEnergyPopup(false)
    if (energyCallback) {
      energyCallback(Number(energy))
    }
    setEnergyCallback(null)
  }

  const startBreak = async (energy: number) => {
    if (user && selectedBreak) {
      const breakDurationSeconds = selectedBreak.duration * 60;
      updateUserBreak(user.id, selectedBreak.id, {
        energy_before: energy,
        status: "in_progress",
        started_at: new Date().toISOString(),
        break_type: selectedMediaType || 'audio',
        total_duration_seconds: breakDurationSeconds,
        current_position: 0,
        is_minimized: false
      });
    }
    
    // Start the actual audio/video playback
    if (selectedBreak) {
      try {
        if (selectedMediaType === 'video') {
          // Video will be handled by the VideoPlayer component
          console.log('Starting video playback for:', selectedBreak.title);
        } else {
          // Start audio playback via MediaPlayerService
          console.log('Starting audio playback for:', selectedBreak.title);
          const result = await MediaPlayerService.playAudio(selectedBreak);
          if (!result.success) {
            console.error('Failed to start audio playback:', result.error);
          }
        }
      } catch (error) {
        console.error('Error starting media playback:', error);
      }
    }
    
    setMode("BREAK")
    setIsRunning(true)
    setBreakStartTime(Date.now())
    setElapsedTime(0)
    setPlaybackPosition(0)
  }

  const handlePlayPauseClick = () => {
    if (!selectedBreak && mode === "BREAK") {
        setShowBreakLibrary(true)
        return
    }

    if (isRunning) {
      setIsRunning(false)
      if (user && selectedBreak) {
        updateUserBreak(user.id, selectedBreak.id, { status: "paused" })
      }
    } else {
      if (mode === "BREAK") {
        promptForEnergy("start", startBreak)
      } else {
        setIsRunning(true)
      }
    }
  }

  const handleMediaTypeSelect = (mediaType: 'audio' | 'video') => {
    setSelectedMediaType(mediaType)
    setShowMediaTypeSelection(false)
    
    // Open the respective player popup
    if (mediaType === 'video') {
      setShowVideoPlayer(true)
      setIsVideoMinimized(false)
    } else {
      setShowAudioPlayer(true)
      setIsAudioMinimized(false)
    }
  }

  const handleAudioButtonClick = () => {
    setSelectedMediaType('audio')
    setShowAudioPlayer(true)
    setIsAudioMinimized(false)
  }

  const handleVideoButtonClick = () => {
    setSelectedMediaType('video')
    setShowVideoPlayer(true)
    setIsVideoMinimized(false)
  }

  const handlePlayerPlay = () => {
    // Show energy prompt when user clicks play in the player
    promptForEnergy("start", (energy) => {
      startBreak(energy)
    })
  }

  const handleMinimizeAudio = () => {
    setIsAudioMinimized(true)
    setShowAudioPlayer(false)
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'minimize', elapsedTime);
      updateUserBreak(user.id, selectedBreak.id, { 
        is_minimized: true,
        current_position: elapsedTime
      })
    }
  }

  const handleMinimizeVideo = () => {
    setIsVideoMinimized(true)
    setShowVideoPlayer(false)
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'minimize', elapsedTime);
      updateUserBreak(user.id, selectedBreak.id, { 
        is_minimized: true,
        current_position: elapsedTime
      })
    }
  }

  const handleMaximizeAudio = () => {
    setIsAudioMinimized(false)
    setShowAudioPlayer(true)
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'maximize', elapsedTime);
      updateUserBreak(user.id, selectedBreak.id, { 
        is_minimized: false,
        current_position: elapsedTime
      })
    }
  }

  const handleMaximizeVideo = () => {
    setIsVideoMinimized(false)
    setShowVideoPlayer(true)
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'maximize', elapsedTime);
      updateUserBreak(user.id, selectedBreak.id, { 
        is_minimized: false,
        current_position: elapsedTime
      })
    }
  }

  const handleStop = () => {
    const breakDuration = elapsedTime
    setIsRunning(false)
    setBreakStartTime(null)
    setElapsedTime(0)
    setPlaybackPosition(0)
    
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'stop', breakDuration);
      updateUserBreak(user.id, selectedBreak.id, { 
        status: "cancelled", 
        ended_at: new Date().toISOString(),
        current_position: breakDuration
      })
      
      // Show energy prompt only if break ran for more than 60 seconds
      if (breakDuration >= 60) {
        setEnergyCallback(() => (energy: number) => {
          updateUserBreak(user.id, selectedBreak.id, { 
            energy_after: energy,
            status: "completed"
          })
          setShowEnergyPopup(false)
          setEnergyCallback(null)
        })
        setEnergyPromptType("end")
        setShowEnergyPopup(true)
      }
    }
    
    currentSessionIdRef = null;
    handleModeChange("FOCUS")
  }

  const handleSnooze = () => {
    const breakDuration = elapsedTime
    // Don't stop the break, just add 2 minutes to the timer
    setTime(prev => prev + 2 * 60) // Add 2 minutes
    
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'snooze', breakDuration);
      updateUserBreak(user.id, selectedBreak.id, { 
        snoozed: true,
        snooze_time: 2, // Track that 2 minutes were added (can be cumulative in database)
        current_position: breakDuration,
        last_activity_at: new Date().toISOString()
      })
    }
  }

  const handlePlayerStop = () => {
    const breakDuration = elapsedTime
    setIsRunning(false)
    setBreakStartTime(null)
    setElapsedTime(0)
    setPlaybackPosition(0)
    setShowAudioPlayer(false)
    setShowVideoPlayer(false)
    setIsAudioMinimized(false)
    setIsVideoMinimized(false)
    
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'player_stop', breakDuration);
      updateUserBreak(user.id, selectedBreak.id, { 
        status: "cancelled", 
        ended_at: new Date().toISOString(),
        current_position: breakDuration
      })
      
      // Show energy prompt only if break ran for more than 60 seconds
      if (breakDuration >= 60) {
        setEnergyCallback(() => (energy: number) => {
          updateUserBreak(user.id, selectedBreak.id, { 
            energy_after: energy,
            status: "completed"
          })
          setShowEnergyPopup(false)
          setEnergyCallback(null)
        })
        setEnergyPromptType("end")
        setShowEnergyPopup(true)
      }
    }
    
    currentSessionIdRef = null;
    setSelectedBreak(null)
    setSelectedMediaType(null)
    handleModeChange("FOCUS")
  }

  const totalTime = mode === "FOCUS" ? 25 * 60 : selectedBreak ? selectedBreak.duration * 60 : 5 * 60
  const progress = ((totalTime - time) / totalTime) * 100

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const energyLevelOptions = Array.from({ length: 10 }, (_, i) => ({
    value: i + 1,
    label: (i + 1).toString(),
  }))

  const handleModeChange = (newMode: FocusMode) => {
    setMode(newMode)
    setIsRunning(false)
    setBreakStartTime(null)
    setElapsedTime(0)
    if (newMode === "FOCUS") {
      setTime(25 * 60)
      setShowBreakLibrary(false)
      setSelectedBreak(null)
      setSelectedMediaType(null)
      setShowMediaTypeSelection(false)
      setShowAudioPlayer(false)
      setShowVideoPlayer(false)
      setIsAudioMinimized(false)
      setIsVideoMinimized(false)
    } else {
      setTime(5 * 60)
      setShowBreakLibrary(true)
    }
  }

  const focusOnIntention = () => {
    if (intentionInputRef.current) {
      intentionInputRef.current.focus()
      setIsFocused(true)
    }
  }

  const handleBreakSelect = (breakItem: any) => {
    setSelectedBreak(breakItem)
    setTime(breakItem.duration * 60)
    setShowBreakLibrary(false)
    
    // Show media type selection if both audio and video are available
    if (breakItem.audio_url && breakItem.video_url) {
      setShowMediaTypeSelection(true)
    } else if (breakItem.video_url || breakItem.media_type === 'video') {
      setSelectedMediaType('video')
    } else {
      setSelectedMediaType('audio')
    }
  }

  const toggleBreakLibrary = () => {
    setShowBreakLibrary(!showBreakLibrary)
  }

  const updateSoundVolume = (soundName: string, volume: number) => {
    setSoundVolumes((prev) => ({ ...prev, [soundName]: volume }))
  }

  // Site Blocker Functions
  const toggleBlockedGroup = (id: string) => {
    setBlockedGroups((groups) =>
      groups.map((group) => (group.id === id ? { ...group, enabled: !group.enabled } : group)),
    )
  }

  const addUrlField = () => {
    setNewGroupUrls([...newGroupUrls, ""])
  }

  const updateUrlField = (index: number, value: string) => {
    const updatedUrls = [...newGroupUrls]
    updatedUrls[index] = value
    setNewGroupUrls(updatedUrls)
  }

  const removeUrlField = (index: number) => {
    if (newGroupUrls.length > 1) {
      setNewGroupUrls(newGroupUrls.filter((_, i) => i !== index))
    }
  }

  const saveBlockedGroup = () => {
    if (newGroupName.trim() && newGroupUrls.some((url) => url.trim())) {
      const newGroup = {
        id: Date.now().toString(),
        name: newGroupName.trim(),
        urls: newGroupUrls.filter((url) => url.trim()),
        enabled: true,
      }
      setBlockedGroups([...blockedGroups, newGroup])
      setNewGroupName("")
      setNewGroupUrls([""])
      setShowAddGroupPopup(false)
    }
  }

  const openTopMenu = (menuName: string) => {
    setActiveTopMenu(activeTopMenu === menuName ? null : menuName)
  }

  const closeAllTopMenus = () => {
    setActiveTopMenu(null)
  }

  // Check if any menu is open to collapse break library
  const shouldCollapseBreakLibrary =
    activeTopMenu !== null || showCompactSettings || showTaskManager || showNotesOverlay || showFocusStatsPanel

  const backgroundStyle = currentTheme.backgroundImage
    ? { 
        backgroundImage: `url(${currentTheme.backgroundImage})`, 
        backgroundSize: "cover", 
        backgroundPosition: "center",
        opacity: imageLoaded ? 1 : 0,
        transition: "opacity 0.5s ease-in-out",
        ...currentTheme.customBackgroundStyle
      }
    : {
        backgroundImage: `url(${defaultBackgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }

  // Helper function to get user display name
  const getUserDisplayName = () => {
    if (!user) return null;
    if (user.user_metadata?.name) {
      return user.user_metadata.name;
    }
    if (user.email) {
      return user.email.split('@')[0];
    }
    return 'User';
  }

  const handleMouseDown = (e: React.MouseEvent, type: 'audio' | 'video') => {
    setIsDragging(true)
    const startX = e.clientX
    const startY = e.clientY
    const currentPos = type === 'audio' ? minimizedAudioPosition : minimizedVideoPosition
    
    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX
      const deltaY = e.clientY - startY
      const newPosition = {
        x: currentPos.x + deltaX,
        y: currentPos.y + deltaY
      }
      
      if (type === 'audio') {
        setMinimizedAudioPosition(newPosition)
      } else {
        setMinimizedVideoPosition(newPosition)
      }
    }
    
    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
    
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  return (
    <div
      className="min-h-screen w-full relative flex flex-col items-center justify-center text-white overflow-hidden"
      style={{
        fontFamily: "Poppins, sans-serif",
        ...backgroundStyle,
      }}
    >
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-2xl px-8 py-12">
        <div className="fixed top-6 left-6 flex space-x-4 z-50">
          <div className="relative group">
            <Button
              onClick={() => openTopMenu("widgets")}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
            </Button>
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Widgets
            </div>
          </div>
          <div className="relative group">
            <Button
              onClick={() => openTopMenu("soundscapes")}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                />
              </svg>
            </Button>
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Soundscapes
            </div>
          </div>
          <div className="relative group">
            <Button
              onClick={() => openTopMenu("tabStash")}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                />
              </svg>
            </Button>
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Tab Stash
            </div>
          </div>
          <div className="relative group">
            <Button
              onClick={() => openTopMenu("siteBlocker")}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </Button>
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Site Blocker
            </div>
          </div>
        </div>
        <div className="fixed top-6 right-6 z-50 flex gap-4">
          <div className="relative group">
            <Button
              onClick={() => setShowCalendar(!showCalendar)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Button>
            <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Calendar
            </div>
            {showCalendar && (
              <div className="absolute top-full right-0 mt-2 z-50">
                <Calendar isOpen={showCalendar} onClose={() => setShowCalendar(false)} />
              </div>
            )}
          </div>
          <div className="relative group">
            <Button
              ref={focusStatsButtonRef}
              onClick={() => setShowFocusStatsPanel(!showFocusStatsPanel)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <BarChart3 className="w-6 h-6" />
            </Button>
            <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              {mode === "FOCUS" ? "Focus Stats" : "Break Stats"}
            </div>
            {showFocusStatsPanel && (
              <div className="absolute top-full right-0 mt-2 z-50">
                {mode === "FOCUS" ? (
                  <FocusStatsCompact isOpen={showFocusStatsPanel} onClose={() => setShowFocusStatsPanel(false)} />
                ) : (
                  <BreakStatsCompact isOpen={showFocusStatsPanel} onClose={() => setShowFocusStatsPanel(false)} />
                )}
              </div>
            )}
          </div>
        </div>
        <div className="text-center relative z-20">
          <div className="relative inline-block">
            <svg width="600" height="600" className="absolute top-0 left-0">
              <circle
                cx="300"
                cy="300"
                r="280"
                fill="transparent"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="16"
                strokeDasharray="1759.29"
                strokeDashoffset="0"
                strokeLinecap="round"
                transform="rotate(-90 300 300)"
              />
              <circle
                cx="300"
                cy="300"
                r="280"
                fill="transparent"
                stroke="rgba(255, 255, 255, 0.9)"
                strokeWidth="16"
                strokeDasharray="1759.29"
                strokeDashoffset={1759.29 - (progress / 100) * 1759.29}
                strokeLinecap="round"
                transform="rotate(-90 300 300)"
                className="transition-all duration-500"
              />
            </svg>
            <div className="w-[600px] h-[600px] relative">
              <div className="absolute top-16 left-1/2 transform -translate-x-1/2 flex space-x-8 px-4 py-2 rounded-lg">
                <button
                  onClick={() => handleModeChange("FOCUS")}
                  className={`text-xl font-medium transition-all duration-300 ${
                    mode === "FOCUS" ? "text-white font-bold" : "text-white/60 hover:text-white/80"
                  }`}
                >
                  FOCUS
                </button>
                <button
                  onClick={() => handleModeChange("BREAK")}
                  className={`text-xl font-medium transition-all duration-300 ${
                    mode === "BREAK" ? "text-white font-bold" : "text-white/60 hover:text-white/80"
                  }`}
                >
                  BREAK
                </button>
              </div>
              <div className="absolute top-[180px] left-1/2 transform -translate-x-1/2">
                <div className="text-8xl font-bold tracking-wider text-white drop-shadow-2xl text-center px-4 py-2 rounded-lg">
                  {formatTime(time)}
                </div>
              </div>
              <div className="absolute top-[320px] left-1/2 transform -translate-x-1/2">
                <div className="relative cursor-text" onClick={focusOnIntention}>
                  <input
                    ref={intentionInputRef}
                    type="text"
                    value={mode === "BREAK" && selectedBreak ? selectedBreak.title : intention}
                    onChange={(e) => {
                      if (mode === "FOCUS") {
                        setIntention(e.target.value)
                      }
                    }}
                    placeholder={mode === "BREAK" ? "Select a break..." : "I will focus on..."}
                    className="bg-transparent border-none outline-none text-white/90 text-2xl text-center w-80 placeholder:text-white/70 focus:border-b focus:border-white/30"
                    onBlur={() => setIsFocused(false)}
                    readOnly={mode === "BREAK"}
                  />
                  {isFocused && <span className="absolute -left-2 top-0 h-full w-0.5 bg-white/70 animate-pulse"></span>}
                </div>
              </div>
              <div className="absolute top-[380px] left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                {mode === "BREAK" && selectedBreak && !isRunning && (
                  <div className="flex gap-6 mb-6">
                    <button
                      onClick={handleAudioButtonClick}
                      className={`text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl ${
                        selectedMediaType === 'audio' ? 'bg-white/40 scale-110' : 'bg-white/20 hover:bg-white/30'
                      }`}
                    >
                      <Volume2 className="w-7 h-7" />
                    </button>
                    <button
                      onClick={handleVideoButtonClick}
                      className={`text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl ${
                        selectedMediaType === 'video' ? 'bg-white/40 scale-110' : 'bg-white/20 hover:bg-white/30'
                      }`}
                    >
                      <Video className="w-7 h-7" />
                    </button>
                  </div>
                )}

                {/* Minimized player indicators */}
                {mode === "BREAK" && isRunning && (isAudioMinimized || isVideoMinimized) && (
                  <div className="flex gap-4 mb-6">
                    {/* Minimized Audio Player */}
                    {isAudioMinimized && selectedBreak && (
                      <div 
                        className={`absolute bg-white rounded-2xl shadow-lg p-4 z-30 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                        style={{
                          right: minimizedAudioPosition.x === 0 ? '1rem' : 'auto',
                          bottom: minimizedAudioPosition.y === 0 ? '1rem' : 'auto',
                          left: minimizedAudioPosition.x !== 0 ? `${minimizedAudioPosition.x}px` : 'auto',
                          top: minimizedAudioPosition.y !== 0 ? `${minimizedAudioPosition.y}px` : 'auto',
                        }}
                        onMouseDown={(e) => handleMouseDown(e, 'audio')}
                      >
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={handleMaximizeAudio}
                            className="bg-black text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-800 transition-colors"
                          >
                            <Play className="w-5 h-5 ml-0.5" />
                          </button>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">{selectedBreak.title}</span>
                            <span className="text-xs text-gray-500">
                              {formatTime(elapsedTime)} / {formatTime(selectedBreak.duration * 60)}
                            </span>
                          </div>
                          <button
                            onClick={handleSnooze}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Snooze +2 min"
                          >
                            <span className="text-xs font-bold text-gray-700">+2</span>
                          </button>
                          <button
                            onClick={handlePlayerStop}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Stop"
                          >
                            <Square className="w-4 h-4 text-gray-700" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Minimized Video Player */}
                    {isVideoMinimized && selectedBreak && (
                      <div 
                        className={`absolute bg-white rounded-2xl shadow-lg p-4 z-30 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                        style={{
                          right: minimizedVideoPosition.x === 0 ? '1rem' : 'auto',
                          bottom: minimizedVideoPosition.y === 0 ? '5rem' : 'auto', // Offset to avoid overlap
                          left: minimizedVideoPosition.x !== 0 ? `${minimizedVideoPosition.x}px` : 'auto',
                          top: minimizedVideoPosition.y !== 0 ? `${minimizedVideoPosition.y}px` : 'auto',
                        }}
                        onMouseDown={(e) => handleMouseDown(e, 'video')}
                      >
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={handleMaximizeVideo}
                            className="bg-black text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-800 transition-colors"
                          >
                            <Play className="w-5 h-5 ml-0.5" />
                          </button>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">{selectedBreak.title}</span>
                            <span className="text-xs text-gray-500">
                              {formatTime(elapsedTime)} / {formatTime(selectedBreak.duration * 60)}
                            </span>
                          </div>
                          <button
                            onClick={handleSnooze}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Snooze +2 min"
                          >
                            <span className="text-xs font-bold text-gray-700">+2</span>
                          </button>
                          <button
                            onClick={handlePlayerStop}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Stop"
                          >
                            <Square className="w-4 h-4 text-gray-700" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {(mode === "FOCUS" || (mode === "BREAK" && selectedBreak && !isAudioMinimized && !isVideoMinimized)) && (
                  <button
                    onClick={handlePlayPauseClick}
                    className="bg-white/20 hover:bg-white/30 text-white rounded-full w-20 h-20 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    {isRunning ? <Pause className="w-8 h-8"/> : <Play className="w-8 h-8" />}
                  </button>
                )}
                 {isRunning && mode === 'BREAK' && (
                  <div className="mt-6 flex items-center justify-center space-x-4">
                    <button onClick={handleSnooze} className="flex items-center gap-2 p-2 bg-white/20 rounded-full">
                      <Clock size={16} /> +2 min
                    </button>
                    <button onClick={handlePlayerStop} className="flex items-center gap-2 p-2 bg-white/20 rounded-full">
                      <XCircle size={16} /> Stop
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-6 left-6 z-50">
          <div className="relative group">
            <Button
              onClick={() => setShowCompactSettings(!showCompactSettings)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Button>
            <div className="absolute bottom-full left-9/20 transform -translate-x-9/20 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Background Image
            </div>
          </div>
        </div>
        <div className="fixed right-6 bottom-6 z-30 flex gap-4">
          <div className="relative group">
            <Button
              onClick={() => setShowNotesOverlay(!showNotesOverlay)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <NotebookText className="w-6 h-6" />
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Notes
            </div>
          </div>
          <div className="relative group">
            <Button
              onClick={() => setShowTaskManager(!showTaskManager)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <CheckCircle className="w-6 h-6" />
            </Button>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Tasks
            </div>
          </div>
        </div>
        {mode === "BREAK" && (
          <>
            {!showBreakLibrary && (
              <div className="fixed left-6 top-1/2 transform -translate-y-1/2 z-40">
                <div className="relative group">
                  <button
                    onClick={toggleBreakLibrary}
                    className="bg-white hover:bg-gray-100 text-gray-800 rounded-full p-3 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                    Break Library
                  </div>
                </div>
              </div>
            )}
            
            <BreakLibrary
              isOpen={showBreakLibrary}
              onToggle={toggleBreakLibrary}
              onBreakSelect={handleBreakSelect}
              selectedBreak={selectedBreak}
              shouldCollapse={shouldCollapseBreakLibrary}
            />
          </>
        )}
        {showAudioPlayer && selectedBreak && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
            <div className="relative">
              <button
                onClick={() => {
                  setShowAudioPlayer(false)
                  setIsAudioMinimized(false)
                  setSelectedBreak(null)
                  setSelectedMediaType(null)
                }}
                className="absolute top-4 right-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
              >
                <XCircle />
              </button>
              <AudioPlayer 
                breakItem={selectedBreak} 
                onPlay={handlePlayerPlay} 
                onMinimize={handleMinimizeAudio}
                onStop={handlePlayerStop}
                onPlaybackEvent={(event, position) => {
                  setPlaybackPosition(position)
                  if (currentSessionIdRef) {
                    logPlaybackEvent(currentSessionIdRef, event, position)
                  }
                }}
                currentPosition={playbackPosition}
                isActuallyPlaying={isRunning && mode === "BREAK"}
              />
            </div>
          </div>
        )}
        {showVideoPlayer && selectedBreak && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
            <div className="relative">
              <button
                onClick={() => {
                  setShowVideoPlayer(false)
                  setIsVideoMinimized(false)
                  setSelectedBreak(null)
                  setSelectedMediaType(null)
                }}
                className="absolute top-4 right-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
              >
                <XCircle />
              </button>
              <VideoPlayer 
                breakItem={selectedBreak} 
                onPlay={handlePlayerPlay} 
                onMinimize={handleMinimizeVideo}
                onStop={handlePlayerStop}
                onPlaybackEvent={(event, position) => {
                  setPlaybackPosition(position)
                  if (currentSessionIdRef) {
                    logPlaybackEvent(currentSessionIdRef, event, position)
                  }
                }}
                currentPosition={playbackPosition}
                isActuallyPlaying={isRunning && mode === "BREAK"}
              />
            </div>
          </div>
        )}
        {showEnergyPopup && (
          <QuestionPopup
            isOpen={showEnergyPopup}
            onClose={() => {
              setShowEnergyPopup(false)
              setEnergyCallback(null)
            }}
            question={energyPromptType === "start" ? "Energy before break? (1-10)" : "Energy after break? (1-10)"}
            options={Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: (i + 1).toString() }))}
            onSelect={handleEnergySelect}
            title="Energy Check-in"
          />
        )}
        <FocusSettingsPanel
          isOpen={false}
          onClose={() => setShowCompactSettings(false)}
          soundscapes={soundscapes}
          selectedSoundscape={selectedSoundscape}
          onSoundscapeChange={setSelectedSoundscape}
          themes={[]}
          currentTheme=""
          onThemeChange={() => {}}
          blurBackground={false}
          onBlurBackgroundToggle={() => {}}
        />
        <WidgetsMenu isOpen={activeTopMenu === "widgets"} onClose={closeAllTopMenus} />
        <SoundscapesMenu
          isOpen={activeTopMenu === "soundscapes"}
          onClose={closeAllTopMenus}
          soundEnabled={userData.soundEnabled}
          activeSound={userData.activeSound}
          onToggleSound={userData.toggleSound}
          onToggleSoundEnabled={userData.toggleSoundMute}
          onClearActiveSound={userData.clearActiveSound}
        />
        <SiteBlockerMenu
          isOpen={activeTopMenu === "siteBlocker"}
          onClose={closeAllTopMenus}
          blockedGroups={blockedGroups}
          onToggleBlockedGroup={toggleBlockedGroup}
          showAddGroupPopup={showAddGroupPopup}
          onShowAddGroupPopup={setShowAddGroupPopup}
          newGroupName={newGroupName}
          onSetNewGroupName={setNewGroupName}
          newGroupUrls={newGroupUrls}
          onAddUrlField={addUrlField}
          onUpdateUrlField={updateUrlField}
  
          onRemoveUrlField={removeUrlField}
          onSaveBlockedGroup={saveBlockedGroup}
        />
        <TabStashMenu isOpen={activeTopMenu === "tabStash"} onClose={closeAllTopMenus} />
        <CompactSettingsMenu
          isOpen={showCompactSettings}
          onClose={() => setShowCompactSettings(false)}
          isMinimized={isSettingsMinimized}
          onToggleMinimize={() => setIsSettingsMinimized(!isSettingsMinimized)}
          soundscapes={soundscapes}
          selectedSoundscape={selectedSoundscape}
          onSoundscapeChange={setSelectedSoundscape}
          currentTheme={theme.currentTheme}
          onThemeChange={theme.changeTheme}
        />
        <TaskManager isOpen={showTaskManager} onClose={() => setShowTaskManager(false)} />
        <NotesOverlay isOpen={showNotesOverlay} onClose={() => setShowNotesOverlay(false)} />
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-20">
          <p className="text-white/70 italic text-lg text-center font-['Poppins']">
            "I'm connected to my why and focused on the next step."
          </p>
        </div>
        {showMediaTypeSelection && selectedBreak && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-sm mx-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">Choose Break Type</h2>
              <p className="text-gray-600 text-center mb-6">How would you like to experience "{selectedBreak.title}"?</p>
              
              <div className="space-y-3">
                {selectedBreak.audio_url && (
                  <button
                    onClick={() => handleMediaTypeSelect('audio')}
                    className="w-full flex items-center justify-center gap-3 p-4 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    <Volume2 className="w-6 h-6 text-gray-700" />
                    <span className="font-medium text-gray-900">Audio Break</span>
                  </button>
                )}
                
                {selectedBreak.video_url && (
                  <button
                    onClick={() => handleMediaTypeSelect('video')}
                    className="w-full flex items-center justify-center gap-3 p-4 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    <Video className="w-6 h-6 text-gray-700" />
                    <span className="font-medium text-gray-900">Video Break</span>
                  </button>
                )}
              </div>
              
              <button
                onClick={() => {
                  setShowMediaTypeSelection(false)
                  setSelectedBreak(null)
                  setShowBreakLibrary(true)
                }}
                className="w-full mt-4 p-2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default function FocusScreen() {
  return (
    <TaskProvider>
      <FocusScreenContent />
    </TaskProvider>
  )
}


