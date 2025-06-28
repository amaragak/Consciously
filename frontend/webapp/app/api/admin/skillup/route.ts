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
    const type = searchParams.get('type') // 'pillars', 'sub_pillars', 'levels'

    if (type === 'pillars') {
      const { data: pillars, error } = await supabase
        .from('skillup_pillars')
        .select(`
          *,
          skillup_sub_pillars (
            id,
            title,
            description,
            video_uri
          )
        `)
        .order('title')

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ pillars })

    } else if (type === 'sub_pillars') {
      const pillarId = searchParams.get('pillar_id')
      
      let query = supabase
        .from('skillup_sub_pillars')
        .select(`
          *,
          skillup_pillars (
            title
          ),
          skill_up_levels (
            id,
            level_number,
            reps_required,
            locked,
            reward_cp,
            breaks (
              id,
              title,
              duration
            )
          )
        `)

      if (pillarId) {
        query = query.eq('pillar_id', pillarId)
      }

      const { data: subPillars, error } = await query.order('title')

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ subPillars })

    } else if (type === 'levels') {
      const subPillarId = searchParams.get('sub_pillar_id')
      
      let query = supabase
        .from('skill_up_levels')
        .select(`
          *,
          skillup_sub_pillars (
            title,
            skillup_pillars (
              title
            )
          ),
          breaks (
            id,
            title,
            duration,
            break_type
          )
        `)

      if (subPillarId) {
        query = query.eq('sub_pillar_id', subPillarId)
      }

      const { data: levels, error } = await query.order('level_number')

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ levels })
    }

    return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 })

  } catch (error) {
    console.error('Error fetching skillup data:', error)
    return NextResponse.json({ error: 'Failed to fetch skillup data' }, { status: 500 })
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

    const { type, ...itemData } = await request.json()

    let data, error, tableName, actionType

    if (type === 'pillar') {
      const result = await supabase
        .from('skillup_pillars')
        .insert(itemData)
        .select()
        .single()
      data = result.data
      error = result.error
      tableName = 'skillup_pillars'
      actionType = 'create_pillar'

    } else if (type === 'sub_pillar') {
      const result = await supabase
        .from('skillup_sub_pillars')
        .insert(itemData)
        .select()
        .single()
      data = result.data
      error = result.error
      tableName = 'skillup_sub_pillars'
      actionType = 'create_sub_pillar'

    } else if (type === 'level') {
      const result = await supabase
        .from('skill_up_levels')
        .insert(itemData)
        .select()
        .single()
      data = result.data
      error = result.error
      tableName = 'skill_up_levels'
      actionType = 'create_level'

    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: actionType,
        target_id: data.id,
        target_table: tableName,
        details: JSON.stringify({ title: itemData.title })
      })

    return NextResponse.json({ data })

  } catch (error) {
    console.error('Error creating skillup item:', error)
    return NextResponse.json({ error: 'Failed to create skillup item' }, { status: 500 })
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

    const { type, id, ...updateData } = await request.json()

    let data, error, tableName, actionType

    if (type === 'pillar') {
      const result = await supabase
        .from('skillup_pillars')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()
      data = result.data
      error = result.error
      tableName = 'skillup_pillars'
      actionType = 'update_pillar'

    } else if (type === 'sub_pillar') {
      const result = await supabase
        .from('skillup_sub_pillars')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()
      data = result.data
      error = result.error
      tableName = 'skillup_sub_pillars'
      actionType = 'update_sub_pillar'

    } else if (type === 'level') {
      const result = await supabase
        .from('skill_up_levels')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()
      data = result.data
      error = result.error
      tableName = 'skill_up_levels'
      actionType = 'update_level'

    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: actionType,
        target_id: id,
        target_table: tableName,
        details: JSON.stringify({ updated_fields: Object.keys(updateData) })
      })

    return NextResponse.json({ data })

  } catch (error) {
    console.error('Error updating skillup item:', error)
    return NextResponse.json({ error: 'Failed to update skillup item' }, { status: 500 })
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
    const type = searchParams.get('type')
    const id = searchParams.get('id')

    if (!id || !type) {
      return NextResponse.json({ error: 'Type and ID required' }, { status: 400 })
    }

    let error, tableName, actionType

    if (type === 'pillar') {
      const result = await supabase
        .from('skillup_pillars')
        .delete()
        .eq('id', id)
      error = result.error
      tableName = 'skillup_pillars'
      actionType = 'delete_pillar'

    } else if (type === 'sub_pillar') {
      const result = await supabase
        .from('skillup_sub_pillars')
        .delete()
        .eq('id', id)
      error = result.error
      tableName = 'skillup_sub_pillars'
      actionType = 'delete_sub_pillar'

    } else if (type === 'level') {
      const result = await supabase
        .from('skill_up_levels')
        .delete()
        .eq('id', id)
      error = result.error
      tableName = 'skill_up_levels'
      actionType = 'delete_level'

    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: actionType,
        target_id: id,
        target_table: tableName
      })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error deleting skillup item:', error)
    return NextResponse.json({ error: 'Failed to delete skillup item' }, { status: 500 })
  }
} 