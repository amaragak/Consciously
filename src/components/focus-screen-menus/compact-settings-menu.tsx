import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Palette, Users, X, Minimize2, Maximize2, Settings } from "lucide-react"
import AppearanceEnvironment from "./appearance-environment"
import CoFocusMode from "./co-focus-mode"

interface CompactSettingsMenuProps {
  isOpen: boolean
  onClose: () => void
  isMinimized: boolean
  onToggleMinimize: () => void
  soundscapes: any[]
  selectedSoundscape: string
  onSoundscapeChange: (soundscape: string) => void
  customBackgroundImage: string | null // Re-added
  onSetCustomBackground: (image: string | null) => void // Re-added
}

export default function CompactSettingsMenu({
  isOpen,
  onClose,
  isMinimized,
  onToggleMinimize,
  soundscapes,
  selectedSoundscape,
  onSoundscapeChange,
  customBackgroundImage, // Re-added
  onSetCustomBackground, // Re-added
}: CompactSettingsMenuProps) {
  const [activeTab, setActiveTab] = useState("appearance")
  const [coFocusEnabled, setCoFocusEnabled] = useState(false)
  const [size, setSize] = useState({ width: 480, height: 570 })
  const [isResizing, setIsResizing] = useState(false)

  if (!isOpen) return null

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMinimized) return

    setIsResizing(true)
    const startX = e.clientX
    const startY = e.clientY
    const startWidth = size.width
    const startHeight = size.height

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = Math.max(320, startWidth + (e.clientX - startX))
      const newHeight = Math.max(400, startHeight + (e.clientY - startY))
      setSize({ width: newWidth, height: newHeight })
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
  }

  const menuItems = [
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "cofocus", label: "Co-Focus", icon: Users },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "appearance":
        return (
          <div className="space-y-4">
            <AppearanceEnvironment
              soundscapes={soundscapes}
              selectedSoundscape={selectedSoundscape}
              onSoundscapeChange={onSoundscapeChange}
              customBackgroundImage={customBackgroundImage} // Re-added
              onSetCustomBackground={onSetCustomBackground} // Re-added
            />
          </div>
        )
      case "cofocus":
        return <CoFocusMode isEnabled={coFocusEnabled} onToggleEnabled={() => setCoFocusEnabled(!coFocusEnabled)} />
      default:
        return null
    }
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-6 left-20 z-40">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-3">
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-900">Settings</span>
            <button onClick={onToggleMinimize} className="text-gray-400 hover:text-gray-600 p-1">
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 left-6 z-40">
      <div
        className="bg-white rounded-2xl shadow-xl overflow-hidden flex border border-gray-200 relative"
        style={{ width: size.width, height: size.height }}
      >
        {/* Left Vertical Navigation */}
        <div className="w-12 bg-gray-50 flex flex-col items-center py-3 gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                variant="ghost"
                size="icon"
                className={`w-8 h-8 rounded-lg transition-all duration-200 ${
                  activeTab === item.id
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "text-gray-600 hover:text-blue-600 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-4 h-4" />
              </Button>
            )
          })}

          <div className="flex-1" />

          <Button
            onClick={onToggleMinimize}
            variant="ghost"
            size="icon"
            className="w-8 h-8 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-gray-100 transition-all duration-200"
          >
            <Minimize2 className="w-4 h-4" />
          </Button>

          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="w-8 h-8 rounded-lg text-gray-600 hover:text-red-600 hover:bg-gray-100 transition-all duration-200"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Main Content */}
        <div className="flex-1" style={{ width: size.width - 48 }}>
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {menuItems.find((item) => item.id === activeTab)?.label} Settings
              </h3>
            </div>

            {/* Content */}
            <div className="flex-1 p-4 overflow-y-auto" style={{ height: size.height - 80 }}>
              {renderContent()}
            </div>
          </div>
        </div>

        {/* Resize Handle */}
        <div
          className={`absolute bottom-0 right-0 w-4 h-4 cursor-se-resize ${
            isResizing ? "bg-blue-500" : "bg-gray-300 hover:bg-gray-400"
          } transition-colors`}
          onMouseDown={handleMouseDown}
          style={{
            clipPath: "polygon(100% 0%, 0% 100%, 100% 100%)",
          }}
        />
      </div>
    </div>
  )
}
