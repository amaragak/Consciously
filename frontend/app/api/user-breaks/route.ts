import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { action, breakId, breakType, energyLevel, sessionId, seekEvents, snoozeTime } = body

    switch (action) {
      case 'start':
        // Create new break session
        const { data: newSession, error: startError } = await supabase
          .from('user_breaks')
          .insert({
            user_id: user.id,
            break_id: breakId,
            break_type: breakType,
            energy_before: energyLevel,
            started_at: new Date().toISOString()
          })
          .select()
          .single()

        if (startError) {
          console.error('Error starting break session:', startError)
          return NextResponse.json({ error: startError.message }, { status: 500 })
        }

        return NextResponse.json({ session: newSession })

      case 'pause':
        // Update session with pause timestamp
        const { data: pausedSession, error: pauseError } = await supabase
          .from('user_breaks')
          .update({
            paused_at: new Date().toISOString()
          })
          .eq('id', sessionId)
          .eq('user_id', user.id)
          .select()
          .single()

        if (pauseError) {
          console.error('Error pausing break session:', pauseError)
          return NextResponse.json({ error: pauseError.message }, { status: 500 })
        }

        return NextResponse.json({ session: pausedSession })

      case 'resume':
        // Clear pause timestamp
        const { data: resumedSession, error: resumeError } = await supabase
          .from('user_breaks')
          .update({
            paused_at: null
          })
          .eq('id', sessionId)
          .eq('user_id', user.id)
          .select()
          .single()

        if (resumeError) {
          console.error('Error resuming break session:', resumeError)
          return NextResponse.json({ error: resumeError.message }, { status: 500 })
        }

        return NextResponse.json({ session: resumedSession })

      case 'snooze':
        // Update session with snooze
        const { data: snoozedSession, error: snoozeError } = await supabase
          .from('user_breaks')
          .update({
            snoozed: true,
            snooze_time: snoozeTime || 5
          })
          .eq('id', sessionId)
          .eq('user_id', user.id)
          .select()
          .single()

        if (snoozeError) {
          console.error('Error snoozing break session:', snoozeError)
          return NextResponse.json({ error: snoozeError.message }, { status: 500 })
        }

        return NextResponse.json({ session: snoozedSession })

      case 'seek':
        // Update seek events
        const { data: currentSession, error: fetchError } = await supabase
          .from('user_breaks')
          .select('seek_events')
          .eq('id', sessionId)
          .eq('user_id', user.id)
          .single()

        if (fetchError) {
          console.error('Error fetching current session:', fetchError)
          return NextResponse.json({ error: fetchError.message }, { status: 500 })
        }

        const existingEvents = currentSession.seek_events || []
        const updatedEvents = [...existingEvents, ...seekEvents]

        const { data: updatedSession, error: seekError } = await supabase
          .from('user_breaks')
          .update({
            seek_events: updatedEvents
          })
          .eq('id', sessionId)
          .eq('user_id', user.id)
          .select()
          .single()

        if (seekError) {
          console.error('Error updating seek events:', seekError)
          return NextResponse.json({ error: seekError.message }, { status: 500 })
        }

        return NextResponse.json({ session: updatedSession })

      case 'complete':
      case 'cancel':
        // End session with completion or cancellation
        const endTime = new Date().toISOString()
        const startTime = new Date(body.startedAt || Date.now())
        const durationMin = Math.round((new Date(endTime).getTime() - startTime.getTime()) / (1000 * 60))

        const updateData: any = {
          ended_at: endTime,
          duration_min: durationMin
        }

        if (action === 'complete' && energyLevel) {
          updateData.energy_after = energyLevel
        }

        const { data: endedSession, error: endError } = await supabase
          .from('user_breaks')
          .update(updateData)
          .eq('id', sessionId)
          .eq('user_id', user.id)
          .select()
          .single()

        if (endError) {
          console.error('Error ending break session:', endError)
          return NextResponse.json({ error: endError.message }, { status: 500 })
        }

        return NextResponse.json({ session: endedSession })

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

  } catch (error) {
    console.error('Error in user-breaks API:', error)
    return NextResponse.json({ error: 'Failed to process break session' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('session_id')

    if (sessionId) {
      // Get specific session
      const { data: session, error } = await supabase
        .from('user_breaks')
        .select(`
          *,
          breaks (
            title,
            duration,
            break_type
          )
        `)
        .eq('id', sessionId)
        .eq('user_id', user.id)
        .single()

      if (error) {
        console.error('Error fetching break session:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ session })
    } else {
      // Get user's recent sessions
      const { data: sessions, error } = await supabase
        .from('user_breaks')
        .select(`
          *,
          breaks (
            title,
            duration,
            break_type
          )
        `)
        .eq('user_id', user.id)
        .order('started_at', { ascending: false })
        .limit(10)

      if (error) {
        console.error('Error fetching break sessions:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ sessions: sessions || [] })
    }

  } catch (error) {
    console.error('Error in user-breaks GET API:', error)
    return NextResponse.json({ error: 'Failed to fetch break sessions' }, { status: 500 })
  }
} 