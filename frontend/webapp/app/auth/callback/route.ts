import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  console.log('Auth callback - Code:', code, 'Next:', next, 'Origin:', origin)

  if (code) {
    try {
      // Create response first
      const response = NextResponse.redirect(`${origin}${next}`)
      
      // Create Supabase client with proper cookie handling
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            get(name: string) {
              return request.cookies.get(name)?.value
            },
            set(name: string, value: string, options: any) {
              response.cookies.set(name, value, options)
            },
            remove(name: string, options: any) {
              response.cookies.set(name, '', { ...options, maxAge: 0 })
            },
          },
        }
      )

      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      console.log('Auth callback - Exchange result:', { 
        hasData: !!data, 
        hasSession: !!data?.session, 
        hasUser: !!data?.session?.user,
        error: error?.message 
      })
      
      if (!error && data.session) {
        console.log('Auth callback - Success! User:', data.session.user.email)
        return response
      } else {
        console.error('Auth callback - Error:', error)
        return NextResponse.redirect(`${origin}/signin?error=${encodeURIComponent(error?.message || 'Authentication failed')}`)
      }
    } catch (err) {
      console.error('Auth callback - Exception:', err)
      return NextResponse.redirect(`${origin}/signin?error=${encodeURIComponent('Authentication error occurred')}`)
    }
  }

  console.log('Auth callback - No code provided')
  return NextResponse.redirect(`${origin}/signin?error=${encodeURIComponent('No authentication code provided')}`)
} 