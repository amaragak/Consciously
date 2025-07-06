import React, { useState, useEffect } from 'react';
import FocusScreen from './focus-screen';
import { ThemeProvider } from './components/theme-provider';
import { TaskProvider } from './context/task-context';
import { NotesProvider } from './context/notes-context';
import FullscreenAuth from './components/auth/fullscreen-auth';
import { AuthProvider, useAuth } from './context/auth-context';
import { LightDarkProvider } from './context/light-dark-context';
import SignInWelcome from './components/onboarding/first-time-user-welcome';
import BackgroundProvider from './components/shared/background-provider';
import { onboardingUtils } from './utils/onboarding';
import { Amplify } from 'aws-amplify';

const awsconfig = {
  Auth: {
    region: import.meta.env.VITE_REGION,
    userPoolId: import.meta.env.VITE_USER_POOL_ID,
    userPoolWebClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
    mandatorySignIn: import.meta.env.VITE_MANDATORY_SIGN_IN === 'true',
  },
};

console.log('Configuring amplify:', awsconfig);
Amplify.configure(awsconfig);

function AppContent() {
  const { user, loading, isAuthenticated } = useAuth();
  const [showWelcome, setShowWelcome] = useState(false);
  const [shouldOpenSettings, setShouldOpenSettings] = useState(false);

  // Check if welcome should be shown for this session
  useEffect(() => {
    if (isAuthenticated) {
      // Initialize session when user is authenticated
      onboardingUtils.initializeSession();
      const shouldShow = onboardingUtils.shouldShowWelcome();
      setShowWelcome(shouldShow);
    } else {
      // Reset welcome state when user logs out
      setShowWelcome(false);
    }
  }, [isAuthenticated]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9f9f9' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LightDarkProvider>
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
          <BackgroundProvider>
            <FullscreenAuth onAuthSuccess={() => {
              // The AuthProvider will handle the state change
              console.log('Authentication successful');
            }} />
          </BackgroundProvider>
        </ThemeProvider>
      </LightDarkProvider>
    );
  }

  // Show welcome screen for new sign-in sessions
  if (showWelcome) {
    return (
      <LightDarkProvider>
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
          <BackgroundProvider>
            <SignInWelcome 
              onStartFocusMode={() => {
                setShowWelcome(false);
              }}
              onOpenSettings={() => {
                setShouldOpenSettings(true);
              }}
            />
          </BackgroundProvider>
        </ThemeProvider>
      </LightDarkProvider>
    );
  }

  // Show main extension if authenticated and onboarding complete
  return (
    <LightDarkProvider>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <BackgroundProvider>
          <TaskProvider>
            <NotesProvider>
              <FocusScreen shouldOpenSettings={shouldOpenSettings} onSettingsOpened={() => setShouldOpenSettings(false)} />
            </NotesProvider>
          </TaskProvider>
        </BackgroundProvider>
      </ThemeProvider>
    </LightDarkProvider>
  );
}

// Main App Component
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
