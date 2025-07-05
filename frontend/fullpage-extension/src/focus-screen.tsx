import { useState, useEffect, useRef } from "react"
import { Button } from "./components/ui/button"
import { TaskProvider, useTaskContext } from "./context/task-context"
import { TasksService } from "./services/TasksService"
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
import { Settings, CheckCircle, NotebookText, BarChart3, XCircle, Clock, Volume2, VolumeX, Video, Play, Pause, Square } from "lucide-react"
import { Menu } from "./components/ui/menu"
import TaskManager from "./components/task-panel/task-manager"
import NotesOverlay from "./components/notes-panel/notes-overlay"
import FocusStatsCompact from "./components/focus-screen-menus/focus-stats-compact"
import BreakStatsCompact from "./components/focus-screen-menus/break-stats-compact"
import Calendar from "./components/calendar/calendar"
import { useAuth } from "./context/auth-context"
import { useTheme } from "./hooks/useTheme"
import { useLightDarkMode } from "./context/light-dark-context"
import { useUserData } from "./hooks/useUserData"
import { MediaPlayerService } from "./services/MediaPlayerService"
import { useSessionTracking } from "./hooks/use-session-tracking"
import { purposeQuotes } from './lib/constants'

type FocusMode = "FOCUS" | "BREAK"

const defaultBackgroundImage = "/1.png"

const randomQuote = purposeQuotes[Math.floor(Math.random() * purposeQuotes.length)];

let currentSessionIdRef: string | null = null;

async function updateUserBreak(userId: string, breakId: string, updates: Record<string, any>) {
    // TODO: Implement with AWS backend when user break tracking is needed
    console.log('User break update:', { userId, breakId, updates });
    return null;
}

async function logPlaybackEvent(sessionId: string, event: string, position: number) {
    // TODO: Implement with AWS backend when playback tracking is needed
    console.log('Playback event:', { sessionId, event, position });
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
  const { textColor, cardColor, borderColor, hoverBackgroundColor, menuButtonColor, menuButtonHoverColor } = useLightDarkMode()
  const userData = useUserData()
  const [imageLoaded, setImageLoaded] = useState(false)
  const [mode, setMode] = useState<"FOCUS" | "BREAK">("FOCUS")
  
  // Task management
  const tasksService = TasksService.getInstance()
  const [currentTask, setCurrentTask] = useState<any>(null)
  const [showCompleteTaskButton, setShowCompleteTaskButton] = useState(false)
  
  // Real-time session tracking integration
  const {
    session,
    startFocusSession,
    startBreakSession,
    pauseSession,
    resumeSession,
    completeSession,
    interruptSession,
    resistSession,
    addTimerSession,
    isTracking,
    error: sessionError
  } = useSessionTracking()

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
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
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

  // Calendar state
  const [showCalendar, setShowCalendar] = useState(false)

  const intentionInputRef = useRef<HTMLInputElement>(null)
  const focusStatsButtonRef = useRef<HTMLButtonElement>(null)
  const widgetsButtonRef = useRef<HTMLButtonElement>(null)
  const tabStashButtonRef = useRef<HTMLButtonElement>(null)
  const siteBlockerButtonRef = useRef<HTMLButtonElement>(null)
  const calendarButtonRef = useRef<HTMLButtonElement>(null)
  const compactSettingsButtonRef = useRef<HTMLButtonElement>(null)
  const soundscapesButtonRef = useRef<HTMLButtonElement>(null)

  // Load first today task
  useEffect(() => {
    const loadFirstTodayTask = async () => {
      try {
        // 1. Check cached tasks first for instant display
        const cachedRaw = tasksService.getLocalTasks();
        const cached = cachedRaw.filter(t => {
          const raw = t as any;
          const mapped = raw.schedule ? raw.schedule : undefined;
          const logicalDate = mapped || (t.date ? (()=>{
            const todayStr = new Date().toISOString().split('T')[0];
            if (t.date === todayStr) return 'today';
            return '';
          })() : '');
          return logicalDate === 'today' && !t.completed;
        });
        const firstCached = cached.length ? cached[0] : null;
        let firstTask = firstCached as any;

        // 2. Fire backend request in parallel; if returns a task replace
        tasksService.getFirstTodayTask().then(fresh => {
          if (fresh && (!firstTask || fresh.taskId !== firstTask.taskId)) {
            setCurrentTask(fresh);
            setIntention(fresh.text);
            setShowCompleteTaskButton(true);
          }
        }).catch(console.error);

        if (!firstTask) {
          firstTask = await tasksService.getFirstTodayTask();
        }
        setCurrentTask(firstTask)
        if (firstTask && mode === "FOCUS") {
          setIntention(firstTask.text)
          setShowCompleteTaskButton(true)
          
          // Auto-transition task to in-progress when it appears in focus timer
          if (firstTask.status === 'todo') {
            await tasksService.updateTaskStatus(firstTask.taskId, 'in-progress')
          }
        }
      } catch (error) {
        console.error('Failed to load first today task:', error)
      }
    }

    if (mode === "FOCUS") {
      loadFirstTodayTask()
    } else {
      setShowCompleteTaskButton(false)
    }
  }, [mode, tasksService])

  // Update intention with current task
  useEffect(() => {
    const contextTask = getCurrentTask()
    if (contextTask && mode === "FOCUS") {
      setIntention(contextTask.text)
    } else if (currentTask && mode === "FOCUS") {
      setIntention(currentTask.text)
    } else if (mode === "FOCUS" && !intention) {
      setIntention("")
    }
  }, [getCurrentTask, mode, currentTask])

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
            updateUserBreak(user.attributes.sub, selectedBreak.id, { 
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
          updateUserBreak(user.attributes.sub, selectedBreak.id, {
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

  const handleCompleteTask = async () => {
    if (!currentTask) return;

    try {
      // 1. Delete the task in backend & local cache
      await tasksService.deleteTask(currentTask.taskId)

      // 2. Remove the task from UI immediately
      setCurrentTask(null)
      setShowCompleteTaskButton(false)
      setIntention("")

      // 3. Try to get the next task from LOCAL cache first (instant)
      const cached = tasksService.getLocalTasks()
      const todayStr = new Date().toISOString().split('T')[0]
      const priorityOrder: Record<string, number> = { high: 1, medium: 2, low: 3, none: 4 }
      const nextLocal = cached
        .filter(t => {
          const schedule = (t as any).schedule as string | undefined
          const isToday = schedule ? schedule === 'today' : t.date === todayStr
          return isToday && !t.completed && t.taskId !== currentTask.taskId
        })
        .sort((a, b) => (priorityOrder[a.priority] || 4) - (priorityOrder[b.priority] || 4))[0]

      let nextTask: any = nextLocal || null

      // 4. If nothing found locally, fetch fresh from backend
      if (!nextTask) {
        nextTask = await tasksService.getFirstTodayTask()
      }

      // 5. If we have a next task, show it and mark in-progress if needed
      if (nextTask) {
        setCurrentTask(nextTask)
        setIntention(nextTask.text)
        setShowCompleteTaskButton(true)

        if (nextTask.status === 'todo') {
          // Fire-and-forget, don't block UI
          tasksService.updateTaskStatus(nextTask.taskId, 'in-progress').catch(console.error)
        }
      }
    } catch (error) {
      console.error('Failed to complete task:', error)
    }
  }

  const startBreak = async (energy: number) => {
    try {
      if (selectedBreak) {
        const goalMinutes = Math.round(time / 60)
        const breakTypeMap: Record<string, any> = {
          'mindfulness': 'Mindfulness',
          'creative': 'Creative', 
          'reset': 'Reset',
          'stillness': 'Stillness',
          'movement': 'Movement',
          'social': 'Social'
        }
        const breakType = breakTypeMap[selectedBreak.category?.toLowerCase() || ''] || 'Other'
        
        await startBreakSession(goalMinutes, breakType)
        
        if (user && selectedBreak) {
          const breakDurationSeconds = selectedBreak.duration * 60;
          updateUserBreak(user.attributes.sub, selectedBreak.id, {
            energy_before: energy,
            status: "in_progress",
            started_at: new Date().toISOString(),
            break_type: selectedMediaType || 'audio',
            total_duration_seconds: breakDurationSeconds,
            current_position: 0,
            is_minimized: false
          });
        }
        
        // Media playback will be handled by the AudioPlayer/VideoPlayer components
        console.log('Starting break session with media type:', selectedMediaType);
        
        setMode("BREAK")
        setIsRunning(true)
        setBreakStartTime(Date.now())
        setElapsedTime(0)
        setPlaybackPosition(0)
      }
    } catch (err) {
      console.error('Failed to start break session:', err)
    }
  }

  const handlePlayPauseClick = async () => {
    if (!selectedBreak && mode === "BREAK") {
        setShowBreakLibrary(true)
        return
    }

    if (mode === "FOCUS") {
      if (!isTracking) {
        // Starting focus session
        try {
          const currentTask = getCurrentTask()
          const goalMinutes = Math.round(time / 60)
          await startFocusSession(goalMinutes, currentTask?.id)
          setIsRunning(true)
          setIsFocused(true)
        } catch (err) {
          console.error('Failed to start focus session:', err)
        }
      } else if (session.status === 'active') {
        // Pausing focus session
        pauseSession()
        setIsRunning(false)
      } else if (session.status === 'paused') {
        // Resuming focus session
        resumeSession()
        setIsRunning(true)
      }
    } else {
      // BREAK mode
      if (isRunning) {
        pauseSession()
        setIsRunning(false)
        if (user && selectedBreak) {
          updateUserBreak(user.attributes.sub, selectedBreak.id, { status: "paused" })
        }
      } else {
        if (isTracking && session.status === 'paused') {
          resumeSession()
          setIsRunning(true)
        } else {
          startBreak(5) // Start with default energy level
        }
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
    // Start break directly without energy prompt
    startBreak(5) // Default energy level
  }

  const handleMinimizeAudio = () => {
    setIsAudioMinimized(true)
    setShowAudioPlayer(false)
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'minimize', elapsedTime);
      updateUserBreak(user.attributes.sub, selectedBreak.id, { 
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
      updateUserBreak(user.attributes.sub, selectedBreak.id, { 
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
      updateUserBreak(user.attributes.sub, selectedBreak.id, { 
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
      updateUserBreak(user.attributes.sub, selectedBreak.id, { 
        is_minimized: false,
        current_position: elapsedTime
      })
    }
  }

  const handleStop = async () => {
    const breakDuration = elapsedTime
    
    // Complete or interrupt the session based on mode
    if (mode === "FOCUS" && isTracking) {
      if (breakDuration >= 60) {
        await completeSession()
      } else {
        await interruptSession()
      }
    } else if (mode === "BREAK" && isTracking) {
      if (breakDuration >= 60) {
        await completeSession()
      } else {
        await interruptSession()
      }
    }
    
    setIsRunning(false)
    setBreakStartTime(null)
    setElapsedTime(0)
    setPlaybackPosition(0)
    
    if (user && selectedBreak && currentSessionIdRef) {
      logPlaybackEvent(currentSessionIdRef, 'stop', breakDuration);
      updateUserBreak(user.attributes.sub, selectedBreak.id, { 
        status: "cancelled", 
        ended_at: new Date().toISOString(),
        current_position: breakDuration
      })
      
      // Show energy prompt only if break ran for more than 60 seconds
      if (breakDuration >= 60) {
        setEnergyCallback(() => (energy: number) => {
          updateUserBreak(user.attributes.sub, selectedBreak.id, { 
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
      updateUserBreak(user.attributes.sub, selectedBreak.id, { 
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
      updateUserBreak(user.attributes.sub, selectedBreak.id, { 
        status: "cancelled", 
        ended_at: new Date().toISOString(),
        current_position: breakDuration
      })
      
      // Show energy prompt only if break ran for more than 60 seconds
      if (breakDuration >= 60) {
        setEnergyCallback(() => (energy: number) => {
          updateUserBreak(user.attributes.sub, selectedBreak.id, { 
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
    // Convert minutes to seconds for the timer
    const breakDurationSeconds = breakItem.duration * 60
    setTime(breakDurationSeconds)
    setShowBreakLibrary(false)
    
    // Don't show popup - let user choose from audio/video buttons directly
    setShowMediaTypeSelection(false)
    setSelectedMediaType(null) // Reset selection so buttons appear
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

  const openMenu = (menuName: string) => {
    // If the menu is already open, close it
    if (activeMenu === menuName) {
      setActiveMenu(null)
    } else {
      // If a different menu is open, close it and open the new one
      // If no menu is open, just open the new one
      setActiveMenu(menuName)
    }
  }

  const closeAllMenus = () => {
    setActiveMenu(null)
  }

  // Check if any menu is open to collapse break library (but not break stats)
  const shouldCollapseBreakLibrary = activeMenu !== null && activeMenu !== "focusStats"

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
    if ((user as any).user_metadata?.name) {
      return (user as any).user_metadata.name;
    }
    if ((user as any).email) {
      return (user as any).email.split('@')[0];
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
              ref={widgetsButtonRef}
              onClick={() => openMenu("widgets")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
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
            {activeMenu !== "widgets" && (
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                Widgets
              </div>
            )}
          </div>

          <div className="relative group">
            <Button
              ref={tabStashButtonRef}
              onClick={() => openMenu("tabStash")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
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
            {activeMenu !== "tabStash" && (
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                Tab Stash
              </div>
            )}
          </div>
          <div className="relative group">
            <Button
              ref={siteBlockerButtonRef}
              onClick={() => openMenu("siteBlocker")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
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
            {activeMenu !== "siteBlocker" && (
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                Site Blocker
              </div>
            )}
          </div>

        </div>
        <div className="fixed top-6 right-6 z-50 flex gap-4">
          <div className="relative group">
            <Button
              ref={calendarButtonRef}
              onClick={() => setShowCalendar(!showCalendar)}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Button>
            {!showCalendar && (
              <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                Calendar
              </div>
            )}
            <Calendar 
              isOpen={showCalendar} 
              onClose={() => setShowCalendar(false)}
              buttonRef={calendarButtonRef}
            />
          </div>
          <div className="relative group">
            <Button
              ref={focusStatsButtonRef}
              onClick={() => openMenu("focusStats")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <BarChart3 className="w-6 h-6" />
            </Button>
            {activeMenu !== "focusStats" && (
              <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                {mode === "FOCUS" ? "Focus Stats" : "Break Stats"}
              </div>
            )}
            {mode === "FOCUS" ? (
              <FocusStatsCompact 
                isOpen={activeMenu === "focusStats"} 
                onClose={() => setActiveMenu(null)}
                buttonRef={focusStatsButtonRef}
              />
            ) : (
              <BreakStatsCompact 
                isOpen={activeMenu === "focusStats"} 
                onClose={() => setActiveMenu(null)}
                buttonRef={focusStatsButtonRef}
              />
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
                    value={mode === "BREAK" && selectedBreak ? selectedBreak.title : (currentTask?.text || getCurrentTask()?.text || intention)}
                    onChange={(e) => {
                      if (mode === "FOCUS") {
                        setIntention(e.target.value)
                      }
                    }}
                    placeholder={mode === "BREAK" ? "Select a break..." : currentTask?.text || getCurrentTask()?.text || "I will focus on..."}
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
                      className={`bg-white/20 hover:bg-white/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl ${
                        selectedMediaType === 'audio' ? 'scale-110 bg-white/30' : ''
                      }`}
                    >
                      <Volume2 className="w-7 h-7" />
                    </button>
                    <button
                      onClick={handleVideoButtonClick}
                      className={`bg-white/20 hover:bg-white/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl ${
                        selectedMediaType === 'video' ? 'scale-110 bg-white/30' : ''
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
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex items-center gap-6">
                      <button
                        onClick={handlePlayPauseClick}
                        className="bg-white/20 hover:bg-white/30 text-white rounded-full w-20 h-20 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        {isRunning ? <Pause className="w-8 h-8"/> : <Play className="w-8 h-8" />}
                      </button>
                      {isRunning && mode === "FOCUS" && (
                        <button
                          onClick={handleStop}
                          className="bg-gray-500/20 hover:bg-gray-500/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                          title="Stop"
                        >
                          <Square className="w-6 h-6" />
                        </button>
                      )}
                    </div>
                    {mode === "FOCUS" && showCompleteTaskButton && currentTask && (
                      <button
                        onClick={handleCompleteTask}
                        className="bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 px-6 py-2 rounded-full text-sm font-medium shadow-lg transition-colors"
                      >
                        Complete Task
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
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-6 left-6 z-50 flex gap-4">
          <div className="relative group">
            <Button
              ref={compactSettingsButtonRef}
              onClick={() => openMenu("compactSettings")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Button>
            {activeMenu !== "compactSettings" && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                Theme
              </div>
            )}
          </div>
          
          <div className="relative group">
            <Button
              ref={soundscapesButtonRef}
              onClick={() => openMenu("soundscapes")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className={`rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 ${
                userData.activeSound ? 'p-3 flex items-center gap-2' : 'p-4'
              }`}
            >
              <div className="relative group/music">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                  />
                </svg>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover/music:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none">
                  Sounds menu
                </div>
              </div>
              {userData.activeSound && (
                <>
                  <div className="relative group/soundname">
                    <span className="text-sm font-medium truncate max-w-24">
                      {userData.activeSound}
                    </span>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover/soundname:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none">
                      Sounds menu
                    </div>
                  </div>
                  <div className="relative group/mute">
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
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover/mute:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none">
                      {userData.soundMuted ? 'Unmute' : 'Mute'}
                    </div>
                  </div>
                </>
              )}
            </Button>
            {!userData.activeSound && activeMenu !== "soundscapes" && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none">
                Ambient Sounds
              </div>
            )}
          </div>
        </div>
        <div className="fixed right-6 bottom-6 z-30 flex gap-4">
          <div className="relative group">
            <Button
              onClick={() => openMenu("notesOverlay")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <NotebookText className="w-6 h-6" />
            </Button>
            {activeMenu !== "notesOverlay" && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                Notes
              </div>
            )}
          </div>
          <div className="relative group">
            <Button
              onClick={() => openMenu("taskManager")}
              style={{
                backgroundColor: menuButtonColor,
                color: textColor,
                borderColor: borderColor,
                border: `1px solid ${borderColor}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonHoverColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = menuButtonColor;
              }}
              className="rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <CheckCircle className="w-6 h-6" />
            </Button>
            {activeMenu !== "taskManager" && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                Tasks
              </div>
            )}
          </div>
        </div>
        {mode === "BREAK" && (
          <>
            {!showBreakLibrary && (
              <div className="fixed left-6 top-1/2 transform -translate-y-1/2 z-40">
                <div className="relative group">
                  <button
                    onClick={toggleBreakLibrary}
                    style={{
                      backgroundColor: cardColor,
                      color: textColor,
                      borderColor: borderColor
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = hoverBackgroundColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = cardColor;
                    }}
                    className="rounded-full p-3 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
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
          onClose={() => setActiveMenu(null)}
          soundscapes={soundscapes}
          selectedSoundscape={selectedSoundscape}
          onSoundscapeChange={setSelectedSoundscape}
          themes={[]}
          currentTheme=""
          onThemeChange={() => {}}
          blurBackground={false}
          onBlurBackgroundToggle={() => {}}
        />
        <Menu 
          isOpen={activeMenu === "widgets"} 
          onClose={closeAllMenus}
          title="Widgets"
          content={<WidgetsMenu isOpen={activeMenu === "widgets"} onClose={closeAllMenus} />}
          buttonRef={widgetsButtonRef}
        />
        <Menu 
          isOpen={activeMenu === "soundscapes"} 
          onClose={closeAllMenus}
          title="Ambient Sounds"
          content={
            <SoundscapesMenu
              isOpen={activeMenu === "soundscapes"}
              onClose={closeAllMenus}
              soundEnabled={userData.soundEnabled}
              activeSound={userData.activeSound}
              onToggleSound={userData.toggleSound}
              onToggleSoundEnabled={userData.toggleSoundMute}
              onClearActiveSound={userData.clearActiveSound}
            />
          }
          position="bottom-left"
          buttonRef={soundscapesButtonRef}
          fixedHeight={true}
          customWidth="480px"
        />
        <Menu 
          isOpen={activeMenu === "siteBlocker"} 
          onClose={closeAllMenus}
          title="Site Control"
          content={
            <SiteBlockerMenu
              isOpen={activeMenu === "siteBlocker"}
              onClose={closeAllMenus}
            />
          }
          buttonRef={siteBlockerButtonRef}
          customWidth="384px"
        />
        <Menu 
          isOpen={activeMenu === "tabStash"} 
          onClose={closeAllMenus}
          title="Tab Stash"
          content={
            <TabStashMenu isOpen={activeMenu === "tabStash"} onClose={closeAllMenus} />
          }
          buttonRef={tabStashButtonRef}
        />
        <CompactSettingsMenu
          isOpen={activeMenu === "compactSettings"}
          onClose={() => setActiveMenu(null)}
          isMinimized={isSettingsMinimized}
          onToggleMinimize={() => setIsSettingsMinimized(!isSettingsMinimized)}
          soundscapes={soundscapes}
          selectedSoundscape={selectedSoundscape}
          onSoundscapeChange={setSelectedSoundscape}
          currentTheme={theme.currentTheme}
          onThemeChange={(newTheme: string) => theme.changeTheme(newTheme as any)}
          buttonRef={compactSettingsButtonRef}
        />
        <TaskManager isOpen={activeMenu === "taskManager"} onClose={() => setActiveMenu(null)} />
        <NotesOverlay isOpen={activeMenu === "notesOverlay"} onClose={() => setActiveMenu(null)} />
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-20">
          <p className="text-white italic text-lg text-center font-['Poppins']">
            "{randomQuote}"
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


