import { useRef } from "react"
import { X, Plus } from "lucide-react"
import NotesPanel, { type NotesPanelRef } from "./notes-panel"
import { useLightDarkMode } from '@/context/light-dark-context'

interface NotesOverlayProps {
  isOpen: boolean
  onClose: () => void
}

export default function NotesOverlay({ isOpen, onClose }: NotesOverlayProps) {
  const notesPanelRef = useRef<NotesPanelRef>(null)
  const { cardColor, textColor, borderColor } = useLightDarkMode()

  if (!isOpen) return null

  const handleAddNote = () => {
    notesPanelRef.current?.addNote()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="rounded-2xl shadow-2xl w-[90%] h-[90%] flex flex-col overflow-hidden" style={{ background: cardColor }}>
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: borderColor }}>
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold" style={{ color: textColor }}>Notes</h2>
            {/* Only the Add Note button remains */}
            <div className="flex gap-2">
              <button
                onClick={handleAddNote}
                className="p-2 rounded-md hover:bg-gray-100"
                style={{ color: textColor }}
                title="Add new note"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex">
          <NotesPanel ref={notesPanelRef} />
        </div>
      </div>
    </div>
  )
}
