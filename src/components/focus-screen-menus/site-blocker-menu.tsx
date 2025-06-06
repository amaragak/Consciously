import { Button } from "@/components/ui/button"
import { X, Plus, Shield } from "lucide-react"

interface BlockedGroup {
  id: string
  name: string
  urls: string[]
  enabled: boolean
}

interface SiteBlockerMenuProps {
  isOpen: boolean
  onClose: () => void
  blockedGroups: BlockedGroup[]
  onToggleBlockedGroup: (id: string) => void
  showAddGroupPopup: boolean
  onShowAddGroupPopup: (show: boolean) => void
  newGroupName: string
  onSetNewGroupName: (name: string) => void
  newGroupUrls: string[]
  onAddUrlField: () => void
  onUpdateUrlField: (index: number, value: string) => void
  onRemoveUrlField: (index: number) => void
  onSaveBlockedGroup: () => void
}

export default function SiteBlockerMenu({
  isOpen,
  onClose,
  blockedGroups,
  onToggleBlockedGroup,
  showAddGroupPopup,
  onShowAddGroupPopup,
  newGroupName,
  onSetNewGroupName,
  newGroupUrls,
  onAddUrlField,
  onUpdateUrlField,
  onRemoveUrlField,
  onSaveBlockedGroup,
}: SiteBlockerMenuProps) {
  if (!isOpen) return null

  return (
    <div className="fixed top-20 left-6 w-80 bg-white rounded-2xl p-6 shadow-2xl z-40 border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center">
          <Shield className="w-6 h-6 mr-3" />
          Site Blocker
        </h3>
        <Button onClick={onClose} className="bg-transparent text-gray-600 hover:text-gray-900 rounded-full p-1">
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-gray-500 text-sm mb-2">
          <span>BLOCKED GROUPS</span>
          <button
            onClick={() => onShowAddGroupPopup(true)}
            className="text-gray-600 hover:text-gray-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {blockedGroups.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Shield className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">No blocked groups yet</p>
            <p className="text-xs">Click + to add your first group</p>
          </div>
        ) : (
          blockedGroups.map((group) => (
            <div key={group.id} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <span className="text-lg">🚫</span>
                <div>
                  <div className="text-gray-900 font-medium">{group.name}</div>
                  <div className="text-gray-500 text-sm">{group.urls.length} URLs</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleBlockedGroup(group.id)}
                  className={`w-10 h-6 rounded-full ${group.enabled ? "bg-green-500" : "bg-gray-300"} relative transition-colors`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${group.enabled ? "translate-x-5" : "translate-x-1"}`}
                  />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Group Popup */}
      {showAddGroupPopup && (
        <div className="absolute left-full top-0 ml-4 w-80 bg-white rounded-2xl p-4 shadow-2xl border border-gray-200 z-50">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-semibold text-gray-900">Add Blocked Group</h4>
            <button onClick={() => onShowAddGroupPopup(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => onSetNewGroupName(e.target.value)}
                placeholder="e.g., Social Media"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">URLs to Block</label>
              {newGroupUrls.map((url, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => onUpdateUrlField(index, e.target.value)}
                    placeholder="e.g., facebook.com"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900"
                  />
                  {newGroupUrls.length > 1 && (
                    <button onClick={() => onRemoveUrlField(index)} className="text-red-500 hover:text-red-700 p-2">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={onAddUrlField}
                className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Add URL
              </button>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={onSaveBlockedGroup}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
              >
                Save Group
              </button>
              <button
                onClick={() => onShowAddGroupPopup(false)}
                className="flex-1 bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
