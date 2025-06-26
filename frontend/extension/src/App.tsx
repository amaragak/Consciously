import React, { useState, useEffect } from 'react'
import FocusScreen from './focus-screen'
import { ThemeProvider } from './components/theme-provider'
import { TaskProvider } from './context/task-context'
import ExtensionLogin from './components/auth/extension-login'
import { LoginSignup } from './components/auth/login-signup'
import { AuthProvider, useAuth } from './context/auth-context'
import { Amplify } from 'aws-amplify'
import awsconfig from './lib/aws-config'

// Initialize AWS Amplify
Amplify.configure(awsconfig)

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

function AppContent() {
  const { user, loading, isAuthenticated } = useAuth()

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9f9f9' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Show login screen if not authenticated
  // if (!isAuthenticated) {
  //   return (
  //     <div style={{ backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
  //       <ExtensionLogin onLogin={() => {
  //         // This callback is no longer needed as auth state is managed by AuthProvider
  //         // But we keep it for backward compatibility
  //         console.log('Login callback triggered')
  //       }} />
  //     </div>
  //   )
  // }

  if (!isAuthenticated) {
    return (
      <div style={{ backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
        <LoginSignup />
      </div>
    )
  }

  // Show main extension if authenticated
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <TaskProvider>
        <FocusScreen />
      </TaskProvider>
    </ThemeProvider>
  )
}

export default App 