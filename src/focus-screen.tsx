import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { TaskProvider, useTaskContext } from "@/context/task-context"
import BreakLibrary from "@/components/break-library/break-library"
import AudioPlayer from "@/components/media-player/audio-player"
import VideoPlayer from "@/components/media-player/video-player"
import QuestionPopup from "@/components/popups/question-popup"
import FocusSettingsPanel from "@/components/focus-screen-menus/focus-settings-panel"
import WidgetsMenu from "@/components/focus-screen-menus/widgets-menu"
import SoundscapesMenu from "@/components/focus-screen-menus/soundscapes-menu"
import SiteBlockerMenu from "@/components/focus-screen-menus/site-blocker-menu"
import TabStashMenu from "@/components/focus-screen-menus/tab-stash-menu"
import CompactSettingsMenu from "@/components/focus-screen-menus/compact-settings-menu"
import { Settings, CheckCircle, NotebookText, BarChart3 } from "lucide-react"
import TaskManager from "@/components/task-panel/task-manager"
import NotesOverlay from "@/components/notes-panel/notes-overlay"
import FocusStatsCompact from "@/components/focus-screen-menus/focus-stats-compact"
import BreakStatsCompact from "@/components/focus-screen-menus/break-stats-compact"
import Calendar from "@/components/calendar/calendar"

type FocusMode = "FOCUS" | "BREAK"

const defaultBackgroundImage = "/1.png"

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
  const { getCurrentTask, addTask } = useTaskContext()
  const [mode, setMode] = useState<"FOCUS" | "BREAK">("FOCUS")
  const [time, setTime] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [intention, setIntention] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [showBreakLibrary, setShowBreakLibrary] = useState(false)
  const [selectedBreak, setSelectedBreak] = useState<any>(null)
  const [showAudioPlayer, setShowAudioPlayer] = useState(false)
  const [showVideoPlayer, setShowVideoPlayer] = useState(false)
  const [isAudioMinimized, setIsAudioMinimized] = useState(false)
  const [isVideoMinimized, setIsVideoMinimized] = useState(false)
  const [showEnergyPopup, setShowEnergyPopup] = useState(false)
  const [pendingBreakAction, setPendingBreakAction] = useState<"timer" | "audio" | "video" | null>(null)

  // Theme and appearance
  const [selectedSoundscape, setSelectedSoundscape] = useState("ocean")
  const [soundVolumes, setSoundVolumes] = useState<Record<string, number>>({})
  const [customBackgroundImage, setCustomBackgroundImage] = useState<string | null>(null)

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

  const totalTime = mode === "FOCUS" ? 25 * 60 : selectedBreak ? selectedBreak.duration * 60 : 5 * 60
  const progress = ((totalTime - time) / totalTime) * 100

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning && time > 0) {
      interval = setInterval(() => {
        setTime((time) => time - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRunning, time])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const energyLevelOptions = Array.from({ length: 10 }, (_, i) => ({
    value: i + 1,
    label: (i + 1).toString(),
  }))

  const handleEnergyLevelSelect = (level: string | number) => {
    console.log(`Energy level selected: ${level}`)
    setShowEnergyPopup(false)

    if (pendingBreakAction === "timer") {
      setIsRunning(true)
    } else if (pendingBreakAction === "audio") {
      setShowAudioPlayer(true)
      setIsRunning(true)
    } else if (pendingBreakAction === "video") {
      setShowVideoPlayer(true)
      setIsRunning(true)
    }

    setPendingBreakAction(null)
  }

  const toggleTimer = () => {
    if (mode === "BREAK" && !isRunning) {
      setShowEnergyPopup(true)
      setPendingBreakAction("timer")
    } else {
      setIsRunning(!isRunning)
    }
  }

  const startTimer = (source: "audio" | "video") => {
    if (mode === "BREAK") {
      setShowEnergyPopup(true)
      setPendingBreakAction(source)
    } else {
      setIsRunning(true)
    }
  }

  const handleModeChange = (newMode: FocusMode) => {
    setMode(newMode)
    setIsRunning(false)
    if (newMode === "FOCUS") {
      setTime(25 * 60)
      setShowBreakLibrary(false)
      setSelectedBreak(null)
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

  const backgroundStyle = customBackgroundImage
    ? { backgroundImage: `url(${customBackgroundImage})`, backgroundSize: "cover", backgroundPosition: "center" }
    : {
        backgroundImage: `url(${defaultBackgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }

  return (
    <div
      className="min-h-screen w-full relative flex flex-col items-center justify-center text-white overflow-hidden"
      style={{
        fontFamily: "Poppins, sans-serif",
        ...backgroundStyle,
      }}
    >
      {/* Permanent Blur Overlay */}
      <div
        className="absolute inset-0 backdrop-blur-sm z-5"
        style={{
          maskImage: "radial-gradient(circle at center, transparent 300px, black 400px)",
          WebkitMaskImage: "radial-gradient(circle at center, transparent 300px, black 400px)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-2xl px-8 py-12">
        {/* Top Left Controls */}
        <div className="fixed top-6 left-6 flex space-x-4 z-50">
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
        </div>

        {/* Focus Stats and Calendar Buttons - Top Right */}
        <div className="fixed top-6 right-6 z-50 flex gap-4">
          {/* Calendar Button */}
          <div className="relative">
            <Button
              onClick={() => setShowCalendar(!showCalendar)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Button>

            {/* Calendar Panel positioned as dropdown */}
            {showCalendar && (
              <div className="absolute top-full right-0 mt-2 z-50">
                <Calendar isOpen={showCalendar} onClose={() => setShowCalendar(false)} />
              </div>
            )}
          </div>

          {/* Focus Stats Button */}
          <div className="relative">
            <Button
              ref={focusStatsButtonRef}
              onClick={() => setShowFocusStatsPanel(!showFocusStatsPanel)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <BarChart3 className="w-6 h-6" />
            </Button>

            {/* Focus Stats Panel positioned as dropdown */}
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

        {/* Timer with ABSOLUTELY FIXED Position */}
        <div className="text-center relative z-20">
          <div className="relative inline-block">
            <svg width="600" height="600" className="absolute top-0 left-0">
              {/* Background Circle */}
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
              {/* Progress Circle */}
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

            {/* FIXED CONTAINER - 600x600 */}
            <div className="w-[600px] h-[600px] relative">
              {/* Mode Tabs - ABSOLUTELY POSITIONED */}
              <div className="absolute top-16 left-1/2 transform -translate-x-1/2 flex space-x-8">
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

              {/* Timer Display - ABSOLUTELY POSITIONED - NEVER MOVES */}
              <div className="absolute top-[180px] left-1/2 transform -translate-x-1/2">
                <div className="text-9xl font-bold tracking-wider text-white drop-shadow-2xl text-center">
                  {formatTime(time)}
                </div>
              </div>

              {/* Task/Break Name - ABSOLUTELY POSITIONED - NEVER MOVES */}
              <div className="absolute top-[320px] left-1/2 transform -translate-x-1/2">
                <div className="relative cursor-text" onClick={focusOnIntention}>
                  <input
                    ref={intentionInputRef}
                    type="text"
                    value={mode === "BREAK" && selectedBreak ? selectedBreak.name : intention}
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

              {/* Dynamic Content Area - ABSOLUTELY POSITIONED - VARIABLE HEIGHT */}
              <div className="absolute top-[380px] left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                {/* Audio/Video Icons - Only show when break is selected */}
                {mode === "BREAK" && selectedBreak && (
                  <div className="flex gap-6 mb-6">
                    <button
                      onClick={() => setShowAudioPlayer(true)}
                      className="bg-white/20 hover:bg-white/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a3 3 0 106 0v-6a3 3 0 00-6 0v6z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => setShowVideoPlayer(true)}
                      className="bg-white/20 hover:bg-white/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    </button>
                  </div>
                )}

                {/* Start Button - Always show when appropriate */}
                {(mode === "FOCUS" || (mode === "BREAK" && selectedBreak)) && (
                  <button
                    onClick={toggleTimer}
                    className="bg-white/20 hover:bg-white/30 text-white rounded-full w-20 h-20 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    {isRunning ? (
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                      </svg>
                    ) : (
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-9 5a9 9 0 1118 0 9 9 0 01-18 0z"
                        />
                      </svg>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Settings Button - Bottom Left */}
        <div className="fixed bottom-6 left-6 z-50">
          <Button
            onClick={() => setShowCompactSettings(!showCompactSettings)}
            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
          >
            <Settings className="w-6 h-6" />
          </Button>
        </div>

        {/* Task Panel & Notes Panel - Bottom Right */}
        <div className="fixed right-6 bottom-6 z-30 flex gap-4">
          <Button
            onClick={() => setShowNotesOverlay(!showNotesOverlay)}
            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
          >
            <NotebookText className="w-6 h-6" />
          </Button>
          <Button
            onClick={() => setShowTaskManager(!showTaskManager)}
            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl p-4 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
          >
            <CheckCircle className="w-6 h-6" />
          </Button>
        </div>

        {/* Break Library - Only show in BREAK mode */}
        {mode === "BREAK" && (
          <>
            {/* Play Button - Only show when library is closed */}
            {!showBreakLibrary && (
              <div className="fixed left-6 top-1/2 transform -translate-y-1/2 z-40">
                <button
                  onClick={toggleBreakLibrary}
                  className="bg-white hover:bg-gray-100 text-gray-800 rounded-full p-3 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
            
            {/* Break Library */}
            <BreakLibrary
              isOpen={showBreakLibrary}
              onToggle={toggleBreakLibrary}
              onBreakSelect={handleBreakSelect}
              selectedBreak={selectedBreak}
              shouldCollapse={shouldCollapseBreakLibrary}
            />
          </>
        )}

        {/* Audio Player */}
        {showAudioPlayer && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
            <div className="relative">
              <button
                onClick={() => setShowAudioPlayer(false)}
                className="absolute top-4 right-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
              >
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <AudioPlayer />
            </div>
          </div>
        )}

        {/* Video Player */}
        {showVideoPlayer && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50">
            <div className="relative">
              <button
                onClick={() => setShowVideoPlayer(false)}
                className="absolute top-4 right-4 z-10 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
              >
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <VideoPlayer />
            </div>
          </div>
        )}

        {/* Energy Level Popup */}
        <QuestionPopup
          isOpen={showEnergyPopup}
          onClose={() => {
            setShowEnergyPopup(false)
            setPendingBreakAction(null)
          }}
          question="How would you describe your energy levels?"
          options={energyLevelOptions}
          onSelect={handleEnergyLevelSelect}
          title="Energy Check-in"
        />

        {/* Focus Settings Panel (kept for reference, but not directly used in UI anymore) */}
        <FocusSettingsPanel
          isOpen={false}
          onClose={() => setShowCompactSettings(false)}
          soundscapes={soundscapes}
          selectedSoundscape={selectedSoundscape}
          onSoundscapeChange={setSelectedSoundscape}
        />

        {/* Menu Components */}
        <WidgetsMenu isOpen={activeTopMenu === "widgets"} onClose={closeAllTopMenus} />

        <SoundscapesMenu
          isOpen={activeTopMenu === "soundscapes"}
          onClose={closeAllTopMenus}
          soundscapes={soundscapes}
          soundVolumes={soundVolumes}
          onUpdateSoundVolume={updateSoundVolume}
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
          selectedSoundscape={setSelectedSoundscape}
          onSoundscapeChange={setSelectedSoundscape}
          customBackgroundImage={customBackgroundImage}
          onSetCustomBackground={setCustomBackgroundImage}
        />

        {/* Task Manager Component */}
        <TaskManager isOpen={showTaskManager} onClose={() => setShowTaskManager(false)} />

        {/* Notes Overlay Component */}
        <NotesOverlay isOpen={showNotesOverlay} onClose={() => setShowNotesOverlay(false)} />

        {/* Bottom Quote */}
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-20">
          <p className="text-white/70 italic text-lg text-center font-['Poppins']">
            "I'm connected to my why and focused on the next step."
          </p>
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
      `}</style>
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
