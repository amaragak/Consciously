import { Users, Wifi, WifiOff } from "lucide-react"

interface CoFocusModeProps {
  isEnabled: boolean
  onToggleEnabled: () => void
}

export default function CoFocusMode({ isEnabled = false, onToggleEnabled }: CoFocusModeProps) {
  return (
    <div className="space-y-6">
      {/* Description */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Co-Focus Mode</h3>
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-6 h-6 text-blue-600" />
            <span className="text-blue-900 font-medium">Coming Soon</span>
          </div>
          <p className="text-gray-700 text-sm mb-3">"Soon, you'll be able to see who else is focusing — quietly."</p>
          <p className="text-gray-600 text-xs">A gentle social feature for team accountability without pressure.</p>
        </div>
      </div>

      {/* Placeholder Features */}
      <div>
        <h4 className="text-md font-medium text-gray-900 mb-3">Planned Features</h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg opacity-60">
            <Wifi className="w-5 h-5 text-gray-400" />
            <div>
              <div className="text-gray-700 font-medium">Invite Box (Disabled)</div>
              <div className="text-gray-500 text-sm">Send focus session invites to teammates</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg opacity-60">
            <WifiOff className="w-5 h-5 text-gray-400" />
            <div>
              <div className="text-gray-700 font-medium">Coming Soon Badge</div>
              <div className="text-gray-500 text-sm">Quiet presence indicators</div>
            </div>
          </div>
        </div>
      </div>

      {/* Enable Toggle */}
      <div>
        <h4 className="text-md font-medium text-gray-900 mb-3">Settings</h4>
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div>
            <div className="text-gray-900 font-medium">Enable when ready</div>
            <div className="text-gray-500 text-sm">Get notified when Co-Focus Mode launches</div>
          </div>
          <button
            onClick={onToggleEnabled}
            className={`w-12 h-6 rounded-full transition-colors ${isEnabled ? "bg-blue-500" : "bg-gray-300"}`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                isEnabled ? "translate-x-6" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  )
}
