import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

interface Break {
  id: string
  title: string
  duration: number
  break_type: string
  audio_url?: string
  video_url?: string
  media_type?: string
}

interface BreakSession {
  id: string
  user_id: string
  break_id: string
  break_type: string
  started_at: string
  ended_at?: string
  paused_at?: string
  snoozed: boolean
  snooze_time?: number
  energy_before?: number
  energy_after?: number
  seek_events?: any[]
  duration_min?: number
}

interface UseBreakSessionReturn {
  currentSession: BreakSession | null
  loading: boolean
  error: string | null
  startBreakSession: (breakId: string, breakType: string, energyLevel: number) => Promise<BreakSession | null>
  pauseSession: (sessionId: string) => Promise<void>
  resumeSession: (sessionId: string) => Promise<void>
  snoozeSession: (sessionId: string, snoozeTime?: number) => Promise<void>
  addSeekEvent: (sessionId: string, seekEvents: any[]) => Promise<void>
  completeSession: (sessionId: string, energyLevel: number, startedAt: string) => Promise<void>
  cancelSession: (sessionId: string, startedAt: string) => Promise<void>
  clearSession: () => void
}

export function useBreakSession(): UseBreakSessionReturn {
  const [currentSession, setCurrentSession] = useState<BreakSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getCurrentUser = useCallback(async () => {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) {
      throw new Error('User not authenticated')
    }
    return user
  }, [])

  const startBreakSession = useCallback(async (
    breakId: string, 
    breakType: string, 
    energyLevel: number
  ): Promise<BreakSession | null> => {
    setLoading(true)
    setError(null)

    try {
      const user = await getCurrentUser()
      
      const sessionData = {
        user_id: user.id,
        break_id: breakId,
        break_type: breakType,
        started_at: new Date().toISOString(),
        energy_before: energyLevel,
        snoozed: false,
        seek_events: []
      }

      const { data, error } = await supabase
        .from('user_breaks')
        .insert([sessionData])
        .select()
        .single()

      if (error) {
        throw error
      }

      setCurrentSession(data)
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start break session'
      setError(errorMessage)
      console.error('Start session error:', err)
      return null
    } finally {
      setLoading(false)
    }
  }, [getCurrentUser])

  const pauseSession = useCallback(async (sessionId: string) => {
    setLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase
        .from('user_breaks')
        .update({ paused_at: new Date().toISOString() })
        .eq('id', sessionId)
        .select()
        .single()

      if (error) {
        throw error
      }

      setCurrentSession(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to pause session'
      setError(errorMessage)
      console.error('Pause session error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const resumeSession = useCallback(async (sessionId: string) => {
    setLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase
        .from('user_breaks')
        .update({ paused_at: null })
        .eq('id', sessionId)
        .select()
        .single()

      if (error) {
        throw error
      }

      setCurrentSession(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resume session'
      setError(errorMessage)
      console.error('Resume session error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const snoozeSession = useCallback(async (sessionId: string, snoozeTime = 5) => {
    setLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase
        .from('user_breaks')
        .update({ 
          snoozed: true, 
          snooze_time: snoozeTime,
          paused_at: new Date().toISOString()
        })
        .eq('id', sessionId)
        .select()
        .single()

      if (error) {
        throw error
      }

      setCurrentSession(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to snooze session'
      setError(errorMessage)
      console.error('Snooze session error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const addSeekEvent = useCallback(async (sessionId: string, seekEvents: any[]) => {
    setLoading(true)
    setError(null)

    try {
      // Get current session to append to existing seek events
      const { data: currentData, error: fetchError } = await supabase
        .from('user_breaks')
        .select('seek_events')
        .eq('id', sessionId)
        .single()

      if (fetchError) {
        throw fetchError
      }

      const existingEvents = currentData?.seek_events || []
      const updatedEvents = [...existingEvents, ...seekEvents]

      const { data, error } = await supabase
        .from('user_breaks')
        .update({ seek_events: updatedEvents })
        .eq('id', sessionId)
        .select()
        .single()

      if (error) {
        throw error
      }

      setCurrentSession(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add seek event'
      setError(errorMessage)
      console.error('Add seek event error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const completeSession = useCallback(async (
    sessionId: string, 
    energyLevel: number, 
    startedAt: string
  ) => {
    setLoading(true)
    setError(null)

    try {
      const endedAt = new Date().toISOString()
      const durationMin = Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / (1000 * 60))

      const { error } = await supabase
        .from('user_breaks')
        .update({ 
          ended_at: endedAt,
          energy_after: energyLevel,
          duration_min: durationMin
        })
        .eq('id', sessionId)

      if (error) {
        throw error
      }

      setCurrentSession(null) // Clear session after completion
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to complete session'
      setError(errorMessage)
      console.error('Complete session error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const cancelSession = useCallback(async (sessionId: string, startedAt: string) => {
    setLoading(true)
    setError(null)

    try {
      const endedAt = new Date().toISOString()
      const durationMin = Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / (1000 * 60))

      const { error } = await supabase
        .from('user_breaks')
        .update({ 
          ended_at: endedAt,
          duration_min: durationMin
        })
        .eq('id', sessionId)

      if (error) {
        throw error
      }

      setCurrentSession(null) // Clear session after cancellation
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel session'
      setError(errorMessage)
      console.error('Cancel session error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const clearSession = useCallback(() => {
    setCurrentSession(null)
    setError(null)
  }, [])

  return {
    currentSession,
    loading,
    error,
    startBreakSession,
    pauseSession,
    resumeSession,
    snoozeSession,
    addSeekEvent,
    completeSession,
    cancelSession,
    clearSession
  }
} 