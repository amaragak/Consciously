'use client'

import { useAuth } from '@/components/auth-provider'
import { useEffect } from 'react'

export default function AuthTestPage() {
  const { user, session, loading } = useAuth()

  useEffect(() => {
    console.log('Auth Test - User:', user)
    console.log('Auth Test - Session:', session)
    console.log('Auth Test - Loading:', loading)
  }, [user, session, loading])

  if (loading) {
    return <div className="p-8">Loading auth state...</div>
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Auth Test Page</h1>
      
      {user ? (
        <div className="bg-green-100 p-4 rounded">
          <h2 className="text-lg font-semibold text-green-800">✅ Authenticated</h2>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>ID:</strong> {user.id}</p>
          <p><strong>Created:</strong> {new Date(user.created_at).toLocaleString()}</p>
        </div>
      ) : (
        <div className="bg-red-100 p-4 rounded">
          <h2 className="text-lg font-semibold text-red-800">❌ Not Authenticated</h2>
          <p>No user session found</p>
        </div>
      )}

      <div className="mt-4">
        <h3 className="font-semibold">Session Details:</h3>
        <pre className="bg-gray-100 p-2 rounded text-sm overflow-auto">
          {JSON.stringify(session, null, 2)}
        </pre>
      </div>
    </div>
  )
} 