import { ReactNode } from 'react'
import { useAuth } from '../../context/auth-context'
import { MagicLinkSignin } from './magic-link-signin'

interface AuthOverlayProps {
  children: ReactNode
}

export function AuthOverlay({ children }: AuthOverlayProps) {
  const { isAuthenticated, loading } = useAuth()

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white/80">Loading...</p>
        </div>
      </div>
    )
  }

  // If authenticated, show the normal content
  if (isAuthenticated) {
    return <>{children}</>
  }

  // If not authenticated, show blurred background with signin overlay
  return (
    <div className="relative min-h-screen">
      {/* Blurred background content */}
      <div className="absolute inset-0 filter blur-md pointer-events-none">
        {children}
      </div>
      
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/50" />
      
      {/* Authentication overlay */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <MagicLinkSignin />
      </div>
    </div>
  )
} 