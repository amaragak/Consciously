'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { getSessionFromMainApp } from '../lib/session-sync'
import { Auth, Hub } from 'aws-amplify';
import { CognitoUser, CognitoUserSession } from 'amazon-cognito-identity-js';
import { CognitoHostedUIIdentityProvider } from '@aws-amplify/auth';
// import { usePasswordless } from 'amazon-cognito-passwordless-auth/react';
import axios from 'axios';

interface AuthContextType {
  user: any | null
  loading: boolean
  signInWithMagicLink: (email: string) => Promise<{ success: boolean, error?: any }>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CognitoUser | null>(null)
  const [loading, setLoading] = useState(true);
  // const passwordless = usePasswordless();

  const requestMagicLink = async (email: string) => {
    const extensionUrl = chrome.runtime.getURL("auth-success.html");

    console.log('extensionUrl', extensionUrl);

    const response = await fetch(import.meta.env.VITE_AUTH_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, extensionUrl }),
    });
  
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
  
    const data = await response.json();
    return data;
  };

  const answerCustomChallenge = async (email: string, answer: string) => {
    let cognitoUser = await Auth.signIn(email)
    cognitoUser = Auth.sendCustomChallengeAnswer(cognitoUser, answer)
    setUser(cognitoUser);
    // return isAuthenticated()
  }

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

  // const isAuthenticated = React.useCallback(async () => {
  //   try {
  //     await Auth.currentSession()
  //     return true
  //   } catch (error) {
  //     return false
  //   }
  // }, [])

  const signInWithMagicLink = async (email: string) => {
    try {
      console.log('cognito:', email);
      console.log('Sending magic link to:', email);
      
      try {
        console.log('signing up')
        await Auth.signUp({
          username: email,
          password: `Kootala1!`,
          attributes: { email },
        })
      } catch (e) {
        // skip if user already exists
      }
  
      console.log('requesting magic link')
      return requestMagicLink(email)

      // try {
      //   // passwordless.requestSignInLink({ username: email });
      //   console.log('Magic link sent successfully');
      // } catch (error) {
      //   console.error('Error sending magic link:', error);
      //   throw error;
      // }

      console.log('Magic link sent successfully');
    } catch (error) {
      console.error('Error sending magic link:', error);
      throw error;
    }      
    return { success: true };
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
    const params = new URLSearchParams(location.search)
    const [email, answer] = [
      params.get('email') || '',
      params.get('code') || '',
    ]

    answerCustomChallenge(email, answer)
      .then(() => {
        window.location.href = '/'
      })
      .catch((e) => {
        console.log(e)
        console.error('Invalid login link!')
      })
  }, [])

  useEffect(() => {
    checkAuthStatus();

    const authListener = Hub.listen('auth', ({ payload }) => {
      switch (payload.event) {
        case 'signIn':
          setUser(payload.data);
          break;
        case 'signOut':
          setUser(null);
          break;
        default:
          break;
      }
      setLoading(false);
    });

    return () => {
      authListener();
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