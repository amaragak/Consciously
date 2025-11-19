import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react"
import {
  X,
  Bold,
  Italic,
  Strikethrough,
  Link,
  List,
  Heading1,
  Heading2,
  Sparkle,
  Highlighter,
  NotebookText,
  Search,
  Mic,
  MicOff,
  Code2,
  AlignLeft,
  Type,
  Palette,
} from "lucide-react"
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { NotesService, Note } from '../../../services/NotesService'
import { useNotes } from '../../../context/notes-context'
import { useLightDarkMode } from '@/context/light-dark-context'

// Declare global interfaces for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

interface SpeechRecognitionEvent {
  resultIndex: number
  results: {
    [key: number]: {
      [key: number]: {
        transcript: string
      }
      isFinal: boolean
    }
    length: number
  }
}

interface SpeechRecognitionErrorEvent {
  error: string
}

export interface NotesPanelRef {
  addNote: (title?: string) => void
  focusNewNoteInput: () => void
}

const NotesPanel = forwardRef<NotesPanelRef>((props, ref) => {
  const { notes, loading, error, addNote: addNoteToContext, updateNote: updateNoteInContext, deleteNote: deleteNoteFromContext, refreshNotes } = useNotes()
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const [newNoteTitle, setNewNoteTitle] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [recognition, setRecognition] = useState<any>(null)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showFontPicker, setShowFontPicker] = useState(false)
  const { cardColor, textColor, subCardColor, light, sideBarColor, borderColor, selectedBorderColor } = useLightDarkMode()
  
  // Client-side state for the currently edited note
  const [currentNoteContent, setCurrentNoteContent] = useState("")
  const [currentNoteTitle, setCurrentNoteTitle] = useState("")
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  
  // Tag input state
  const [showTagInput, setShowTagInput] = useState(false)
  const [tagInput, setTagInput] = useState("")
  
  const [currentNoteTags, setCurrentNoteTags] = useState<string[]>([])
  
  const quillRef = useRef<ReactQuill>(null)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const isLoadingNoteRef = useRef(false)
  const notesService = NotesService.getInstance()

  // Create computed notes list that uses local state for the currently edited note
  const computedNotes = notes.map((note) => {
    if (note.noteId === selectedNoteId) {
      // Use local state for the currently edited note
      return {
        ...note,
        title: currentNoteTitle || note.title,
        content: currentNoteContent !== undefined ? currentNoteContent : note.content,
        tags: currentNoteTags.length > 0 ? currentNoteTags : (note.tags || [])
      }
    }
    return note
  })

  const selectedNote = computedNotes.find((note) => note.noteId === selectedNoteId)

  // Font options
  const fontOptions = [
    { value: 'sans-serif', label: 'Sans Serif', family: 'ui-sans-serif, system-ui, sans-serif' },
    { value: 'serif', label: 'Serif', family: 'ui-serif, Georgia, serif' },
    { value: 'monospace', label: 'Monospace', family: 'ui-monospace, "Cascadia Code", monospace' },
    { value: 'Inter', label: 'Inter', family: 'Inter, sans-serif' },
    { value: 'Poppins', label: 'Poppins', family: 'Poppins, sans-serif' },
    { value: 'Roboto', label: 'Roboto', family: 'Roboto, sans-serif' },
    { value: 'Open Sans', label: 'Open Sans', family: '"Open Sans", sans-serif' },
  ]

  // Color options
  const colorOptions = [
    '#000000', '#374151', '#6B7280', '#9CA3AF', // Grays
    '#DC2626', '#EF4444', '#F87171', '#FCA5A5', // Reds
    '#D97706', '#F59E0B', '#FBBF24', '#FCD34D', // Oranges/Yellows
    '#059669', '#10B981', '#34D399', '#6EE7B7', // Greens
    '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', // Blues
    '#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD', // Purples
    '#DB2777', '#EC4899', '#F472B6', '#F9A8D4', // Pinks
  ]

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const recognitionInstance = new SpeechRecognition()
      
      recognitionInstance.continuous = true
      recognitionInstance.interimResults = true
      recognitionInstance.lang = 'en-US'
      
      recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = ''
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          }
        }
        
        if (finalTranscript && quillRef.current) {
          const quill = quillRef.current.getEditor()
          const currentContent = quill.getText()
          const newContent = currentContent + ' ' + finalTranscript
          quill.setText(newContent)
          
          // Update client-side state
          setCurrentNoteContent(quill.root.innerHTML)
          setHasUnsavedChanges(true)
        }
      }
      
      recognitionInstance.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error)
        setIsRecording(false)
      }
      
      recognitionInstance.onend = () => {
        setIsRecording(false)
      }
      
      setRecognition(recognitionInstance)
    }
  }, [])

  // Save current note to server when navigating away
  const saveCurrentNote = useCallback(async () => {
    if (selectedNoteId && hasUnsavedChanges) {
      try {
        await notesService.updateNote(selectedNoteId, { 
          content: currentNoteContent,
          title: currentNoteTitle 
        })
        setHasUnsavedChanges(false)
        
        // Update context after saving so UI reflects the changes
        updateNoteInContext(selectedNoteId, { 
          content: currentNoteContent,
          title: currentNoteTitle 
        })
      } catch (err) {
        console.error('Error saving note:', err)
        // Note: error is now managed by the context
      }
    }
  }, [selectedNoteId, hasUnsavedChanges, currentNoteContent, currentNoteTitle, notesService, updateNoteInContext])

  // Save note when component unmounts or when navigating away
  useEffect(() => {
    return () => {
      saveCurrentNote()
    }
  }, [saveCurrentNote])

  // Fetch notes from API when panel opens
  useEffect(() => {
    refreshNotes()
  }, []) // Only run once when component mounts

  // Auto-select note on mount: create new note if none exist, or select most recent
  useEffect(() => {
    if (!loading && notes.length === 0) {
      // No notes exist, create a new one
      const newId = Date.now().toString()
      const localNote: Note = {
        userId: 'local-user',
        noteId: newId,
        title: "New Note",
        content: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [],
        archived: false
      }
      addNoteToContext(localNote)
      setSelectedNoteId(newId)
      setCurrentNoteContent(localNote.content)
      setCurrentNoteTitle(localNote.title)
      setCurrentNoteTags(localNote.tags || [])
      setHasUnsavedChanges(false)
    } else if (!loading && notes.length > 0 && !selectedNoteId) {
      // Notes exist but none selected, select the most recent one
      const mostRecentNote = notes.reduce((latest, current) => 
        new Date(current.updatedAt) > new Date(latest.updatedAt) ? current : latest
      )
      handleNoteSelection(mostRecentNote.noteId)
    }
  }, [loading, notes, selectedNoteId, addNoteToContext])

  // Handle note selection - save current note and load new one
  const handleNoteSelection = useCallback(async (noteId: string) => {
    // Save current note if there are unsaved changes
    if (selectedNoteId && hasUnsavedChanges) {
      await saveCurrentNote()
    }
    
    // Set flag to prevent auto-focus during content load
    isLoadingNoteRef.current = true
    
    // Load the new note into client state (use computedNotes to get latest state)
    const allNotes = notes.map((note) => {
      if (note.noteId === selectedNoteId) {
        return {
          ...note,
          title: currentNoteTitle || note.title,
          content: currentNoteContent !== undefined ? currentNoteContent : note.content,
          tags: currentNoteTags.length > 0 ? currentNoteTags : (note.tags || [])
        }
      }
      return note
    })
    const newSelectedNote = allNotes.find(note => note.noteId === noteId)
    if (newSelectedNote) {
      setSelectedNoteId(noteId)
      setCurrentNoteContent(newSelectedNote.content)
      setCurrentNoteTitle(newSelectedNote.title)
      setCurrentNoteTags(newSelectedNote.tags || [])
      setHasUnsavedChanges(false)
      
      // Remove focus/cursor after content is loaded
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (quillRef.current) {
            const quill = quillRef.current.getEditor()
            quill.blur()
            const editorElement = quill.root
            if (editorElement && document.activeElement === editorElement) {
              editorElement.blur()
            }
            // Also blur any focused element within the editor
            const focusedElement = editorElement?.querySelector(':focus')
            if (focusedElement && focusedElement instanceof HTMLElement) {
              focusedElement.blur()
            }
          }
          // Reset flag after blur
          setTimeout(() => {
            isLoadingNoteRef.current = false
          }, 100)
        })
      })
    }
  }, [selectedNoteId, hasUnsavedChanges, notes, saveCurrentNote])

  // Expose addNote and focusNewNoteInput via ref
  useImperativeHandle(ref, () => ({
    addNote: async (title = "") => {
      console.log('NotesPanel: Creating new note with title:', title)
      // Save current note if there are unsaved changes
      if (selectedNoteId && hasUnsavedChanges) {
        await saveCurrentNote()
      }

      // Create optimistic note immediately (don't wait for API)
      const newId = Date.now().toString()
      const optimisticNote: Note = {
        userId: 'local-user',
        noteId: newId,
        title: title.trim() || "New Note",
        content: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [],
        archived: false
      }
      
      // Add to context and select immediately (optimistic update)
      addNoteToContext(optimisticNote)
      setSelectedNoteId(optimisticNote.noteId)
      setCurrentNoteContent(optimisticNote.content)
      setCurrentNoteTitle(optimisticNote.title)
      setCurrentNoteTags(optimisticNote.tags || [])
      setHasUnsavedChanges(false)
      console.log('NotesPanel: Note added optimistically and ready for editing')
      
      // Create note in background (don't await - let it happen async)
      const optimisticNoteId = optimisticNote.noteId
      notesService.createNote({
        title: optimisticNote.title,
        content: optimisticNote.content,
        tags: optimisticNote.tags
      }).then((serverNote) => {
        // Update the note with server response if successful
        updateNoteInContext(optimisticNoteId, {
          noteId: serverNote.noteId,
          userId: serverNote.userId,
          createdAt: serverNote.createdAt,
          updatedAt: serverNote.updatedAt
        })
        // Update selected note ID if it's still the optimistic note
        setSelectedNoteId((currentSelectedId) => {
          if (currentSelectedId === optimisticNoteId) {
            return serverNote.noteId
          }
          return currentSelectedId
        })
        console.log('NotesPanel: Note synced with server:', serverNote)
      }).catch((err) => {
        console.error('Error creating note on server (keeping local):', err)
        // Note stays as local-only, which is fine
      })
    },
    focusNewNoteInput: () => {
      if (quillRef.current) {
        quillRef.current.focus()
      }
    },
  }))

  // Remove focus/cursor and set default color when a note is selected (only on note change, not content change)
  useEffect(() => {
    if (selectedNoteId && quillRef.current) {
      // Set flag to prevent auto-focus
      isLoadingNoteRef.current = true
      
      // Use requestAnimationFrame to ensure ReactQuill has finished rendering
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const quill = quillRef.current?.getEditor()
          if (quill) {
            // Remove focus so cursor is not visible - blur both Quill instance and DOM element
            quill.blur()
            const editorElement = quill.root
            if (editorElement && document.activeElement === editorElement) {
              editorElement.blur()
            }
            // Also blur any focused element within the editor
            const focusedElement = editorElement?.querySelector(':focus')
            if (focusedElement && focusedElement instanceof HTMLElement) {
              focusedElement.blur()
            }
            // Set default black color for new content
            quill.format('color', textColor)
          }
          // Reset flag after blur - use longer timeout to ensure ReactQuill has settled
          setTimeout(() => {
            isLoadingNoteRef.current = false
          }, 500)
        })
      })
    }
  }, [selectedNoteId, textColor]) // Removed currentNoteContent from dependencies

  // Prevent focus events during note loading
  useEffect(() => {
    if (!quillRef.current) return
    
    const quill = quillRef.current.getEditor()
    const editorElement = quill.root
    
    const handleFocus = (e: FocusEvent) => {
      if (isLoadingNoteRef.current) {
        e.preventDefault()
        e.stopPropagation()
        if (e.target instanceof HTMLElement) {
          e.target.blur()
        }
      }
    }
    
    editorElement.addEventListener('focus', handleFocus, true)
    editorElement.addEventListener('focusin', handleFocus, true)
    
    return () => {
      editorElement.removeEventListener('focus', handleFocus, true)
      editorElement.removeEventListener('focusin', handleFocus, true)
    }
  }, [selectedNoteId]) // Removed currentNoteContent from dependencies

  const deleteNote = async (noteId: string) => {
    // Save current note if it's the one being deleted and has changes
    if (selectedNoteId === noteId && hasUnsavedChanges) {
      await saveCurrentNote()
    }

    try {
      await notesService.deleteNote(noteId)
      deleteNoteFromContext(noteId)
      if (selectedNoteId === noteId) {
        setSelectedNoteId(null)
        setCurrentNoteContent("")
        setCurrentNoteTitle("")
        setCurrentNoteTags([])
        setHasUnsavedChanges(false)
      }
    } catch (err) {
      console.error('Error deleting note:', err)
      // Note: error is now managed by the context
    }
  }

  const updateNoteTitle = (newTitle: string) => {
    setCurrentNoteTitle(newTitle)
    setHasUnsavedChanges(true)
    // Don't update context here - will be saved when switching notes or closing editor
  }

  const handleContentChange = (content: string) => {
    setCurrentNoteContent(content)
    setHasUnsavedChanges(true)
    // Don't update context here - will be saved when switching notes or closing editor
  }

  const toggleVoiceRecording = () => {
    if (!recognition) {
      alert('Speech recognition is not supported in this browser.')
      return
    }

    if (isRecording) {
      recognition.stop()
      setIsRecording(false)
    } else {
      recognition.start()
      setIsRecording(true)
    }
  }

  // Custom toolbar handlers
  const handleBold = () => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const format = quill.getFormat()
      quill.format('bold', !format.bold)
    }
  }

  const handleItalic = () => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const format = quill.getFormat()
      quill.format('italic', !format.italic)
    }
  }

  const handleUnderline = () => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const format = quill.getFormat()
      quill.format('underline', !format.underline)
    }
  }

  const handleStrike = () => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const format = quill.getFormat()
      quill.format('strike', !format.strike)
    }
  }

  const handleLink = () => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const url = prompt('Enter the URL:')
      if (url) {
        quill.format('link', url)
      }
    }
  }

  const handleHeader = (level: number) => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      quill.format('header', level || false)
    }
  }

  const handleList = (type: 'bullet' | 'ordered') => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const format = quill.getFormat()
      quill.format('list', format.list === type ? false : type)
    }
  }

  const handleCodeBlock = () => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const format = quill.getFormat()
      quill.format('code-block', !format['code-block'])
    }
  }

  const handleColor = (color: string) => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      quill.format('color', color)
      setShowColorPicker(false)
    }
  }

  const handleFont = (fontFamily: string) => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      quill.format('font', fontFamily)
      setShowFontPicker(false)
    }
  }

  // Use computedNotes for filtering so search includes local state changes
  const filteredNotes = computedNotes.filter((note) => {
    const lower = searchTerm.toLowerCase()
    return (
      note.title.toLowerCase().includes(lower) ||
      (note.tags || []).some((t) => t.toLowerCase().includes(lower))
    )
  })

  // Quill modules configuration
  const modules = {
    toolbar: false, // We'll use custom toolbar
    clipboard: {
      matchVisual: false,
    },
  }

  const formats = [
    'header', 'font', 'size', 'bold', 'italic', 'underline', 'strike',
    'color', 'background', 'blockquote', 'list', 'bullet', 'indent',
    'link', 'image', 'code-block', 'code'
  ]

  useEffect(() => {
    if (selectedNote) {
      setCurrentNoteTags(selectedNote.tags || [])
    }
  }, [selectedNote?.tags])

  return (
    <>
      {/* Left Sidebar - Note List */}
      <div className="w-1/3 p-4 flex flex-col" style={{ backgroundColor: sideBarColor, borderRight: `1px solid ${borderColor}` }}>
        {/* Search Input */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search notes or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 pl-8 border rounded-lg text-sm focus:outline-none focus:ring-2 notes-panel-search-input"
            style={{ 
              backgroundColor: cardColor, 
              color: textColor, 
              borderColor: borderColor,
              borderWidth: '1px',
              borderStyle: 'solid'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = selectedBorderColor;
              e.target.style.boxShadow = `0 0 0 2px ${selectedBorderColor}33`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = borderColor;
              e.target.style.boxShadow = 'none';
            }}
          />
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {filteredNotes.length === 0 && searchTerm === "" ? (
            <div className="text-center py-8 text-gray-400">
              <NotebookText className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm">No notes yet</p>
              <p className="text-xs">Click the '+' button in the header to create your first note!</p>
            </div>
          ) : filteredNotes.length === 0 && searchTerm !== "" ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-sm">No notes found for "{searchTerm}"</p>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div
                key={note.noteId}
                onClick={() => handleNoteSelection(note.noteId)}
                className={`p-3 rounded-lg cursor-pointer transition-colors flex justify-between items-center group`}
                style={{ backgroundColor: cardColor, color: textColor, border: selectedNoteId === note.noteId ? `2px solid ${selectedBorderColor}` : '2px solid transparent' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate" style={{ color: textColor }}>
                    {note.title || "Untitled Note"}
                  </div>
                  <div className="text-xs" style={{ color: textColor, opacity: 0.7 }}>{new Date(note.updatedAt).toLocaleDateString()}</div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteNote(note.noteId)
                  }}
                  className={`ml-2 p-1 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 ${
                    selectedNoteId === note.noteId ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  } transition-opacity`}
                  title="Delete note"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Content - Note Editor */}
      <div className="flex-1 p-4 flex flex-col">
        {selectedNote ? (
          <>
            {/* Title Input & Tag Button */}
            <div className="flex items-center gap-2 mb-4">
              <input
                type="text"
                value={currentNoteTitle}
                onChange={(e) => updateNoteTitle(e.target.value)}
                placeholder="Note title"
                className="flex-1 text-2xl font-bold bg-transparent border-b focus:outline-none focus:border-teal-400 pb-2"
                style={{ color: textColor, borderColor: borderColor }}
              />
              <button
                onClick={() => {
                  setShowTagInput(!showTagInput)
                  setTimeout(() => {
                    if (showTagInput) return
                    // focus later
                  }, 0)
                }}
                className="px-3 py-1 text-xs rounded-lg border"
                style={{ borderColor: borderColor, color: textColor }}
              >
                Add Tag
              </button>
              {showTagInput && (
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && tagInput.trim() !== '') {
                      const newTag = tagInput.trim()
                      if (selectedNoteId) {
                        const newTags = Array.from(new Set([...(currentNoteTags || []), newTag]))
                        setCurrentNoteTags(newTags)
                        updateNoteInContext(selectedNoteId, { tags: newTags })
                        notesService.updateNote(selectedNoteId, { tags: newTags })
                      }
                      setTagInput('')
                      setShowTagInput(false)
                    }
                  }}
                  placeholder="Tag"
                  className="ml-2 px-2 py-1 border rounded-lg text-sm"
                  style={{ borderColor: borderColor, color: textColor, backgroundColor: cardColor, width: '120px' }}
                  autoFocus
                />
              )}
            </div>
            {/* Tags Display */}
            {currentNoteTags && currentNoteTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {currentNoteTags.map((t) => (
                  <span key={t} className="px-2 py-1 text-xs rounded-lg" style={{ backgroundColor: subCardColor, color: textColor }}>
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {/* Custom Toolbar */}
            <div className="flex flex-wrap gap-2 mb-4 p-2 rounded-lg relative" style={{ backgroundColor: subCardColor }}>
              {/* Font Family Picker */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowFontPicker(!showFontPicker)
                    setShowColorPicker(false)
                  }}
                  className="p-2 rounded-md transition-colors"
                  style={{ color: textColor }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  title="Font Family"
                >
                  <Type className="w-4 h-4" />
                </button>
                
                {showFontPicker && (
                  <div className="absolute top-full left-0 mt-1 border border-gray-200 rounded-lg shadow-lg z-10 min-w-[180px]" style={{ backgroundColor: light ? 'white' : 'black' }}>
                    <div className="p-2 space-y-1">
                      {fontOptions.map((font) => (
                        <button
                          key={font.value}
                          onClick={() => handleFont(font.value)}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded text-sm transition-colors"
                          style={{ fontFamily: font.family, color: light ? 'black' : 'white', backgroundColor: 'transparent' }}
                        >
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Color Picker - Commented out for light/dark mode compatibility */}
              {/* <div className="relative">
                <button
                  onClick={() => {
                    setShowColorPicker(!showColorPicker)
                    setShowFontPicker(false)
                  }}
                  className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                  title="Text Color"
                >
                  <Palette className="w-4 h-4" />
                </button>
                
                {showColorPicker && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 p-3">
                    <div className="grid grid-cols-4 gap-2 w-32">
                      {colorOptions.map((color) => (
                        <button
                          key={color}
                          onClick={() => handleColor(color)}
                          className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div> */}

              <div style={{ width: 1, background: borderColor, margin: '0 0.25rem', alignSelf: 'stretch' }} />

              <button
                onClick={handleBold}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={handleItalic}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                onClick={handleUnderline}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Underline"
              >
                <Strikethrough className="w-4 h-4" />
              </button>
              <button
                onClick={handleStrike}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Strikethrough"
              >
                <Strikethrough className="w-4 h-4" />
              </button>
              <button
                onClick={handleLink}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Link"
              >
                <Link className="w-4 h-4" />
              </button>
              
              <div style={{ width: 1, background: borderColor, margin: '0 0.25rem', alignSelf: 'stretch' }} />
              
              <button
                onClick={() => handleHeader(1)}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Heading 1"
              >
                <Heading1 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleHeader(2)}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Heading 2"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              
              <div style={{ width: 1, background: borderColor, margin: '0 0.25rem', alignSelf: 'stretch' }} />
              
              <button
                onClick={() => handleList('bullet')}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleList('ordered')}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Numbered List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={handleCodeBlock}
                className="p-2 rounded-md transition-colors"
                style={{ color: textColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Code Block"
              >
                <Code2 className="w-4 h-4" />
              </button>
              
              <div style={{ width: 1, background: borderColor, margin: '0 0.25rem', alignSelf: 'stretch' }} />
              
              <button
                onClick={toggleVoiceRecording}
                className={`p-2 rounded-md transition-colors ${
                  isRecording ? 'bg-red-50' : ''
                }`}
                style={{ color: isRecording ? 'red' : textColor }}
                onMouseEnter={(e) => !isRecording && (e.currentTarget.style.backgroundColor = cardColor)}
                onMouseLeave={(e) => !isRecording && (e.currentTarget.style.backgroundColor = 'transparent')}
                title={isRecording ? "Stop recording" : "Start voice recording"}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              
              <button
                className="p-2 rounded-md cursor-not-allowed"
                style={{ color: textColor, opacity: 0.5 }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Highlight (Coming Soon)"
              >
                <Highlighter className="w-4 h-4" />
              </button>
              <button
                className="p-2 rounded-md cursor-not-allowed"
                style={{ color: textColor, opacity: 0.5 }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cardColor}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title="Sparkle (Coming Soon)"
              >
                <Sparkle className="w-4 h-4" />
              </button>
            </div>

            {/* React Quill Editor */}
            <div 
              className="flex-1 border rounded-lg overflow-hidden" 
              style={{ background: cardColor, borderColor: borderColor }}
              onMouseDown={(e) => {
                // Prevent focus if we're loading a note
                if (isLoadingNoteRef.current) {
                  e.preventDefault()
                }
              }}
            >
              <ReactQuill
                ref={quillRef}
                theme="snow"
                value={currentNoteContent}
                onChange={handleContentChange}
                modules={modules}
                formats={formats}
                placeholder="Start writing your note..."
                style={{
                  height: '100%',
                }}
                bounds="self"
                preserveWhitespace={true}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center" style={{ color: textColor }}>
            {notes.length > 0 ? (
              <p>Select a note from the left to start editing.</p>
            ) : (
              <p>Click the '+' button in the header to create your first note!</p>
            )}
          </div>
        )}
      </div>

      {/* Click outside to close dropdowns */}
      {(showColorPicker || showFontPicker) && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => {
            setShowColorPicker(false)
            setShowFontPicker(false)
          }}
        />
      )}

      {/* Custom Styles for Quill */}
      <style dangerouslySetInnerHTML={{
        __html: `
          .ql-toolbar {
            display: none !important;
          }
          .ql-container {
            border: none !important;
            font-family: inherit;
            height: calc(100% - 42px) !important;
          }
          .ql-editor {
            padding: 1rem;
            min-height: 200px;
            font-size: 14px;
            line-height: 1.6;
            height: 100% !important;
            overflow-y: auto;
            color: ${textColor} !important;
          }
          .ql-editor:focus {
            outline: none;
          }
          .ql-editor.ql-blank::before {
            color: ${textColor};
            opacity: 0.7;
            font-style: normal;
            font-size: 14px;
          }
          .ql-editor h1 {
            font-size: 1.875rem;
            font-weight: 700;
            margin: 1rem 0 0.5rem 0;
            color: ${textColor} !important;
          }
          .ql-editor h2 {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 1rem 0 0.5rem 0;
            color: ${textColor} !important;
          }
          .ql-editor p {
            margin: 0.5rem 0;
            color: ${textColor} !important;
          }
          .ql-editor ul, .ql-editor ol {
            margin: 0.5rem 0;
            padding-left: 1.5rem;
            color: ${textColor} !important;
          }
          .ql-editor blockquote {
            border-left: 4px solid #e5e7eb;
            padding-left: 1rem;
            margin: 1rem 0;
            font-style: italic;
            color: ${textColor} !important;
          }
          .ql-editor pre {
            background-color: #f3f4f6;
            padding: 1rem;
            border-radius: 0.375rem;
            margin: 1rem 0;
            overflow-x: auto;
            color: ${textColor} !important;
          }
          .ql-editor code {
            background-color: #f3f4f6;
            padding: 0.125rem 0.25rem;
            border-radius: 0.25rem;
            font-size: 0.875rem;
            color: ${textColor} !important;
          }
          .ql-editor strong {
            font-weight: 700;
          }
          .ql-editor em {
            font-style: italic;
          }
          .ql-editor u {
            text-decoration: underline;
          }
          .ql-editor s {
            text-decoration: line-through;
          }
          .ql-editor a {
            color: #3b82f6;
            text-decoration: underline;
          }
          .ql-editor a:hover {
            color: #1d4ed8;
          }
          
          /* Default text color for all content */
          .ql-editor * {
            color: inherit;
          }
          
          /* Ensure new content defaults to textColor */
          .ql-editor:not([data-placeholder]):empty::before {
            color: ${textColor};
          }
          
          /* Font family styles */
          .ql-font-sans-serif {
            font-family: ui-sans-serif, system-ui, sans-serif;
          }
          .ql-font-serif {
            font-family: ui-serif, Georgia, serif;
          }
          .ql-font-monospace {
            font-family: ui-monospace, "Cascadia Code", monospace;
          }
          .ql-font-Inter {
            font-family: Inter, sans-serif;
          }
          .ql-font-Poppins {
            font-family: Poppins, sans-serif;
          }
          .ql-font-Roboto {
            font-family: Roboto, sans-serif;
          }
          .ql-font-Open\\ Sans {
            font-family: "Open Sans", sans-serif;
          }
          
          /* Custom placeholder color for search bar */
          .notes-panel-search-input::placeholder {
            color: ${textColor}99;
          }
        `
      }} />
    </>
  )
})

NotesPanel.displayName = "NotesPanel"

export default NotesPanel