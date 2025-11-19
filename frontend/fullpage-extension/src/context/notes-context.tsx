import React, { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react'
import { NotesService, Note } from '../services/NotesService'
import { useAuth } from './auth-context'

interface NotesContextType {
  notes: Note[]
  loading: boolean
  error: string | null
  refreshNotes: () => Promise<void>
  addNote: (note: Note) => void
  updateNote: (noteId: string, updates: Partial<Note>) => void
  deleteNote: (noteId: string) => void
}

const NotesContext = createContext<NotesContextType | undefined>(undefined)

export function NotesProvider({ children }: { children: ReactNode }) {
  console.log('NotesProvider: Component mounting...')
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const notesService = NotesService.getInstance()
  
  console.log('NotesProvider: Auth state - user:', user, 'isAuthenticated:', isAuthenticated, 'authLoading:', authLoading)

  const loadNotes = async () => {
    try {
      console.log('NotesProvider: Starting to load notes...')
      setLoading(true)
      setError(null)
      
      let serverNotes: Note[] = []
      
      // Only try to load from server if user is authenticated
      if (isAuthenticated) {
        try {
          console.log('NotesProvider: Fetching notes from server...')
          const result = await notesService.getNotes({ limit: 100, archived: false })
          serverNotes = result.notes
          console.log('NotesProvider: Server notes loaded:', serverNotes.length)
        } catch (serverErr) {
          console.error('NotesProvider: Server fetch failed:', serverErr)
          // Continue with local notes only
        }
      } else {
        console.log('NotesProvider: User not authenticated, skipping server fetch')
      }
      
      // Load notes from Chrome storage
      let localNotes: Note[] = []
      
      try {
        const result = await new Promise<{ 'v0-notes'?: string }>((resolve) => {
          chrome.storage.local.get(['v0-notes'], resolve)
        })
        const savedNotes = result['v0-notes']
        console.log('NotesProvider: Raw Chrome storage data:', savedNotes)
        
        if (savedNotes) {
          try {
            const parsedLocalNotes = JSON.parse(savedNotes)
            console.log('NotesProvider: Parsed local notes:', parsedLocalNotes)
            // Convert local format to service format
            localNotes = parsedLocalNotes.map((note: any) => ({
              userId: 'local-user',
              noteId: note.id,
              title: note.title,
              content: note.content,
              createdAt: new Date(note.createdAt).toISOString(),
              updatedAt: new Date(note.updatedAt).toISOString(),
              tags: note.tags || [],
              archived: false
            }))
            console.log('NotesProvider: Local notes loaded:', localNotes.length)
          } catch (parseErr) {
            console.error('NotesProvider: Error parsing Chrome storage notes:', parseErr)
          }
        } else {
          console.log('NotesProvider: No notes found in Chrome storage')
        }
      } catch (chromeErr) {
        console.error('NotesProvider: Error accessing Chrome storage:', chromeErr)
        // Fallback to localStorage for non-extension contexts
        const savedNotes = localStorage.getItem("v0-notes")
        if (savedNotes) {
          try {
            const parsedLocalNotes = JSON.parse(savedNotes)
            localNotes = parsedLocalNotes.map((note: any) => ({
              userId: 'local-user',
              noteId: note.id,
              title: note.title,
              content: note.content,
              createdAt: new Date(note.createdAt).toISOString(),
              updatedAt: new Date(note.updatedAt).toISOString(),
              tags: note.tags || [],
              archived: false
            }))
          } catch (parseErr) {
            console.error('NotesProvider: Error parsing localStorage notes:', parseErr)
          }
        }
      }
      
      // Merge server notes and local notes
      const serverNoteIds = new Set(serverNotes.map(note => note.noteId))
      const localOnlyNotes = localNotes.filter(note => !serverNoteIds.has(note.noteId))
      
      // Combine server notes with local-only notes, prioritizing server notes for duplicates
      const mergedNotes = [...serverNotes, ...localOnlyNotes]
      
      // Sort by updatedAt (most recent first)
      mergedNotes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      
      console.log('NotesProvider: Final merged notes:', mergedNotes.length)
      setNotes(mergedNotes)
    } catch (err) {
      console.error('Error loading notes:', err)
      setError('Failed to load notes')
      // Fallback to localStorage only
      const savedNotes = localStorage.getItem("v0-notes")
      if (savedNotes) {
        const localNotes = JSON.parse(savedNotes)
        // Convert local format to service format
        const convertedNotes: Note[] = localNotes.map((note: any) => ({
          userId: 'local-user',
          noteId: note.id,
          title: note.title,
          content: note.content,
          createdAt: new Date(note.createdAt).toISOString(),
          updatedAt: new Date(note.updatedAt).toISOString(),
          tags: note.tags || [],
          archived: false
        }))
        setNotes(convertedNotes)
      }
    } finally {
      setLoading(false)
    }
  }

  const refreshNotes = async () => {
    await loadNotes()
  }

  const addNote = (note: Note) => {
    setNotes(prevNotes => [note, ...prevNotes])
  }

  const updateNote = (noteId: string, updates: Partial<Note>) => {
    setNotes(prevNotes => 
      prevNotes.map(note => 
        note.noteId === noteId 
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note
      )
    )
  }

  const deleteNote = (noteId: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.noteId !== noteId))
  }

  // Don't auto-load notes - only load when explicitly requested (e.g., when notes panel opens)
  // Notes will be loaded via refreshNotes() when the notes panel opens

  // Track if we're currently saving to prevent loops
  const isSavingRef = React.useRef(false)

  // Listen for Chrome storage changes from other tabs (only syncs local storage, no API fetch)
  useEffect(() => {
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      // Ignore changes we made ourselves
      if (isSavingRef.current) {
        return
      }
      
      if (changes['v0-notes']) {
        console.log('NotesProvider: Chrome storage changed, syncing local notes...')
        // Only sync from local storage, don't fetch from API
        try {
          const result = new Promise<{ 'v0-notes'?: string }>((resolve) => {
            chrome.storage.local.get(['v0-notes'], resolve)
          })
          result.then((data) => {
            const savedNotes = data['v0-notes']
            if (savedNotes) {
              try {
                const parsedLocalNotes = JSON.parse(savedNotes)
                const localNotes: Note[] = parsedLocalNotes.map((note: any) => ({
                  userId: 'local-user',
                  noteId: note.id,
                  title: note.title,
                  content: note.content,
                  createdAt: new Date(note.createdAt).toISOString(),
                  updatedAt: new Date(note.updatedAt).toISOString(),
                  tags: note.tags || [],
                  archived: false
                }))
                // Merge with existing notes (don't overwrite, just add new ones)
                setNotes(prevNotes => {
                  const existingIds = new Set(prevNotes.map(n => n.noteId))
                  const newNotes = localNotes.filter(n => !existingIds.has(n.noteId))
                  // Only update if there are actually new notes
                  if (newNotes.length === 0) {
                    return prevNotes
                  }
                  return [...prevNotes, ...newNotes]
                })
              } catch (parseErr) {
                console.error('NotesProvider: Error parsing Chrome storage notes:', parseErr)
              }
            }
          })
        } catch (chromeErr) {
          console.error('NotesProvider: Error accessing Chrome storage:', chromeErr)
        }
      }
    }

    try {
      chrome.storage.onChanged.addListener(handleStorageChange)
      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange)
      }
    } catch (error) {
      console.log('NotesProvider: Chrome storage listener not available')
    }
  }, [])

  // Save notes to Chrome storage whenever they change
  useEffect(() => {
    if (notes.length > 0) {
      // Set flag to prevent storage listener from triggering
      isSavingRef.current = true
      
      // Convert to local format for Chrome storage backup
      const localNotes = notes.map(note => ({
        id: note.noteId,
        title: note.title,
        content: note.content,
        tags: note.tags || [],
        createdAt: new Date(note.createdAt).getTime(),
        updatedAt: new Date(note.updatedAt).getTime()
      }))
      
      try {
        chrome.storage.local.set({ 'v0-notes': JSON.stringify(localNotes) }, () => {
          // Reset flag after save completes
          setTimeout(() => {
            isSavingRef.current = false
          }, 100)
        })
      } catch (chromeErr) {
        console.error('NotesProvider: Error saving to Chrome storage:', chromeErr)
        // Fallback to localStorage for non-extension contexts
        localStorage.setItem("v0-notes", JSON.stringify(localNotes))
        isSavingRef.current = false
      }
    }
  }, [notes])

  const value: NotesContextType = {
    notes,
    loading,
    error,
    refreshNotes,
    addNote,
    updateNote,
    deleteNote
  }

  return (
    <NotesContext.Provider value={value}>
      {children}
    </NotesContext.Provider>
  )
}

export function useNotes() {
  const context = useContext(NotesContext)
  if (context === undefined) {
    throw new Error('useNotes must be used within a NotesProvider')
  }
  return context
} 