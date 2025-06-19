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
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '8')
    const breakType = searchParams.get('break_type') || ''
    const search = searchParams.get('search') || ''

    let query = supabase
      .from('breaks')
      .select(`
        id,
        title,
        duration,
        description,
        short_description,
        break_type,
        category,
        tags,
        audio_url,
        video_url,
        media_type,
        energy_goal,
        mental_state,
        environment,
        sensory_preference
      `)
      .eq('is_public', true)

    // Apply filters
    if (breakType && breakType !== 'All') {
      query = query.eq('break_type', breakType)
    }
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data: breaks, error, count } = await query
      .range(from, to)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching breaks:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      breaks: breaks || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
        hasMore: (count || 0) > page * limit
      }
    })

  } catch (error) {
    console.error('Error in breaks API:', error)
    return NextResponse.json({ error: 'Failed to fetch breaks' }, { status: 500 })
  }
} 