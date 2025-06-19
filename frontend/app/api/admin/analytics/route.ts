import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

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

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')

    // Default to last 30 days if no dates provided
    const defaultEndDate = new Date().toISOString().split('T')[0]
    const defaultStartDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

    const start = startDate || defaultStartDate
    const end = endDate || defaultEndDate

    if (type === 'overview') {
      // Get overview statistics
      const [
        { count: totalUsers },
        { count: totalBreaks },
        { count: totalUserBreaks },
        { count: activeUsersToday }
      ] = await Promise.all([
        supabase.from('auth.users').select('*', { count: 'exact', head: true }),
        supabase.from('breaks').select('*', { count: 'exact', head: true }),
        supabase.from('user_breaks').select('*', { count: 'exact', head: true }).gte('started_at', start).lte('started_at', end),
        supabase.from('user_breaks').select('user_id', { count: 'exact', head: true }).gte('started_at', new Date().toISOString().split('T')[0])
      ])

      // Get break completion trends (last 7 days)
      const { data: dailyBreaks } = await supabase
        .from('user_breaks')
        .select('started_at')
        .gte('started_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .not('ended_at', 'is', null)

      // Group by day
      const breaksByDay = dailyBreaks?.reduce((acc: any, break_session) => {
        const day = break_session.started_at.split('T')[0]
        acc[day] = (acc[day] || 0) + 1
        return acc
      }, {}) || {}

      return NextResponse.json({
        overview: {
          totalUsers: totalUsers || 0,
          totalBreaks: totalBreaks || 0,
          totalUserBreaks: totalUserBreaks || 0,
          activeUsersToday: activeUsersToday || 0,
          breaksByDay
        }
      })

    } else if (type === 'breaks') {
      // Get break usage statistics
      const { data: breakStats } = await supabase
        .from('user_breaks')
        .select(`
          break_id,
          breaks (
            title,
            break_type,
            duration
          )
        `)
        .gte('started_at', start)
        .lte('started_at', end)
        .not('ended_at', 'is', null)

      // Group by break
      const breakUsage = breakStats?.reduce((acc: any, session) => {
        const breakId = session.break_id
        if (!acc[breakId]) {
          acc[breakId] = {
            break: session.breaks,
            count: 0,
            totalDuration: 0
          }
        }
        acc[breakId].count += 1
        acc[breakId].totalDuration += (session.breaks as any)?.duration || 0
        return acc
      }, {}) || {}

      const topBreaks = Object.values(breakUsage)
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10)

      return NextResponse.json({ breakStats: topBreaks })

    } else if (type === 'users') {
      // Get user engagement statistics
      const { data: userStats } = await supabase
        .from('user_breaks')
        .select(`
          user_id,
          started_at,
          ended_at,
          energy_before,
          energy_after
        `)
        .gte('started_at', start)
        .lte('started_at', end)
        .not('ended_at', 'is', null)

      // Group by user
      const userEngagement = userStats?.reduce((acc: any, session) => {
        const userId = session.user_id
        if (!acc[userId]) {
          acc[userId] = {
            userId,
            sessionCount: 0,
            totalDuration: 0,
            energyImprovement: 0,
            energyReadings: 0
          }
        }
        acc[userId].sessionCount += 1
        
        if (session.energy_before && session.energy_after) {
          acc[userId].energyImprovement += (session.energy_after - session.energy_before)
          acc[userId].energyReadings += 1
        }
        
        return acc
      }, {}) || {}

      // Calculate average energy improvement per user
      Object.values(userEngagement).forEach((user: any) => {
        if (user.energyReadings > 0) {
          user.avgEnergyImprovement = user.energyImprovement / user.energyReadings
        }
      })

      const topUsers = Object.values(userEngagement)
        .sort((a: any, b: any) => b.sessionCount - a.sessionCount)
        .slice(0, 10)

      return NextResponse.json({ userStats: topUsers })

    } else if (type === 'energy') {
      // Get energy trend data
      const { data: energyData } = await supabase
        .from('user_breaks')
        .select('energy_before, energy_after, started_at')
        .gte('started_at', start)
        .lte('started_at', end)
        .not('energy_before', 'is', null)
        .not('energy_after', 'is', null)

      // Group by day and calculate averages
      const energyByDay = energyData?.reduce((acc: any, session) => {
        const day = session.started_at.split('T')[0]
        if (!acc[day]) {
          acc[day] = {
            date: day,
            beforeTotal: 0,
            afterTotal: 0,
            count: 0
          }
        }
        acc[day].beforeTotal += session.energy_before
        acc[day].afterTotal += session.energy_after
        acc[day].count += 1
        return acc
      }, {}) || {}

      // Calculate averages
      const energyTrends = Object.values(energyByDay).map((day: any) => ({
        date: day.date,
        avgBefore: day.beforeTotal / day.count,
        avgAfter: day.afterTotal / day.count,
        improvement: (day.afterTotal - day.beforeTotal) / day.count
      }))

      return NextResponse.json({ energyTrends })

    } else if (type === 'focus_sessions') {
      // Get focus session data from daytime table
      const { data: focusData } = await supabase
        .from('daytime')
        .select('*')
        .gte('date', start)
        .lte('date', end)

      return NextResponse.json({ focusData })
    }

    return NextResponse.json({ error: 'Invalid analytics type' }, { status: 400 })

  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics data' }, { status: 500 })
  }
} 