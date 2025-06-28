import { useState } from "react"
import { X, Palette, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import AppearanceEnvironment from "./appearance-environment"
// import FavoritesRecurring from "./favorites-recurring"
// import FocusStats from "./focus-stats"
import CoFocusMode from "./co-focus-mode"

interface FocusSettingsPanelProps {
  isOpen: boolean
  onClose: () => void
  themes: any[]
  currentTheme: string
  onThemeChange: (theme: any) => void
  blurBackground: boolean
  onBlurBackgroundToggle: () => void
  soundscapes: any[]
  selectedSoundscape: string
  onSoundscapeChange: (soundscape: string) => void
}

export default function FocusSettingsPanel({
  isOpen,
  onClose,
  themes,
  currentTheme,
  onThemeChange,
  blurBackground,
  onBlurBackgroundToggle,
  soundscapes,
  selectedSoundscape,
  onSoundscapeChange,
}: FocusSettingsPanelProps) {
  const [activeTab, setActiveTab] = useState("appearance")
  // const [showStatsInFocusMode, setShowStatsInFocusMode] = useState(false)
  const [coFocusEnabled, setCoFocusEnabled] = useState(false)

  if (!isOpen) return null

  const menuItems = [
    {
      id: "appearance",
      label: "Appearance & Env.",
      icon: Palette,
    },
    // {
    //   id: "favorites",
    //   label: "Favorites & Recurring",
    //   icon: Star,
    // },
    // {
    //   id: "stats",
    //   label: "Focus Stats",
    //   icon: BarChart3,
    // },
    {
      id: "cofocus",
      label: "Co-Focus Mode",
      icon: Users,
    },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "appearance":
        return (
          <AppearanceEnvironment
            themes={themes}
            currentTheme={currentTheme}
            onThemeChange={onThemeChange}
            blurBackground={blurBackground}
            onBlurBackgroundToggle={onBlurBackgroundToggle}
            soundscapes={soundscapes}
            selectedSoundscape={selectedSoundscape}
            onSoundscapeChange={onSoundscapeChange}
          />
        )
      // case "favorites":
      //   return (
      //     <FavoritesRecurring
      //       favoriteTasks={favoriteTasks}
      //       recurringTasks={recurringTasks}
      //       onAddFavoriteTask={onAddFavoriteTask}
      //       onRemoveFavoriteTask={onRemoveFavoriteTask}
      //       onAddRecurringTask={onAddRecurringTask}
      //       onRemoveRecurringTask={onRemoveRecurringTask}
      //       onUseTaskToday={onUseTaskToday}
      //     />
      //   )
      // case "stats":
      //   return (
      //     <FocusStats
      //       tasksCompletedToday={3}
      //       totalFocusMinutes={42}
      //       favoriteTaskUsage={2}
      //       showStatsInFocusMode={showStatsInFocusMode}
      //       onToggleStatsInFocusMode={() => setShowStatsInFocusMode(!showStatsInFocusMode)}
      //     />
      //   )
      case "cofocus":
        return <CoFocusMode isEnabled={coFocusEnabled} onToggleEnabled={() => setCoFocusEnabled(!coFocusEnabled)} />
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-[900px] h-[600px] flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-64 bg-gray-50 border-r border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Focus Mode Settings</h2>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    activeTab === item.id
                      ? "bg-teal-100 text-teal-700 border border-teal-200"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Right Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {menuItems.find((item) => item.id === activeTab)?.label}
            </h3>
            <Button
              onClick={onClose}
              className="bg-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full p-2"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">{renderContent()}</div>
        </div>
      </div>
    </div>
  )
}
