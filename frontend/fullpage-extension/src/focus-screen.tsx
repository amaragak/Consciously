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
import { Settings, CheckCircle, NotebookText, BarChart3, XCircle, Clock, Volume2, VolumeX, Video, Play, Pause, Square, LogOut } from "lucide-react"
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

interface FocusScreenContentProps {
  shouldOpenSettings?: boolean;
  onSettingsOpened?: () => void;
}

function FocusScreenContent({ shouldOpenSettings, onSettingsOpened }: FocusScreenContentProps = {}) {
  const { user, signOut } = useAuth()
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

  // Handle opening settings from onboarding
  useEffect(() => {
    if (shouldOpenSettings && onSettingsOpened) {
      setActiveMenu("compactSettings");
      onSettingsOpened();
    }
  }, [shouldOpenSettings, onSettingsOpened]);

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
        // If no media type selected yet, prompt for selection popup
        if (!selectedMediaType) {
          setShowMediaTypeSelection(true)
          return
        }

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

      
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-2xl px-8 py-6 -mt-6">
        {/* Top Focus/Break Button - Centered and Styled */}
        <button
          onClick={() => handleModeChange(mode === "FOCUS" ? "BREAK" : "FOCUS")}
          className="fixed top-10 left-1/2 -translate-x-1/2 z-50 px-8 py-2 rounded-full bg-white/20 backdrop-blur text-white text-lg font-semibold border border-white/40 shadow-lg transition-all duration-300 hover:bg-white/30"
        >
          {mode === "FOCUS" ? "Switch to Break" : "Switch to Focus"}
        </button>
        <div className="text-center relative z-20 mt-24">
          <div className="relative inline-block">
            {/* Static Conic Gradient Progress Ring */}
            <svg width="420" height="420" className="absolute top-0 left-0 pointer-events-none select-none">
              <defs>
                <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#ffb347" />
                  <stop offset="100%" stop-color="#8e54e9" />
                </linearGradient>
              </defs>
              <circle
                cx="210"
                cy="210"
                r="200"
                fill="none"
                stroke="#ffffff22"
                strokeWidth="18"
              />
              <path
                d="M210,10
                  a200,200 0 1,1 0,400
                  a200,200 0 1,1 0,-400"
                fill="none"
                stroke="#d3d3d3"
                strokeWidth="18"
                strokeLinecap="round"
                transform="rotate(190 210 210)"
                style={{
                  strokeDasharray: `${1256}`,
                  strokeDashoffset: `${1256 - (progress / 100) * 1256}`,
                  transition: 'stroke-dashoffset 1s linear'
                }}
              />
            </svg>
            <div className="w-[420px] h-[420px] relative flex flex-col items-center justify-center transform -translate-y-4">
              <div className="text-3xl font-bold tracking-widest text-white mb-2 mt-8 drop-shadow-lg">{mode}</div>
              <div className="text-white text-8xl font-extrabold tracking-tight leading-none drop-shadow-2xl mb-2">{formatTime(time)}</div>
              <div className="text-white text-2xl mt-2 mb-4">
                {mode === "BREAK" && selectedBreak ? selectedBreak.title : "I will focus on..."}
              </div>
              {/* Optional thumbnail for video breaks */}
              {mode === "BREAK" && selectedBreak && selectedMediaType === 'video' && (selectedBreak as any).thumbnail_url && (
                <img src={(selectedBreak as any).thumbnail_url} alt="thumbnail" className="absolute inset-0 w-full h-full object-cover rounded-full opacity-20 pointer-events-none" />
              )}

              {/* Central Action Button */}
              <button
                onClick={
                  mode === 'BREAK' && isRunning && isAudioMinimized ? handleMaximizeAudio :
                  mode === 'BREAK' && isRunning && isVideoMinimized ? handleMaximizeVideo : handlePlayPauseClick
                }
                className="absolute left-1/2 -translate-x-1/2 bottom-[-50px] w-24 h-24 rounded-full border-[4px] border-[conic-gradient(from_0deg,_#ffb347,_#8e54e9)] bg-white/10 backdrop-blur-md flex items-center justify-center hover:scale-105 transition-all duration-300 shadow-lg z-30"
              >
                {mode === 'BREAK' && isRunning && isAudioMinimized ? (
                  <Volume2 className="w-9 h-9 text-white" />
                ) : mode === 'BREAK' && isRunning && isVideoMinimized ? (
                  <Video className="w-9 h-9 text-white" />
                ) : isRunning ? (
                  <Pause className="w-10 h-10 text-white" fill="currentColor" />
                ) : (
                  <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
                )}
              </button>
            </div>
          </div>
        </div>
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
          {/* Logout Button */}
          <div className="relative group">
            <Button
              onClick={async () => {
                try {
                  await signOut();
                } catch (error) {
                  console.error('Error signing out:', error);
                }
              }}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <LogOut className="w-6 h-6" />
            </Button>
            <div className="absolute top-full right-0 mt-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
              Logout
            </div>
          </div>
          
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
                  setIsRunning(false); // Stop break when closed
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
                  setIsRunning(false); // Stop break when closed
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
          <div className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-4 text-center">Choose Break Type</h2>
              <p className="text-white/80 text-center mb-6">How would you like to experience "{selectedBreak.title}"?</p>

              <div className="space-y-4">
                {selectedBreak.audio_url && (
                  <button
                    onClick={() => handleMediaTypeSelect('audio')}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-white/20 hover:bg-white/30 rounded-xl transition-all border border-white/30 text-white shadow-lg"
                  >
                    <Volume2 className="w-7 h-7" />
                    <span className="font-semibold">Audio Break</span>
                  </button>
                )}

                {selectedBreak.video_url && (
                  <button
                    onClick={() => handleMediaTypeSelect('video')}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-white/20 hover:bg-white/30 rounded-xl transition-all border border-white/30 text-white shadow-lg"
                  >
                    <Video className="w-7 h-7" />
                    <span className="font-semibold">Video Break</span>
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  setShowMediaTypeSelection(false)
                  setSelectedBreak(null)
                  setShowBreakLibrary(true)
                }}
                className="w-full mt-6 py-2 text-white/70 hover:text-white transition-colors text-center"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        {/* Draggable Minimized Audio Overlay */}
        {isAudioMinimized && selectedBreak && (
          <div
            className="fixed z-50 cursor-move bg-white/90 rounded-xl shadow-lg select-none"
            style={{ left: minimizedAudioPosition.x, top: minimizedAudioPosition.y, minWidth: 220, maxWidth: 320 }}
            onMouseDown={e => handleMouseDown(e, 'audio')}
          >
            <div onMouseDown={e => e.stopPropagation()}>
              <AudioPlayer
                breakItem={selectedBreak}
                onPlay={handlePlayerPlay}
                onMinimize={handleMaximizeAudio}
                onPlaybackEvent={undefined}
                onStop={handlePlayerStop}
                currentPosition={playbackPosition}
                isActuallyPlaying={isRunning && mode === "BREAK"}
                mini={true}
              />
            </div>
          </div>
        )}
        {/* Draggable Minimized Video Overlay */}
        {isVideoMinimized && selectedBreak && (
          <MinimizedVideoOverlay
            selectedBreak={selectedBreak}
            isRunning={isRunning}
            mode={mode}
            minimizedVideoPosition={minimizedVideoPosition}
            setIsRunning={setIsRunning}
            handleMaximizeVideo={handleMaximizeVideo}
            handleMouseDown={handleMouseDown}
            playbackPosition={playbackPosition}
          />
        )}
      </div>
    </div>
  )
}

function MinimizedVideoOverlay({
  selectedBreak,
  isRunning,
  mode,
  minimizedVideoPosition,
  setIsRunning,
  handleMaximizeVideo,
  handleMouseDown,
  playbackPosition,
}: {
  selectedBreak: any,
  isRunning: boolean,
  mode: string,
  minimizedVideoPosition: { x: number; y: number },
  setIsRunning: (val: boolean) => void,
  handleMaximizeVideo: () => void,
  handleMouseDown: (e: React.MouseEvent, type: 'audio' | 'video') => void,
  playbackPosition: number,
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && playbackPosition != null) {
      // Only set currentTime if the difference is significant (avoid UI loop)
      if (Math.abs(videoRef.current.currentTime - playbackPosition) > 1) {
        videoRef.current.currentTime = playbackPosition;
      }
    }
  }, [playbackPosition, selectedBreak]);

  // When the overlay is first shown, set currentTime
  useEffect(() => {
    if (videoRef.current && playbackPosition != null) {
      videoRef.current.currentTime = playbackPosition;
    }
  }, [videoRef, selectedBreak]);

  return (
    <div
      className="fixed z-50 cursor-move bg-white/90 rounded-xl shadow-lg select-none flex flex-col items-center"
      style={{ left: minimizedVideoPosition.x, top: minimizedVideoPosition.y, width: 220 }}
      onMouseDown={e => handleMouseDown(e, 'video')}
    >
      <div onMouseDown={e => e.stopPropagation()} className="w-full flex flex-col items-center p-2">
        <video
          ref={videoRef}
          src={selectedBreak.video_url}
          className="rounded-lg w-full h-[110px] bg-black mb-1"
          style={{ objectFit: 'cover' }}
          autoPlay
          muted={false}
          controls={false}
          playsInline
          loop
        />
        <div className="flex items-center w-full mt-1">
          <button onClick={isRunning ? () => setIsRunning(false) : () => setIsRunning(true)} className="bg-purple-100 hover:bg-purple-200 rounded-full p-2">
            {isRunning ? <Pause className="w-5 h-5 text-purple-700" /> : <Play className="w-5 h-5 text-purple-700" />}
          </button>
          <span className="font-medium text-gray-900 truncate mx-2 text-xs flex-1">{selectedBreak.title}</span>
          <button onClick={e => { e.stopPropagation(); handleMaximizeVideo(); }} className="ml-2 bg-gray-200 hover:bg-gray-300 rounded-full p-1" title="Restore">
            <Square className="w-4 h-4 text-gray-700" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface FocusScreenProps {
  shouldOpenSettings?: boolean;
  onSettingsOpened?: () => void;
}

export default function FocusScreen({ shouldOpenSettings, onSettingsOpened }: FocusScreenProps = {}) {
  return (
    <TaskProvider>
      <FocusScreenContent shouldOpenSettings={shouldOpenSettings} onSettingsOpened={onSettingsOpened} />
    </TaskProvider>
  )
}


