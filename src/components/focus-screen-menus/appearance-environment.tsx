import type React from "react"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Upload, ImageIcon } from "lucide-react"

interface AppearanceEnvironmentProps {
  soundscapes: any[]
  selectedSoundscape: string
  onSoundscapeChange: (soundscape: string) => void
  customBackgroundImage: string | null // Re-added
  onSetCustomBackground: (image: string | null) => void // Re-added
}

export default function AppearanceEnvironment({
  soundscapes,
  selectedSoundscape,
  onSoundscapeChange,
  customBackgroundImage,
  onSetCustomBackground,
}: AppearanceEnvironmentProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Generate all possible option values from the soundscapes array
  const availableOptionValues = soundscapes.map((s) => s.name.toLowerCase().replace(" ", "-"))

  // Determine the actual value to use for the <select> element
  // If the current selectedSoundscape is not among the available options,
  // default to the first available soundscape, or an empty string if no soundscapes exist.
  const effectiveSelectedSoundscape = availableOptionValues.includes(selectedSoundscape)
    ? selectedSoundscape
    : availableOptionValues.length > 0
      ? availableOptionValues[0]
      : "" // Fallback

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        onSetCustomBackground(result)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-6">
      {/* Fixed Autumn Forest Background Preview */}
      <div>
        <h4 className="text-md font-semibold text-gray-900 mb-3">Background Theme</h4>
        <div className="relative overflow-hidden rounded-lg border-2 border-white/30">
          <div
            className="h-16 bg-cover bg-center flex items-center justify-center"
            style={{ backgroundImage: "url(/images/autumn-forest-bg.png)" }}
          >
            <div className="bg-black/30 text-white px-2 py-1 rounded-full text-xs font-medium">🍂 Autumn Forest</div>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2">Beautiful autumn forest scene for focused work</p>
      </div>

      {/* Sound & Visual Pairing */}
      <div>
        <h4 className="text-md font-semibold text-gray-900 mb-3">Sound & Visual Pairing</h4>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">Optional pairing of ambient audio (Focus Only)</p>

          <div className="relative">
            <select
              value={effectiveSelectedSoundscape} // Use the robust effective value
              onChange={(e) => onSoundscapeChange(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-app-green"
            >
              {/* Dynamically generate all options from the soundscapes array */}
              {soundscapes.map((soundscape, index) => (
                <option key={index} value={soundscape.name.toLowerCase().replace(" ", "-")}>
                  {soundscape.name}
                </option>
              ))}
              {/* Add a fallback option if no soundscapes are available and effectiveSelectedSoundscape is empty */}
              {availableOptionValues.length === 0 && <option value="">No soundscapes available</option>}
            </select>
          </div>

          <p className="text-xs text-gray-500">Can assign a sound profile to a task if the user chooses</p>
        </div>
      </div>

      {/* Custom Background Section - Re-added */}
      <div className="border-t border-gray-200 pt-4">
        <h4 className="text-md font-semibold text-gray-900 mb-3">Custom Background</h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 text-sm rounded-lg flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload Image
            </Button>
            {customBackgroundImage && (
              <Button
                onClick={() => onSetCustomBackground(null)}
                variant="outline"
                className="px-3 py-2 text-sm rounded-lg"
              >
                Remove
              </Button>
            )}
          </div>

          {customBackgroundImage && (
            <div className="relative">
              <img
                src={customBackgroundImage || "/placeholder.svg"}
                alt="Custom background preview"
                className="w-full h-20 object-cover rounded-lg"
              />
              <div className="absolute inset-0 bg-black/20 rounded-lg flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-white" />
              </div>
            </div>
          )}

          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          <p className="text-xs text-gray-500">Upload a custom background image for your focus sessions</p>
        </div>
      </div>
    </div>
  )
}
