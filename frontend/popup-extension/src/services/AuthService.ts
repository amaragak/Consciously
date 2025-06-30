// Simple auth service for development mode
// TODO: Integrate with AWS Amplify when backend is ready

import { Auth } from 'aws-amplify';

export class AuthService {
  private static isConfigured = AuthService.checkAwsConfiguration(); // Auto-detect AWS config

  private static checkAwsConfiguration(): boolean {
    // Check if all required AWS environment variables are present
    const requiredVars = [
      import.meta.env.VITE_REGION,
      import.meta.env.VITE_USER_POOL_ID,
      import.meta.env.VITE_USER_POOL_CLIENT_ID
    ];
    
    const isConfigured = requiredVars.every(variable => variable && variable !== 'undefined');
    
    if (!isConfigured) {
      console.log('🔧 AWS Amplify configuration missing, switching to development mock mode');
      console.log('ℹ️  To use AWS authentication, add these variables to .env.local:');
      console.log('   VITE_REGION=your-aws-region');
      console.log('   VITE_USER_POOL_ID=your-user-pool-id'); 
      console.log('   VITE_USER_POOL_CLIENT_ID=your-client-id');
    } else {
      console.log('✅ AWS Amplify configuration detected');
    }
    
    return isConfigured;
  }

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