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
    
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('Auth session error:', error)
      return NextResponse.json({ user: null, authenticated: false }, { status: 401 })
    }
    
    if (session?.user) {
      return NextResponse.json({
        user: {
          id: session.user.id,
          email: session.user.email,
          user_metadata: session.user.user_metadata
        },
        authenticated: true,
        access_token: session.access_token,
        refresh_token: session.refresh_token
      })
    }
    
    return NextResponse.json({ user: null, authenticated: false })
  } catch (error) {
    console.error('Session API error:', error)
    return NextResponse.json({ user: null, authenticated: false }, { status: 500 })
  }
} 