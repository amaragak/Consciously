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

    // Get users from auth.users (this requires admin privileges)
    let query = supabase.auth.admin.listUsers({
      page,
      perPage: limit
    })

    const { data: usersData, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Get additional user statistics
    const userIds = usersData.users.map(user => user.id)
    
    const { data: userBreakStats } = await supabase
      .from('user_breaks')
      .select('user_id')
      .in('user_id', userIds)

    const { data: userGoals } = await supabase
      .from('daily_goals')
      .select('user_id, type, enabled')
      .in('user_id', userIds)

    // Aggregate stats per user
    const userStats = userIds.reduce((acc: any, userId) => {
      const breakCount = userBreakStats?.filter(b => b.user_id === userId).length || 0
      const goals = userGoals?.filter(g => g.user_id === userId) || []
      
      acc[userId] = {
        breakCount,
        hasGoals: goals.length > 0,
        activeGoals: goals.filter(g => g.enabled).length
      }
      return acc
    }, {})

    // Combine user data with stats
    const enrichedUsers = usersData.users.map(user => ({
      ...user,
      stats: userStats[user.id] || { breakCount: 0, hasGoals: false, activeGoals: 0 }
    }))

    return NextResponse.json({
      users: enrichedUsers,
      pagination: {
        page,
        limit,
        total: usersData.users.length
      }
    })

  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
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

    const { userId, action, ...updateData } = await request.json()

    if (!userId || !action) {
      return NextResponse.json({ error: 'User ID and action required' }, { status: 400 })
    }

    let result, actionType

    if (action === 'ban') {
      // Ban user (disable account)
      result = await supabase.auth.admin.updateUserById(userId, {
        ban_duration: '876000h' // ~100 years
      })
      actionType = 'ban_user'

    } else if (action === 'unban') {
      // Unban user
      result = await supabase.auth.admin.updateUserById(userId, {
        ban_duration: 'none'
      })
      actionType = 'unban_user'

    } else if (action === 'update_metadata') {
      // Update user metadata
      result = await supabase.auth.admin.updateUserById(userId, {
        user_metadata: updateData.user_metadata
      })
      actionType = 'update_user_metadata'

    } else if (action === 'reset_password') {
      // Send password reset email
      result = await supabase.auth.admin.generateLink({
        type: 'recovery',
        email: updateData.email
      })
      actionType = 'reset_user_password'

    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: actionType,
        target_id: userId,
        target_table: 'auth.users',
        details: JSON.stringify({ action, ...updateData })
      })

    return NextResponse.json({ success: true, data: result.data })

  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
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
    const userId = searchParams.get('id')

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    }

    // Delete user account
    const { error } = await supabase.auth.admin.deleteUser(userId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log admin action
    await supabase
      .from('admin_actions_log')
      .insert({
        admin_id: user.id,
        action_type: 'delete_user',
        target_id: userId,
        target_table: 'auth.users'
      })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }
} 