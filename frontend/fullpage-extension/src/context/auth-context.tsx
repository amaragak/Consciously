// 'use client'

// import React, { createContext, useContext, useEffect, useState } from 'react'
// import { Auth, Hub } from 'aws-amplify';
// import { CognitoUser } from 'amazon-cognito-identity-js';

// interface AuthContextType {
//   user: any | null
//   loading: boolean
//   signOut: () => Promise<void>
//   isAuthenticated: boolean
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined)

// export function AuthProvider({ children }: { children: React.ReactNode }) {
//   const [user, setUser] = useState<CognitoUser | null>(null)
//   const [loading, setLoading] = useState(true);

//   const checkAuthStatus = async () => {
//     try {
//       const currentUser = await Auth.currentAuthenticatedUser();
//       if (currentUser) {
//         setUser(currentUser as CognitoUser);
//       } else {
//         setUser(null);
//       }
//     } catch (error) {
//       setUser(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const signOut = async () => {
//     try {
//       await Auth.signOut();
//       setUser(null);
//     } catch (error) {
//       console.error('Error signing out:', error);
//     }
//   };

//   useEffect(() => {
//     checkAuthStatus();

//     const authListener = Hub.listen('auth', ({ payload }) => {
//       switch (payload.event) {
//         case 'signIn':
//           setUser(payload.data);
//           break;
//         case 'signOut':
//           setUser(null);
//           break;
//         default:
//           break;
//       }
//       setLoading(false);
//     });

//     return () => {
//       authListener();
//     };
//   }, []);

//   const value: AuthContextType = {
//     user,
//     loading,
//     signOut,
//     isAuthenticated: !!user,
//   };

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const context = useContext(AuthContext)
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider')
//   }
//   return context
// } 

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Auth } from 'aws-amplify';
import { TasksService } from '../services/TasksService';

interface User {
  username: string;
  attributes: {
    email: string;
    email_verified: boolean;
    sub: string;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  signUp: (username: string, password: string, email: string) => Promise<{ success: boolean; error?: string }>;
  confirmSignUp: (username: string, code: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      // In dev mode, use shorter timeout and better error handling
      const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
      const timeout = isDev ? 2000 : 5000;
      
      const authPromise = Auth.currentAuthenticatedUser();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Auth check timeout')), timeout)
      );
      
      const currentUser = await Promise.race([authPromise, timeoutPromise]) as any;
      setUser(currentUser);
      
      // Initialize tasks if user is authenticated and tasks haven't been initialized
      await initializeTasksIfNeeded();
    } catch (error: any) {
      // Silently fail in dev mode - don't block the app
      if (import.meta.env.DEV) {
        console.log('[Auth] Dev mode: No authenticated user, app will show login screen');
      } else {
        console.log('[Auth] Not authenticated or auth check failed:', error?.message || error);
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Initialize tasks from backend if not already initialized
  const initializeTasksIfNeeded = async () => {
    try {
      const tasksService = TasksService.getInstance();
      const isInitialized = await tasksService.isInitialized();
      
      if (!isInitialized) {
        console.log('Initializing tasks for authenticated user...');
        await tasksService.initializeFromBackend();
        console.log('Tasks initialized successfully');
      } else {
        console.log('Tasks already initialized, skipping...');
      }
    } catch (error) {
      console.error('Failed to initialize tasks:', error);
      // Don't throw error - this shouldn't block authentication
    }
  };

  const signIn = async (username: string, password: string) => {
    try {
      const user = await Auth.signIn(username, password);
      setUser(user);
      
      // Initialize tasks after successful sign in
      await initializeTasksIfNeeded();
      
      return { success: true };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Failed to sign in' 
      };
    }
  };

  const signOut = async () => {
    try {
      await Auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const signUp = async (username: string, password: string, email: string) => {
    try {
      await Auth.signUp({
        username,
        password,
        attributes: {
          email,
        },
      });
      return { success: true };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Failed to sign up' 
      };
    }
  };

  const confirmSignUp = async (username: string, code: string) => {
    try {
      await Auth.confirmSignUp(username, code);
      return { success: true };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Failed to confirm sign up' 
      };
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    signIn,
    signOut,
    signUp,
    confirmSignUp,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
