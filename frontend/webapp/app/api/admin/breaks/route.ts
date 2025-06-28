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
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const level = searchParams.get('level') || ''
    const skillupEligible = searchParams.get('skillup_eligible')

    let query = supabase
      .from('breaks')
      .select(`
        *,
        skillup_sub_pillars (
          title,
          skillup_pillars (
            title
          )
        )
      `)

    // Apply filters
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
    }
    if (category) {
      query = query.eq('break_type', category)
    }
    if (level) {
      query = query.eq('level', level)
    }
    if (skillupEligible === 'true') {
      query = query.eq('skillup_eligible', true)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data: breaks, error, count } = await query
      .range(from, to)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      breaks,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })

  } catch (error) {
    console.error('Error fetching breaks:', error)
    return NextResponse.json({ error: 'Failed to fetch breaks' }, { status: 500 })
  }
}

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

    const breakData = await request.json()

    const { data, error } = await supabase
      .from('breaks')
      .insert(breakData)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: 'create_break',
        target_id: data.id,
        target_table: 'breaks',
        details: JSON.stringify({ title: breakData.title })
      })

    return NextResponse.json({ break: data })

  } catch (error) {
    console.error('Error creating break:', error)
    return NextResponse.json({ error: 'Failed to create break' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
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

    const { id, ...updateData } = await request.json()

    const { data, error } = await supabase
      .from('breaks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: 'update_break',
        target_id: id,
        target_table: 'breaks',
        details: JSON.stringify({ updated_fields: Object.keys(updateData) })
      })

    return NextResponse.json({ break: data })

  } catch (error) {
    console.error('Error updating break:', error)
    return NextResponse.json({ error: 'Failed to update break' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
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
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Break ID required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('breaks')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: 'delete_break',
        target_id: id,
        target_table: 'breaks'
      })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error deleting break:', error)
    return NextResponse.json({ error: 'Failed to delete break' }, { status: 500 })
  }
} 