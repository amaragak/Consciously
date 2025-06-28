'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/components/auth-provider';

export function SignInForm() {
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [surname, setSurname] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()

  useEffect(() => {
    const errorParam = searchParams.get('error')
    if (errorParam) {
      setError(errorParam)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    if (!email.trim()) {
      setError('Email is required')
      return
    }
    if (!password.trim()) {
      setError('Password is required')
      return
    }

    // For signup, validate additional fields
    if (!isLogin) {
      if (!firstName.trim()) {
        setError('First name is required')
        return
      }
      if (!surname.trim()) {
        setError('Surname is required')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        return
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters')
        return
      }
    }

    setIsLoading(true)
    setError(null)
    
    try {
      if (isLogin) {
        // Sign in existing user
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        })
        
        if (error) {
          setError(error.message)
        }
      } else {
        // Sign up new user
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              first_name: firstName.trim(),
              last_name: surname.trim(),
            }
          }
        })
        
        if (error) {
          setError(error.message)
        }
      }
    } catch (error) {
      setError('An unexpected error occurred')
    }
    
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center font-[Poppins]">
      <div className="w-[400px] bg-white rounded-3xl shadow-xl p-10 relative border border-gray-100">
        <h1 className="text-3xl font-bold text-center text-[#013328] mb-2">
          {isLogin ? 'Login' : 'Signup'}
        </h1>
        <p className="text-center text-sm text-gray-500 mb-8">
          {isLogin
            ? 'Welcome back. Take a pause, then get back to building.'
            : 'Join consciously — mindful breaks for modern builders'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#013328] text-gray-800 text-sm shadow-sm"
                disabled={isLoading}
                required
              />
              <input
                type="text"
                placeholder="Surname"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#013328] text-gray-800 text-sm shadow-sm"
                disabled={isLoading}
                required
              />
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#013328] text-gray-800 text-sm shadow-sm"
            disabled={isLoading}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#013328] text-gray-800 text-sm shadow-sm"
            disabled={isLoading}
            required
          />

          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#013328] text-gray-800 text-sm shadow-sm"
              disabled={isLoading}
              required
            />
          )}

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !email || !password}
            className="w-full py-3 rounded-lg bg-[#013328] hover:bg-[#01271e] text-white text-sm font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isLogin ? 'Signing in...' : 'Creating account...'}
              </div>
            ) : (
              isLogin ? 'Login' : 'Signup'
            )}
          </button>
        </form>

        <div className="text-center mt-6 text-sm">
          {isLogin ? (
            <p>
              Don't have an account?{' '}
              <button
                onClick={() => {
                  setIsLogin(false)
                  setError(null)
                }}
                className="text-[#013328] hover:underline"
                disabled={isLoading}
              >
                Signup
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                onClick={() => {
                  setIsLogin(true)
                  setError(null)
                }}
                className="text-[#013328] hover:underline"
                disabled={isLoading}
              >
                Login
              </button>
            </p>
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400">
            By {isLogin ? 'signing in' : 'signing up'}, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  )
} 