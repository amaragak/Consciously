import { X, NotebookText } from "lucide-react"
import NotesPanel from "./notes-panel"

interface NotesManagerProps {
  isOpen: boolean
  onClose: () => void
}

export default function NotesManager({ isOpen, onClose }: NotesManagerProps) {
  if (!isOpen) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[480px] h-[500px] bg-white backdrop-blur-md rounded-2xl shadow-lg overflow-hidden flex">
      {/* Left Vertical Navigation (Placeholder for future Notes filters/views) */}
      <div className="w-14 bg-gray-50 flex flex-col items-center py-6 gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-teal-600" title="All Notes">
          <NotebookText className="w-5 h-5" />
        </div>
        {/* Add more navigation items for notes here if needed */}
        <div className="flex-1" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-gray-900">Notes</h2>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 overflow-y-auto min-h-[300px]">
          <NotesPanel />
        </div>
      </div>
    </div>
  )
}
