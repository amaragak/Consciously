import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  console.log('Middleware called for:', req.nextUrl.pathname)
  
  // Skip middleware for static files and API routes
  if (
    req.nextUrl.pathname.startsWith('/_next/') ||
    req.nextUrl.pathname.startsWith('/api/') ||
    req.nextUrl.pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // Public paths that don't require authentication
  const publicPaths = ['/signin', '/auth']
  const isPublicPath = publicPaths.some(path => req.nextUrl.pathname.startsWith(path))
  
  // For now, let's be more permissive and only redirect to signin if explicitly accessing protected routes
  // This allows the auth callback to work properly
  if (!isPublicPath && req.nextUrl.pathname === '/') {
    // Root path should redirect to dashboard, but let the page handle auth check
    return NextResponse.next()
  }
  
  // Allow dashboard access - let the page component handle auth checks
  if (req.nextUrl.pathname === '/dashboard') {
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
} 