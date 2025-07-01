import { useState, useEffect } from 'react';
import AuthComponent from './components/AuthComponent';
import ConciouslyExtension from './components/ConciouslyExtension';
import { AuthService } from './services/AuthService';
import { Amplify } from 'aws-amplify';
import awsExports from './aws-exports';
import { useTheme } from './hooks/useTheme';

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
  const [imageLoaded, setImageLoaded] = useState(false);
  const theme = useTheme();
  const currentTheme = theme.getCurrentTheme();

  useEffect(() => {
    checkAuthStatus();
    // Check if dev bypass is enabled
    const devMode = localStorage.getItem('conciously-dev-bypass') === 'true';
    setDevBypass(devMode);
  }, []);

  // Handle image loading
  useEffect(() => {
    if (currentTheme.backgroundImage) {
      setImageLoaded(false);
      const img = new Image();
      img.onload = () => setImageLoaded(true);
      img.src = currentTheme.backgroundImage;
    } else {
      setImageLoaded(true);
    }
  }, [currentTheme.backgroundImage]);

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
      <div className={`w-[380px] h-[450px] rounded-2xl shadow-2xl border border-slate-200 flex items-center justify-center relative ${
        currentTheme.isDefault ? 'bg-gradient-to-br from-slate-50 to-slate-100' : ''
      }`}>
        {/* Current theme background */}
        {currentTheme.backgroundImage && (
          <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500 ease-in-out"
            style={{
              backgroundImage: `url("${currentTheme.backgroundImage}")`,
              opacity: imageLoaded ? 1 : 0,
              zIndex: 0,
              ...currentTheme.customBackgroundStyle
            }}
          />
        )}
        
        {/* Content overlay to ensure text remains readable */}
        <div className="relative z-10 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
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