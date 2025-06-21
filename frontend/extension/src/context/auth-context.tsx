import React, { createContext, useContext, useEffect, useState } from 'react'
import { getSessionFromMainApp } from '../lib/session-sync'
import { Auth } from 'aws-amplify';
import { CognitoUser, CognitoUserSession } from 'amazon-cognito-identity-js';
import { CognitoHostedUIIdentityProvider } from 'aws-amplify/auth';

interface AuthContextType {
  user: any | null
  loading: boolean
  signInWithMagicLink: (email: string) => Promise<void>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CognitoUser | null>(null)
  const [loading, setLoading] = useState(true)

  const checkAuthStatus = async () => {
    try {
      const currentUser = await Auth.currentAuthenticatedUser();
      if (currentUser) {
        setUser(currentUser as CognitoUser);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signInWithMagicLink = async (email: string) => {
    try {
      console.log('Sending magic link to:', email);
      
      // Send magic link via Cognito (email-based OTP)
      await Auth.federatedSignIn({
        provider: CognitoHostedUIIdentityProvider.COGNITO,
        customState: email, // Pass email to track session
      });

      console.log('Magic link sent successfully');
    } catch (error) {
      console.error('Error sending magic link:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await Auth.signOut(); // Use Cognito's built-in sign-out
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  useEffect(() => {
    checkAuthStatus();

    // Listen for changes in Cognito session
    const subscription = Auth.onAuthStateChanged((state) => {
      if (state === 'signedIn') {
        checkAuthStatus();
      } else {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const value: AuthContextType = {
    user,
    loading,
    signInWithMagicLink,
    signOut,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 