import { useRef, useEffect } from "react"
import { X, Plus } from "lucide-react"
import NotesPanel, { type NotesPanelRef } from "./notes-panel"
import { useLightDarkMode } from '@/context/light-dark-context'
import { useAppSelector, useAppDispatch } from '../../../store/hooks'
import { setActiveMenu } from '../../../store/slices/pageSlice'

interface NotesOverlayProps {
  buttonRef?: React.RefObject<HTMLElement>
}

export default function NotesOverlay({ buttonRef }: NotesOverlayProps) {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(state => state.page.activeMenu === 'notes');
  const notesPanelRef = useRef<NotesPanelRef>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const mouseDownTargetRef = useRef<EventTarget | null>(null)
  const { cardColor, textColor, borderColor, scrollBarColor } = useLightDarkMode()

  const handleClose = () => {
    dispatch(setActiveMenu(null));
  };

  // Click outside to close functionality
  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      mouseDownTargetRef.current = event.target
    }

    function handleMouseUp(event: MouseEvent) {
      if (
        mouseDownTargetRef.current && 
        menuRef.current && 
        !menuRef.current.contains(mouseDownTargetRef.current as Node) &&
        !menuRef.current.contains(event.target as Node) &&
        !buttonRef?.current?.contains(mouseDownTargetRef.current as Node) &&
        !buttonRef?.current?.contains(event.target as Node)
      ) {
        handleClose()
      }
      mouseDownTargetRef.current = null
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleMouseDown)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousedown", handleMouseDown)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isOpen, buttonRef])

  if (!isOpen) return null

  const handleAddNote = () => {
    notesPanelRef.current?.addNote()
  }

  // Calculate position relative to button
  const getPositionStyle = () => {
    if (!buttonRef?.current) {
      // Fallback to fixed positioning
      return {
        position: 'fixed' as const,
        bottom: '5rem',
        right: '1.5rem'
      }
    }

    const buttonRect = buttonRef.current.getBoundingClientRect()
    const offset = 8 // Gap between button and menu

    return {
      position: 'fixed' as const,
      bottom: window.innerHeight - buttonRect.top + offset,
      right: window.innerWidth - buttonRect.right
    }
  }

  return (
    <div ref={menuRef} className="z-50" style={getPositionStyle()}>
      <div 
        className="rounded-2xl shadow-2xl border backdrop-blur-md w-[800px] h-[600px] flex flex-col overflow-hidden" 
        style={{ 
          backgroundColor: cardColor,
          borderColor: borderColor
        }}
      >
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: borderColor }}>
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold" style={{ color: textColor }}>Notes</h2>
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
          <button onClick={handleClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden" style={{ scrollbarWidth: 'thin', scrollbarColor: scrollBarColor }}>
          <NotesPanel ref={notesPanelRef} />
        </div>
      </div>
    </div>
  )
}
