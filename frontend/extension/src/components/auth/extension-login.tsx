import React, { useState } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { signInWithPassword } from '../../lib/auth'

interface ExtensionLoginProps {
  onLogin: () => void
}

export default function ExtensionLogin({ onLogin }: ExtensionLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const result = await signInWithPassword(email, password)
      if (result.success) {
        onLogin()
      } else {
        setError(result.error?.message || 'Login failed')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignupRedirect = () => {
    // Open the webapp signup page in a new tab
    chrome.tabs.create({ 
      url: 'http://localhost:3000/signin' // This should be updated to your production webapp URL
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#f9f9f9' }}>
      <Card className="w-full max-w-md bg-white shadow-lg">
        <CardHeader className="text-center">
          <CardTitle 
            className="text-2xl font-bold" 
            style={{ fontFamily: 'Poppins, sans-serif', color: '#013328' }}
          >
            Welcome Back
          </CardTitle>
          <p className="text-sm text-gray-600 mt-2">
            Sign in to your account to continue
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                required
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                placeholder="Enter your email"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full text-white font-semibold py-2 px-4 rounded-md transition-colors"
              style={{ backgroundColor: '#013328' }}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={handleSignupRedirect}
                className="font-medium hover:underline"
                style={{ color: '#013328' }}
              >
                Sign up in webapp
              </button>
            </p>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-400">
              Extension requires an existing account
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 