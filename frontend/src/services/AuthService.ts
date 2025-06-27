// Simple auth service for development mode
// TODO: Integrate with AWS Amplify when backend is ready

export class AuthService {
  private static isConfigured = false; // Set to false for dev mode

  static async isAuthenticated(): Promise<boolean> {
    if (!this.isConfigured) {
      console.log('AWS Amplify not configured, using mock auth');
      return localStorage.getItem('conciously-mock-auth') === 'true';
    }

    try {
      // TODO: Replace with actual Amplify auth check when backend is ready
      // const user = await Auth.currentAuthenticatedUser();
      // return !!user;
      return localStorage.getItem('conciously-mock-auth') === 'true';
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
      // TODO: Implement actual Cognito password auth flow
      // const result = await Auth.signIn(email, password);
      
      // Mock implementation for now
      if (email && password) {
        localStorage.setItem('conciously-mock-auth', 'true');
        localStorage.setItem('conciously-user-email', email);
        return { success: true, message: 'Sign in successful' };
      }
      return { success: false, message: 'Email and password required' };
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
      // TODO: Implement actual Cognito sign up
      // const result = await Auth.signUp({
      //   username: email,
      //   password: password,
      //   attributes: { 
      //     email: email,
      //     name: name
      //   }
      // });
      
      // Mock implementation
      if (name && email && password) {
        localStorage.setItem('conciously-mock-auth', 'true');
        localStorage.setItem('conciously-user-email', email);
        localStorage.setItem('conciously-user-name', name);
        return { success: true, message: 'Account created successfully' };
      }
      return { success: false, message: 'Name, email and password required' };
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
      // TODO: Implement actual Amplify sign out
      // await Auth.signOut({ global: true });
      
      // Mock implementation
      localStorage.removeItem('conciously-mock-auth');
      localStorage.removeItem('conciously-user-email');
    } catch (error) {
      console.error('Sign out failed:', error);
      // Clear local storage anyway
      localStorage.removeItem('conciously-mock-auth');
      localStorage.removeItem('conciously-user-email');
    }
  }

  static getCurrentUserEmail(): string | null {
    return localStorage.getItem('conciously-user-email');
  }

  static getCurrentUserName(): string | null {
    return localStorage.getItem('conciously-user-name');
  }

  static isDevMode(): boolean {
    return !this.isConfigured;
  }
} 