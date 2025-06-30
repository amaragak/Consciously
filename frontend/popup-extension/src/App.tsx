import { useState, useEffect } from 'react';
import AuthComponent from './components/AuthComponent';
import ConciouslyExtension from './components/ConciouslyExtension';
import { AuthService } from './services/AuthService';
import { Amplify } from 'aws-amplify';
import awsExports from './aws-exports';

// Configure Amplify with error handling for missing environment variables
try {
  Amplify.configure(awsExports);
  console.log('✅ AWS Amplify configured successfully');
} catch (error) {
  console.warn('⚠️  AWS Amplify configuration failed:', error);
  console.log('📝 The extension will use mock authentication for development');
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [devBypass, setDevBypass] = useState<boolean>(false);

  useEffect(() => {
    checkAuthStatus();
    // Check if dev bypass is enabled
    const devMode = localStorage.getItem('conciously-dev-bypass') === 'true';
    setDevBypass(devMode);
  }, []);

  const checkAuthStatus = async () => {
    try {
      const authenticated = await AuthService.isAuthenticated();
      setIsAuthenticated(authenticated);
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await AuthService.signOut();
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const toggleDevBypass = () => {
    const newDevBypass = !devBypass;
    setDevBypass(newDevBypass);
    localStorage.setItem('conciously-dev-bypass', newDevBypass.toString());
    if (newDevBypass) {
      setIsAuthenticated(true);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 w-[380px] h-[450px] rounded-2xl shadow-2xl border border-slate-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !devBypass) {
    return (
      <div className="relative">
        <AuthComponent onAuthSuccess={handleAuthSuccess} />
        {/* Dev Bypass Button */}
        <button
          onClick={toggleDevBypass}
          className="absolute top-2 right-2 w-3 h-3 bg-transparent border-0 cursor-pointer z-50"
          title="Dev Bypass"
          style={{ opacity: 0.01 }}
        />
      </div>
    );
  }

  return (
    <div className="relative">
      <ConciouslyExtension onLogout={handleLogout} />
      {/* Dev Bypass Toggle */}
      {devBypass && (
        <button
          onClick={toggleDevBypass}
          className="absolute top-2 right-12 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded"
          title="Disable Dev Bypass"
        >
          DEV
        </button>
      )}
    </div>
  );
}

export default App; 