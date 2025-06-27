// Simple auth service for development mode
// TODO: Integrate with AWS Amplify when backend is ready

import { Auth } from 'aws-amplify';

export class AuthService {
  private static isConfigured = true; // Set to true to use Amplify

  static async isAuthenticated(): Promise<boolean> {
    if (!this.isConfigured) {
      console.log('AWS Amplify not configured, using mock auth');
      return localStorage.getItem('conciously-mock-auth') === 'true';
    }

    try {
      const user = await Auth.currentAuthenticatedUser();
      return !!user;
    } catch (error) {
      console.error('Auth check failed:', error);
      return false;
    }
  }

  static async signIn(email: string, password: string): Promise<{ success: boolean; message?: string }> {
    if (!this.isConfigured) {
      console.log('AWS Amplify not configured, using mock auth');
      // Mock sign in for development
      if (email && password) {
        localStorage.setItem('conciously-mock-auth', 'true');
        localStorage.setItem('conciously-user-email', email);
        return { success: true, message: 'Mock sign in successful' };
      }
      return { success: false, message: 'Email and password required' };
    }

    try {
      const result = await Auth.signIn(email, password);
      return { success: true, message: 'Sign in successful' };
    } catch (error: any) {
      console.error('Sign in failed:', error);
      return { 
        success: false, 
        message: error.message || 'Sign in failed' 
      };
    }
  }

  static async signUp(name: string, email: string, password: string): Promise<{ success: boolean; message?: string }> {
    if (!this.isConfigured) {
      console.log('AWS Amplify not configured, using mock auth');
      if (name && email && password) {
        localStorage.setItem('conciously-mock-auth', 'true');
        localStorage.setItem('conciously-user-email', email);
        localStorage.setItem('conciously-user-name', name);
        return { success: true, message: 'Mock sign up successful' };
      }
      return { success: false, message: 'Name, email and password required' };
    }

    try {
      const result = await Auth.signUp({
        username: email,
        password: password,
        attributes: { 
          email: email,
          name: name
        }
      });
      
      return { success: true, message: 'Account created successfully' };
    } catch (error: any) {
      console.error('Sign up failed:', error);
      return { 
        success: false, 
        message: error.message || 'Sign up failed' 
      };
    }
  }

  static async signOut(): Promise<void> {
    if (!this.isConfigured) {
      localStorage.removeItem('conciously-mock-auth');
      localStorage.removeItem('conciously-user-email');
      return;
    }

    try {
      await Auth.signOut({ global: true });
    } catch (error) {
      console.error('Sign out failed:', error);
      // Clear local storage anyway
      localStorage.removeItem('conciously-mock-auth');
      localStorage.removeItem('conciously-user-email');
    }
  }

  static async getCurrentUserEmail(): Promise<string | null> {
    if (!this.isConfigured) {
      return localStorage.getItem('conciously-user-email');
    }

    try {
      const user = await Auth.currentAuthenticatedUser();
      return user.attributes?.email || null;
    } catch (error) {
      console.error('Failed to get current user email:', error);
      return null;
    }
  }

  static async getCurrentUserName(): Promise<string | null> {
    if (!this.isConfigured) {
      return localStorage.getItem('conciously-user-name');
    }

    try {
      const user = await Auth.currentAuthenticatedUser();
      return user.attributes?.name || null;
    } catch (error) {
      console.error('Failed to get current user name:', error);
      return null;
    }
  }

  static isDevMode(): boolean {
    return !this.isConfigured;
  }
} 