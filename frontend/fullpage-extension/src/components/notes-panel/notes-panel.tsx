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
import { NotesService, Note } from '../../services/NotesService'
import { useNotes } from '../../context/notes-context'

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
  const { notes, loading, error, addNote: addNoteToContext, updateNote: updateNoteInContext, deleteNote: deleteNoteFromContext } = useNotes()
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const [newNoteTitle, setNewNoteTitle] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [recognition, setRecognition] = useState<any>(null)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showFontPicker, setShowFontPicker] = useState(false)
  
  // Client-side state for the currently edited note
  const [currentNoteContent, setCurrentNoteContent] = useState("")
  const [currentNoteTitle, setCurrentNoteTitle] = useState("")
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  
  const quillRef = useRef<ReactQuill>(null)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const notesService = NotesService.getInstance()

  const selectedNote = notes.find((note) => note.noteId === selectedNoteId)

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
        
        // Don't update context here since it's already been updated during editing
        // The server response will be merged when the context reloads
      } catch (err) {
        console.error('Error saving note:', err)
        // Note: error is now managed by the context
      }
    }
  }, [selectedNoteId, hasUnsavedChanges, currentNoteContent, currentNoteTitle, notesService])

  // Save note when component unmounts or when navigating away
  useEffect(() => {
    return () => {
      saveCurrentNote()
    }
  }, [saveCurrentNote])



  // Handle note selection - save current note and load new one
  const handleNoteSelection = useCallback(async (noteId: string) => {
    // Save current note if there are unsaved changes
    if (selectedNoteId && hasUnsavedChanges) {
      await saveCurrentNote()
    }
    
    // Load the new note into client state
    const newSelectedNote = notes.find(note => note.noteId === noteId)
    if (newSelectedNote) {
      setSelectedNoteId(noteId)
      setCurrentNoteContent(newSelectedNote.content)
      setCurrentNoteTitle(newSelectedNote.title)
      setHasUnsavedChanges(false)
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

      try {
        console.log('NotesPanel: Calling notesService.createNote...')
        const newNote = await notesService.createNote({
          title: title.trim() || "New Note",
          content: "",
          tags: []
        })
        console.log('NotesPanel: Note created successfully:', newNote)
        
        // Add the new note to the context immediately
        addNoteToContext(newNote)
        console.log('NotesPanel: Note added to context')
        
        // Set the new note as selected and load into client state
        setSelectedNoteId(newNote.noteId)
        setCurrentNoteContent(newNote.content)
        setCurrentNoteTitle(newNote.title)
        setHasUnsavedChanges(false)
        console.log('NotesPanel: Note selected and ready for editing')
      } catch (err) {
        console.error('Error creating note:', err)
        // Fallback to local creation
        const newId = Date.now().toString()
        const localNote: Note = {
          userId: 'local-user',
          noteId: newId,
          title: title.trim() || "New Note",
          content: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          tags: [],
          archived: false
        }
        console.log('NotesPanel: Creating local fallback note:', localNote)
        addNoteToContext(localNote)
        setSelectedNoteId(newId)
        setCurrentNoteContent(localNote.content)
        setCurrentNoteTitle(localNote.title)
        setHasUnsavedChanges(false)
      }
    },
    focusNewNoteInput: () => {
      if (quillRef.current) {
        quillRef.current.focus()
      }
    },
  }))



  // Focus editor when a note is selected and set default black color
  useEffect(() => {
    if (selectedNoteId && quillRef.current) {
      setTimeout(() => {
        quillRef.current?.focus()
        // Set default black color for new content
        const quill = quillRef.current?.getEditor()
        if (quill) {
          quill.format('color', '#000000')
        }
      }, 100)
    }
  }, [selectedNoteId])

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
        setHasUnsavedChanges(false)
      }
    } catch (err) {
      console.error('Error deleting note:', err)
      // Note: error is now managed by the context
    }
  }

  const updateNoteTitle = async (newTitle: string) => {
    setCurrentNoteTitle(newTitle)
    setHasUnsavedChanges(true)
    
    // Update the note in the context immediately for real-time UI updates
    if (selectedNoteId) {
      updateNoteInContext(selectedNoteId, { title: newTitle })
    }
  }

  const handleContentChange = (content: string) => {
    setCurrentNoteContent(content)
    setHasUnsavedChanges(true)
    
    // Update the note in the context immediately for real-time UI updates
    // Only update if the content actually changed to avoid conflicts
    if (selectedNoteId && selectedNote?.content !== content) {
      updateNoteInContext(selectedNoteId, { content })
    }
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

  const filteredNotes = notes.filter((note) => note.title.toLowerCase().includes(searchTerm.toLowerCase()))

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

  return (
    <>
      {/* Left Sidebar - Note List */}
      <div className="w-1/3 bg-gray-50 border-r border-gray-100 p-4 flex flex-col">
        {/* Search Input */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 pl-8 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-900 placeholder-gray-500"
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
                className={`p-3 rounded-lg cursor-pointer transition-colors flex justify-between items-center group ${
                  selectedNoteId === note.noteId ? "bg-teal-100 text-teal-800" : "bg-white hover:bg-gray-100 text-gray-900"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">
                    {selectedNoteId === note.noteId ? (currentNoteTitle || "Untitled Note") : (note.title || "Untitled Note")}
                  </div>
                  <div className="text-xs text-gray-500">{new Date(note.updatedAt).toLocaleDateString()}</div>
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
            {/* Title Input */}
            <input
              type="text"
              value={currentNoteTitle}
              onChange={(e) => updateNoteTitle(e.target.value)}
              placeholder="Note title"
              className="text-2xl font-bold text-gray-900 mb-4 bg-transparent border-b border-gray-200 focus:outline-none focus:border-teal-400 pb-2"
            />



            {/* Custom Toolbar */}
            <div className="flex flex-wrap gap-2 mb-4 p-2 bg-gray-100 rounded-lg relative">
              {/* Font Family Picker */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowFontPicker(!showFontPicker)
                    setShowColorPicker(false)
                  }}
                  className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                  title="Font Family"
                >
                  <Type className="w-4 h-4" />
                </button>
                
                {showFontPicker && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[180px]">
                    <div className="p-2 space-y-1">
                      {fontOptions.map((font) => (
                        <button
                          key={font.value}
                          onClick={() => handleFont(font.value)}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded text-sm transition-colors text-black"
                          style={{ fontFamily: font.family }}
                        >
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Color Picker */}
              <div className="relative">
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
              </div>

              <div className="w-px bg-gray-200 mx-1" />

              <button
                onClick={handleBold}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={handleItalic}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                onClick={handleUnderline}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Underline"
              >
                <Strikethrough className="w-4 h-4" />
              </button>
              <button
                onClick={handleStrike}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Strikethrough"
              >
                <Strikethrough className="w-4 h-4" />
              </button>
              <button
                onClick={handleLink}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Link"
              >
                <Link className="w-4 h-4" />
              </button>
              
              <div className="w-px bg-gray-200 mx-1" />
              
              <button
                onClick={() => handleHeader(1)}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Heading 1"
              >
                <Heading1 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleHeader(2)}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Heading 2"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              
              <div className="w-px bg-gray-200 mx-1" />
              
              <button
                onClick={() => handleList('bullet')}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleList('ordered')}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Numbered List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={handleCodeBlock}
                className="p-2 rounded-md hover:bg-gray-200 text-gray-700 transition-colors"
                title="Code Block"
              >
                <Code2 className="w-4 h-4" />
              </button>
              
              <div className="w-px bg-gray-200 mx-1" />
              
              <button
                onClick={toggleVoiceRecording}
                className={`p-2 rounded-md hover:bg-gray-200 transition-colors ${
                  isRecording ? 'text-red-600 bg-red-50' : 'text-gray-700'
                }`}
                title={isRecording ? "Stop recording" : "Start voice recording"}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              
              <button
                className="p-2 rounded-md hover:bg-gray-200 text-gray-400 cursor-not-allowed"
                title="Highlight (Coming Soon)"
              >
                <Highlighter className="w-4 h-4" />
              </button>
              <button
                className="p-2 rounded-md hover:bg-gray-200 text-gray-400 cursor-not-allowed"
                title="Sparkle (Coming Soon)"
              >
                <Sparkle className="w-4 h-4" />
              </button>
            </div>

            {/* React Quill Editor */}
            <div className="flex-1 border border-gray-200 rounded-lg bg-white overflow-hidden">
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
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center text-gray-500">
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
            color: #000000 !important;
          }
          .ql-editor:focus {
            outline: none;
          }
          .ql-editor.ql-blank::before {
            color: #9ca3af;
            font-style: normal;
            font-size: 14px;
          }
          .ql-editor h1 {
            font-size: 1.875rem;
            font-weight: 700;
            margin: 1rem 0 0.5rem 0;
            color: #000000 !important;
          }
          .ql-editor h2 {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 1rem 0 0.5rem 0;
            color: #000000 !important;
          }
          .ql-editor p {
            margin: 0.5rem 0;
            color: #000000 !important;
          }
          .ql-editor ul, .ql-editor ol {
            margin: 0.5rem 0;
            padding-left: 1.5rem;
            color: #000000 !important;
          }
          .ql-editor blockquote {
            border-left: 4px solid #e5e7eb;
            padding-left: 1rem;
            margin: 1rem 0;
            font-style: italic;
            color: #000000 !important;
          }
          .ql-editor pre {
            background-color: #f3f4f6;
            padding: 1rem;
            border-radius: 0.375rem;
            margin: 1rem 0;
            overflow-x: auto;
            color: #000000 !important;
          }
          .ql-editor code {
            background-color: #f3f4f6;
            padding: 0.125rem 0.25rem;
            border-radius: 0.25rem;
            font-size: 0.875rem;
            color: #000000 !important;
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
          
          /* Ensure new content defaults to black */
          .ql-editor:not([data-placeholder]):empty::before {
            color: #000000;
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
        `
      }} />
    </>
  )
})

NotesPanel.displayName = "NotesPanel"

export default NotesPanel
