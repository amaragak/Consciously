import React, { useState, useEffect } from 'react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, LogIn, UserPlus, ArrowLeft } from 'lucide-react';
import { Auth } from 'aws-amplify';
import { useTheme } from '../../hooks/useTheme';

interface FullscreenAuthProps {
  onAuthSuccess: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot-password' | 'reset-password';

const FullscreenAuth: React.FC<FullscreenAuthProps> = ({ onAuthSuccess }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);
  const [confirmationCode, setConfirmationCode] = useState<string>('');
  const [imageLoaded, setImageLoaded] = useState(false);
  
  // Form fields
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [resetCode, setResetCode] = useState<string>('');

  const theme = useTheme();
  const currentTheme = theme.getCurrentTheme();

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (authMode === 'forgot-password') {
      if (!email) {
        setError("Please enter your email address");
        return;
      }
    } else if (authMode === 'reset-password') {
      if (!resetCode || !newPassword) {
        setError("Please enter both reset code and new password");
        return;
      }
      if (newPassword.length < 8) {
        setError("Password must be at least 8 characters long");
        return;
      }
    } else {
      if (!email || !password) {
        setError("Please enter both email and password");
        return;
      }

      if (authMode === 'signup' && !showConfirmation) {
        if (!name) {
          setError("Please enter your full name");
          return;
        }
        if (password.length < 8) {
          setError("Password must be at least 8 characters long");
          return;
        }
      }
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (authMode === 'forgot-password') {
        await Auth.forgotPassword(email);
        setSuccess("Password reset code sent to your email!");
        setAuthMode('reset-password');
      } else if (authMode === 'reset-password') {
        await Auth.forgotPasswordSubmit(email, resetCode, newPassword);
        setSuccess("Password reset successfully! Please sign in with your new password.");
        setAuthMode('signin');
        setResetCode('');
        setNewPassword('');
      } else if (authMode === 'signup') {
        if (showConfirmation) {
          await Auth.confirmSignUp(email, confirmationCode);
          setShowConfirmation(false);
          setAuthMode('signin');
          setConfirmationCode("");
          setSuccess("Account confirmed successfully! Please sign in.");
        } else {
          await Auth.signUp({
            username: email,
            password: password,
            attributes: {
              email: email,
              name: name,
            },
          });
          setShowConfirmation(true);
          setSuccess("Please check your email for a confirmation code.");
        }
      } else {
        try {
          await Auth.signIn(email, password);
          onAuthSuccess();
          window.location.reload();
        } catch (signInError: any) {
          if (signInError.name === 'UserNotConfirmedException') {
            setError("Please check your email and confirm your account before signing in");
          } else if (signInError.name === 'NotAuthorizedException') {
            setError("Invalid email or password");
          } else if (signInError.name === 'UserNotFoundException') {
            setError("User not found. Please check your email or sign up");
          } else {
            setError("Sign in failed. Please try again.");
          }
        }
      }
    } catch (error: any) {
      console.error('Authentication error:', error);
      setError(error.message || "Authentication failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
    setShowConfirmation(false);
    setConfirmationCode("");
    setError('');
    setSuccess('');
  };

  const goToForgotPassword = () => {
    setAuthMode('forgot-password');
    setError('');
    setSuccess('');
  };

  const backToSignIn = () => {
    setAuthMode('signin');
    setError('');
    setSuccess('');
    setResetCode('');
    setNewPassword('');
  };

  const resendConfirmationCode = async () => {
    try {
      setIsLoading(true);
      await Auth.resendSignUp(email);
      setSuccess("Confirmation code resent to your email.");
    } catch (error: any) {
      setError("Failed to resend confirmation code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getHeaderText = () => {
    if (showConfirmation) return "Confirm Your Account";
    switch (authMode) {
      case 'signin': return 'Welcome back! Sign in to continue';
      case 'signup': return 'Create your account to get started';
      case 'forgot-password': return 'Reset your password';
      case 'reset-password': return 'Enter your new password';
      default: return 'Welcome back! Sign in to continue';
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Current theme background */}
      {currentTheme.backgroundImage && (
        <div 
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-300 ease-in-out"
          style={{
            backgroundImage: `url("${currentTheme.backgroundImage}")`,
            opacity: imageLoaded ? 1 : 0,
            zIndex: 0,
            ...currentTheme.customBackgroundStyle
          }}
        />
      )}
      
      {/* Content overlay */}
      <div className="relative z-10 flex flex-col h-screen">
        {/* Header */}
        <div className="text-white p-8 bg-gradient-to-r from-black/40 to-black/20">
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold mb-4">conciously</h1>
            <p className="text-xl text-indigo-100">
              {getHeaderText()}
            </p>
            
            {/* Auth Mode Toggle */}
            {!showConfirmation && (authMode === 'signin' || authMode === 'signup') && (
              <div className="flex mt-6 bg-white/20 rounded-lg p-1 max-w-xs mx-auto">
                <button
                  onClick={() => setAuthMode('signin')}
                  className={`flex-1 py-3 px-6 rounded-md text-sm font-medium transition-all duration-200 ${
                    authMode === 'signin'
                      ? 'bg-white shadow-md'
                      : 'text-white hover:bg-white/10'
                  }`}
                  style={authMode === 'signin' ? { color: '#6366f1' } : {}}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setAuthMode('signup')}
                  className={`flex-1 py-3 px-6 rounded-md text-sm font-medium transition-all duration-200 ${
                    authMode === 'signup'
                      ? 'bg-white shadow-md'
                      : 'text-white hover:bg-white/10'
                  }`}
                  style={authMode === 'signup' ? { color: '#6366f1' } : {}}
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Back button */}
            {(authMode === 'forgot-password' || authMode === 'reset-password') && (
              <div className="mt-6">
                <button
                  onClick={backToSignIn}
                  className="flex items-center space-x-2 text-white hover:text-indigo-200 transition-colors mx-auto"
                >
                  <ArrowLeft size={20} />
                  <span className="text-lg">Back to Sign In</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 p-8 flex items-center justify-center">
          <div className="w-full max-w-md">
            <form onSubmit={handleSubmit} className="space-y-6">
              {showConfirmation ? (
                <div>
                  <label htmlFor="confirmationCode" className="block text-sm font-medium text-white mb-3">
                    Confirmation Code
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                    <input
                      id="confirmationCode"
                      type="text"
                      value={confirmationCode}
                      onChange={(e) => setConfirmationCode(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-lg"
                      placeholder="Enter confirmation code"
                      disabled={isLoading}
                    />
                  </div>
                  <div className="mt-4 text-sm text-white">
                    Didn't receive the code?{" "}
                    <button
                      type="button"
                      onClick={resendConfirmationCode}
                      className="underline cursor-pointer text-indigo-400"
                      disabled={isLoading}
                    >
                      Resend
                    </button>
                  </div>
                </div>
              ) : authMode === 'forgot-password' ? (
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-white mb-3">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-lg"
                      placeholder="Enter your email"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <p className="mt-3 text-sm text-white">
                    We'll send you a reset code to your email address.
                  </p>
                </div>
              ) : authMode === 'reset-password' ? (
                <>
                  <div>
                    <label htmlFor="resetCode" className="block text-sm font-medium text-white mb-3">
                      Reset Code
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        id="resetCode"
                        type="text"
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-lg"
                        placeholder="Enter reset code from email"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-white mb-3">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        id="newPassword"
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full pl-12 pr-12 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-lg"
                        placeholder="Enter new password (min 8 chars)"
                        required
                        minLength={8}
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Name field - only for signup */}
                  {authMode === 'signup' && (
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-white mb-3">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                        <input
                          id="name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full pl-12 pr-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-lg"
                          placeholder="Enter your full name"
                          required={authMode === 'signup'}
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                  )}

                  {/* Email field */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-white mb-3">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-lg"
                        placeholder="Enter your email"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {/* Password field */}
                  <div className="relative">
                    <label htmlFor="password" className="block text-sm font-medium text-white mb-3">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-12 pr-12 py-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-lg"
                        placeholder={authMode === 'signup' ? 'Create a password (min 8 chars)' : 'Enter your password'}
                        required
                        minLength={authMode === 'signup' ? 8 : undefined}
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                    {/* Forgot Password Link - only show for signin */}
                    {authMode === 'signin' && (
                      <button
                        type="button"
                        onClick={goToForgotPassword}
                        className="absolute right-0 top-2 text-sm underline text-indigo-400"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                </>
              )}

              {error && (
                <div className="border rounded-lg p-4 bg-red-50 border-red-200">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {success && (
                <div className="border rounded-lg p-4 bg-green-50 border-green-200">
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              )}

              {/* Auth Button */}
              <button
                type="submit"
                disabled={isLoading || 
                  (showConfirmation ? !confirmationCode : 
                    authMode === 'forgot-password' ? !email :
                    authMode === 'reset-password' ? (!resetCode || !newPassword) :
                    !email || !password || (authMode === 'signup' && !name)
                  )
                }
                className="w-full text-white py-4 px-6 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg disabled:shadow-none flex items-center justify-center space-x-3 disabled:from-slate-400 disabled:to-slate-500 text-lg bg-gradient-to-r from-indigo-600 to-purple-600"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                ) : (
                  <>
                    {showConfirmation ? (
                      <>
                        <LogIn size={20} />
                        <span>Confirm Account</span>
                      </>
                    ) : authMode === 'signin' ? (
                      <>
                        <LogIn size={20} />
                        <span>Sign In</span>
                      </>
                    ) : authMode === 'signup' ? (
                      <>
                        <UserPlus size={20} />
                        <span>Create Account</span>
                      </>
                    ) : authMode === 'forgot-password' ? (
                      <>
                        <Mail size={20} />
                        <span>Send Reset Code</span>
                      </>
                    ) : (
                      <>
                        <Lock size={20} />
                        <span>Reset Password</span>
                      </>
                    )}
                    <ArrowRight size={20} />
                  </>
                )}
              </button>

              {/* Toggle mode button */}
              {!showConfirmation && (authMode === 'signin' || authMode === 'signup') && (
                <div className="mt-6 text-center">
                  <p className="text-lg text-white">
                    {authMode === 'signup' ? "Already have an account?" : "Don't have an account yet?"}
                    <button
                      type="button"
                      onClick={toggleMode}
                      className="underline ml-2 cursor-pointer text-indigo-400"
                    >
                      {authMode === 'signup' ? "Sign in" : "Sign up"}
                    </button>
                  </p>
                </div>
              )}
            </form>

            {/* Footer */}
            <div className="mt-8 text-center">
              <p className="text-sm text-white">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FullscreenAuth; 