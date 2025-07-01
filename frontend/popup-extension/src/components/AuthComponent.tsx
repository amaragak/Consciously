import React, { useState, useEffect } from 'react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, LogIn, UserPlus, ArrowLeft } from 'lucide-react';
import { Auth } from 'aws-amplify';
import { AuthService } from '../services/AuthService';
import { useTheme } from '../hooks/useTheme';
import PopupWrapper from './PopupWrapper';

interface AuthComponentProps {
  onAuthSuccess: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot-password' | 'reset-password';

const AuthComponent: React.FC<AuthComponentProps> = ({ onAuthSuccess }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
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
      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(newPassword)) {
        setError("Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character");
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
        // Validate password for signup
        if (password.length < 8) {
          setError("Password must be at least 8 characters long");
          return;
        }
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(password)) {
          setError("Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character");
          return;
        }
      }
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (authMode === 'forgot-password') {
        // Handle forgot password
        await Auth.forgotPassword(email);
        setSuccess("Password reset code sent to your email!");
        setAuthMode('reset-password');
      } else if (authMode === 'reset-password') {
        // Handle password reset
        await Auth.forgotPasswordSubmit(email, resetCode, newPassword);
        setSuccess("Password reset successfully! Please sign in with your new password.");
        setAuthMode('signin');
        setResetCode('');
        setNewPassword('');
      } else if (authMode === 'signup') {
        if (showConfirmation) {
          // Handle confirmation code submission - use email as username
          await Auth.confirmSignUp(email, confirmationCode);
          setShowConfirmation(false);
          setAuthMode('signin'); // Switch back to login mode
          setConfirmationCode("");
          setSuccess("Account confirmed successfully! Please sign in.");
        } else {
          // Handle sign up - use email as username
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
        // Handle login logic - use email as username
        try {
          await Auth.signIn(email, password);
          // If we get here, sign in was successful
          onAuthSuccess();
        } catch (signInError: any) {
          // Handle sign in specific errors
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

      if (error.name === 'UserNotConfirmedException') {
        setError("Please check your email and confirm your account before signing in");
      } else if (error.name === 'NotAuthorizedException') {
        setError("Invalid email or password");
      } else if (error.name === 'UserNotFoundException') {
        setError("User not found. Please check your email or sign up");
      } else if (error.name === 'UsernameExistsException') {
        // Check if the user exists but isn't confirmed
        try {
          // Try to resend the confirmation code
          await Auth.resendSignUp(email);
          setShowConfirmation(true);
          setSuccess("Account exists but not confirmed. Confirmation code resent to your email.");
        } catch (resendError: any) {
          if (resendError.name === 'UserNotConfirmedException') {
            // User exists but not confirmed - resend worked
            setShowConfirmation(true);
            setSuccess("Account exists but not confirmed. Confirmation code resent to your email.");
          } else {
            // User exists and is already confirmed
            setError("An account with this email already exists. Please sign in instead.");
          }
        }
      } else if (error.name === 'InvalidPasswordException') {
        setError("Password does not meet requirements. Please use a stronger password.");
      } else if (error.name === 'CodeMismatchException') {
        setError("Invalid confirmation code. Please check your email and try again.");
      } else if (error.name === 'ExpiredCodeException') {
        setError("Confirmation code has expired. Please request a new one.");
      } else if (error.name === 'InvalidParameterException') {
        setError("Invalid email format. Please check your email address.");
      } else if (error.name === 'LimitExceededException') {
        setError("Too many attempts. Please wait a moment and try again.");
      } else {
        if (authMode === 'forgot-password') {
          setError("Failed to send reset code. Please try again.");
        } else if (authMode === 'reset-password') {
          setError("Failed to reset password. Please check your code and try again.");
        } else {
          setError(authMode === 'signup' ? "Sign up failed. Please try again." : "Sign in failed. Please try again.");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e as any);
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
    <PopupWrapper width="475px" height={authMode === 'forgot-password' ? '400px' : '550px'}>
      <div className={`w-full h-full border border-slate-200 flex flex-col overflow-hidden relative ${
        currentTheme.isDefault ? 'bg-gradient-to-br from-slate-50 to-slate-100' : ''
      }`}>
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
        
        {/* Content overlay to ensure text remains readable */}
        <div className="relative z-10 flex flex-col h-full">
          {/* Header */}
          <div 
            className={`text-white p-3 ${
              currentTheme.name !== 'zen' && currentTheme.name !== 'earth' && currentTheme.name !== 'nebula' ? `bg-gradient-to-r ${currentTheme.headerGradient}` : ''
            }`}
            style={currentTheme.name === 'zen' ? {
              background: 'linear-gradient(to right, #dfddca, #e5e3d0)',
              color: '#374151'
            } : currentTheme.name === 'earth' || currentTheme.name === 'nebula' ? {
              background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0))',
              color: 'white'
            } : {}}
          >
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-1">conciously</h1>
              <p className="text-indigo-100 text-sm">
                {getHeaderText()}
              </p>
            </div>
            
            {/* Auth Mode Toggle - only show for signin/signup */}
            {!showConfirmation && (authMode === 'signin' || authMode === 'signup') && (
              <div className="flex mt-3 bg-white/20 rounded-lg p-1">
                <button
                  onClick={() => setAuthMode('signin')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                    authMode === 'signin'
                      ? 'bg-white shadow-md'
                      : 'text-white hover:bg-white/10'
                  }`}
                  style={authMode === 'signin' ? { color: currentTheme.accentColor === 'indigo' ? '#6366f1' : currentTheme.accentColor === 'blue' ? '#3b82f6' : currentTheme.accentColor === 'emerald' ? '#10b981' : currentTheme.accentColor === 'purple' ? '#8b5cf6' : currentTheme.accentColor === 'cyan' ? '#06b6d4' : currentTheme.accentColor === 'green' ? '#22c55e' : '#6366f1' } : {}}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setAuthMode('signup')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                    authMode === 'signup'
                      ? 'bg-white shadow-md'
                      : 'text-white hover:bg-white/10'
                  }`}
                  style={authMode === 'signup' ? { color: currentTheme.accentColor === 'indigo' ? '#6366f1' : currentTheme.accentColor === 'blue' ? '#3b82f6' : currentTheme.accentColor === 'emerald' ? '#10b981' : currentTheme.accentColor === 'purple' ? '#8b5cf6' : currentTheme.accentColor === 'cyan' ? '#06b6d4' : currentTheme.accentColor === 'green' ? '#22c55e' : '#6366f1' } : {}}
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Back button for forgot password flow */}
            {(authMode === 'forgot-password' || authMode === 'reset-password') && (
              <div className="mt-4">
                <button
                  onClick={backToSignIn}
                  className="flex items-center space-x-1 text-white hover:text-indigo-200 transition-colors"
                >
                  <ArrowLeft size={16} />
                  <span className="text-sm">Back to Sign In</span>
                </button>
              </div>
            )}
          </div>

          {/* Form */}
          <div className="flex-1 p-4 flex flex-col">
            <form onSubmit={handleSubmit} className="space-y-4">
              {showConfirmation ? (
                // Confirmation code input
                <div>
                  <label htmlFor="confirmationCode" className="block text-sm font-medium text-white mb-2">
                    Confirmation Code
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      id="confirmationCode"
                      type="text"
                      value={confirmationCode}
                      onChange={(e) => setConfirmationCode(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter confirmation code"
                      disabled={isLoading}
                    />
                  </div>
                  <div className="mt-3 text-sm text-white">
                    Didn't receive the code?{" "}
                    <button
                      type="button"
                      onClick={resendConfirmationCode}
                      className="underline cursor-pointer"
                      style={{ 
                        color: currentTheme.accentColor === 'indigo' ? '#6366f1' : currentTheme.accentColor === 'blue' ? '#3b82f6' : currentTheme.accentColor === 'emerald' ? '#10b981' : currentTheme.accentColor === 'purple' ? '#8b5cf6' : currentTheme.accentColor === 'cyan' ? '#06b6d4' : currentTheme.accentColor === 'green' ? '#22c55e' : '#6366f1'
                      }}
                      disabled={isLoading}
                    >
                      Resend
                    </button>
                  </div>
                </div>
              ) : authMode === 'forgot-password' ? (
                // Forgot password form
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter your email"
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <p className="mt-2 text-sm text-white">
                    We'll send you a reset code to your email address.
                  </p>
                </div>
              ) : authMode === 'reset-password' ? (
                // Reset password form
                <>
                  <div>
                    <label htmlFor="resetCode" className="block text-sm font-medium text-white mb-2">
                      Reset Code
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        id="resetCode"
                        type="text"
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter reset code from email"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-white mb-2">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        id="newPassword"
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter new password (min 8 chars)"
                        required
                        minLength={8}
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                // Regular signin/signup form
                <>
                  {/* Name field - only for signup */}
                  {authMode === 'signup' && (
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          id="name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          onKeyPress={handleKeyPress}
                          className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter your full name"
                          required={authMode === 'signup'}
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                  )}

                  {/* Email field */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter your email"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {/* Password field */}
                  <div className="relative">
                    <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                        placeholder={authMode === 'signup' ? 'Create a password (min 8 chars)' : 'Enter your password'}
                        required
                        minLength={authMode === 'signup' ? 8 : undefined}
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {/* Forgot Password Link - only show for signin */}
                    {authMode === 'signin' && (
                      <button
                        type="button"
                        onClick={goToForgotPassword}
                        className="absolute right-0 top-2 text-sm underline"
                        style={{ 
                          color: currentTheme.accentColor === 'indigo' ? '#6366f1' : currentTheme.accentColor === 'blue' ? '#3b82f6' : currentTheme.accentColor === 'emerald' ? '#10b981' : currentTheme.accentColor === 'purple' ? '#8b5cf6' : currentTheme.accentColor === 'cyan' ? '#06b6d4' : currentTheme.accentColor === 'green' ? '#22c55e' : '#6366f1'
                        }}
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>

                  {/* Invisible password field for sign-in to match sign-up spacing */}
                  {authMode === 'signin' && (
                    <div className="opacity-0 pointer-events-none">
                      <label htmlFor="password-spacer" className="block text-sm font-medium text-white mb-2">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          id="password-spacer"
                          type="password"
                          className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-xl"
                          disabled
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400"
                          disabled
                        >
                          <Eye size={18} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {error && (
                <div className="border rounded-lg p-3 bg-red-50 border-red-200">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {success && (
                <div className="border rounded-lg p-3 bg-green-50 border-green-200">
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
                className="w-full text-white py-3 px-4 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg disabled:shadow-none flex items-center justify-center space-x-2 disabled:from-slate-400 disabled:to-slate-500"
                style={{
                  background: currentTheme.isDefault 
                    ? 'linear-gradient(to right, #6366f1, #8b5cf6)' 
                    : currentTheme.accentColor === 'blue' 
                      ? 'linear-gradient(to right, #3b82f6, #06b6d4)'
                      : currentTheme.accentColor === 'emerald'
                        ? 'linear-gradient(to right, #10b981, #14b8a6)'
                        : currentTheme.accentColor === 'purple'
                          ? 'linear-gradient(to right, #8b5cf6, #6366f1)'
                          : currentTheme.accentColor === 'cyan'
                            ? 'linear-gradient(to right, #06b6d4, #3b82f6)'
                            : currentTheme.accentColor === 'green'
                              ? 'linear-gradient(to right, #22c55e, #10b981)'
                              : 'linear-gradient(to right, #6366f1, #8b5cf6)'
                }}
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    {showConfirmation ? (
                      <>
                        <LogIn size={16} />
                        <span>Confirm Account</span>
                      </>
                    ) : authMode === 'signin' ? (
                      <>
                        <LogIn size={16} />
                        <span>Sign In</span>
                      </>
                    ) : authMode === 'signup' ? (
                      <>
                        <UserPlus size={16} />
                        <span>Create Account</span>
                      </>
                    ) : authMode === 'forgot-password' ? (
                      <>
                        <Mail size={16} />
                        <span>Send Reset Code</span>
                      </>
                    ) : (
                      <>
                        <Lock size={16} />
                        <span>Reset Password</span>
                      </>
                    )}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {/* Toggle mode button - only show for signin/signup when not in confirmation mode */}
              {!showConfirmation && (authMode === 'signin' || authMode === 'signup') && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-white">
                    {authMode === 'signup' ? "Already have an account?" : "Don't have an account yet?"}
                    <button
                      type="button"
                      onClick={toggleMode}
                      className="underline ml-1 cursor-pointer"
                      style={{ 
                        color: currentTheme.accentColor === 'indigo' ? '#6366f1' : currentTheme.accentColor === 'blue' ? '#3b82f6' : currentTheme.accentColor === 'emerald' ? '#10b981' : currentTheme.accentColor === 'purple' ? '#8b5cf6' : currentTheme.accentColor === 'cyan' ? '#06b6d4' : currentTheme.accentColor === 'green' ? '#22c55e' : '#6366f1'
                      }}
                    >
                      {authMode === 'signup' ? "Sign in" : "Sign up"}
                    </button>
                  </p>
                </div>
              )}
            </form>

            {/* Footer */}
            <div className="mt-4 text-center">
              <p className="text-xs text-white">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </PopupWrapper>
  );
};

export default AuthComponent; 