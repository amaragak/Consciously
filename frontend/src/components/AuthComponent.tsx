import React, { useState, useEffect } from 'react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { Auth } from 'aws-amplify';

interface AuthComponentProps {
  onAuthSuccess: () => void;
}

type AuthMode = 'signin' | 'signup';

const AuthComponent: React.FC<AuthComponentProps> = ({ onAuthSuccess }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);
  const [confirmationCode, setConfirmationCode] = useState<string>('');
  
  // Form fields
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  // const [confirmPassword, setConfirmPassword] = useState<string>('');

  // Update authMode state when prop changes
  useEffect(() => {
    setAuthMode(authMode);
  }, [authMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    if (authMode === 'signup' && !showConfirmation) {
      if (!name) {
        setError("Please enter your full name");
        return;
      }
      // if (password !== confirmPassword) {
      //   setError("Passwords do not match");
      //   return;
      // }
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

    setIsLoading(true);
    setError('');

    try {
      if (authMode === 'signup') {
        if (showConfirmation) {
          // Handle confirmation code submission - use email as username
          await Auth.confirmSignUp(email, confirmationCode);
          setShowConfirmation(false);
          setAuthMode('signin'); // Switch back to login mode
          setConfirmationCode("");
          setError("Account confirmed successfully! Please sign in.");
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
          setError("Please check your email for a confirmation code.");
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
          setError("Account exists but not confirmed. Confirmation code resent to your email.");
        } catch (resendError: any) {
          if (resendError.name === 'UserNotConfirmedException') {
            // User exists but not confirmed - resend worked
            setShowConfirmation(true);
            setError("Account exists but not confirmed. Confirmation code resent to your email.");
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
      } else {
        setError(authMode === 'signup' ? "Sign up failed. Please try again." : "Sign in failed. Please try again.");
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
  };

  const resendConfirmationCode = async () => {
    try {
      setIsLoading(true);
      await Auth.resendSignUp(email);
      setError("Confirmation code resent to your email.");
    } catch (error: any) {
      setError("Failed to resend confirmation code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-[475px] h-[550px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white p-6 rounded-t-2xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Conciously</h1>
          <p className="text-indigo-100 text-sm">
            {showConfirmation 
              ? "Confirm Your Account" 
              : authMode === 'signin' 
                ? 'Welcome back! Sign in to continue' 
                : 'Create your account to get started'
            }
          </p>
        </div>
        
        {/* Auth Mode Toggle - only show when not in confirmation mode */}
        {!showConfirmation && (
          <div className="flex mt-4 bg-white/20 rounded-lg p-1">
            <button
              onClick={() => setAuthMode('signin')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                authMode === 'signin'
                  ? 'bg-white text-indigo-700 shadow-md'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthMode('signup')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                authMode === 'signup'
                  ? 'bg-white text-purple-700 shadow-md'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}
      </div>

      {/* Form */}
      <div className="flex-1 p-6 flex flex-col justify-center">
        <form onSubmit={handleSubmit} className="space-y-4">
          {showConfirmation ? (
            // Confirmation code input
            <div>
              <label htmlFor="confirmationCode" className="block text-sm font-medium text-slate-700 mb-2">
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
              <div className="mt-3 text-sm text-slate-600">
                Didn't receive the code?{" "}
                <button
                  type="button"
                  onClick={resendConfirmationCode}
                  className="text-indigo-600 underline cursor-pointer hover:text-indigo-800"
                  disabled={isLoading}
                >
                  Resend
                </button>
              </div>
            </div>
          ) : (
            // Regular form fields
            <>
              {/* Name field - only for signup */}
              {authMode === 'signup' && (
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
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
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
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
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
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
              </div>

              {/* Confirm Password field - only for signup */}
              {/* {authMode === 'signup' && (
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      placeholder="Confirm your password"
                      required={authMode === 'signup'}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              )} */}
            </>
          )}

          {error && (
            <div className={`border rounded-lg p-3 ${
              error.includes('successfully') 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <p className={`text-sm ${
                error.includes('successfully') 
                  ? 'text-green-700' 
                  : 'text-red-700'
              }`}>{error}</p>
            </div>
          )}

          {/* Auth Button */}
          <button
            type="submit"
            disabled={isLoading || 
              (showConfirmation ? !confirmationCode : 
                !email || !password || (authMode === 'signup' && !name)
              )
            }
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-500 text-white py-3 px-4 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg disabled:shadow-none flex items-center justify-center space-x-2"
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
                ) : (
                  <>
                    <UserPlus size={16} />
                    <span>Create Account</span>
                  </>
                )}
                <ArrowRight size={16} />
              </>
            )}
          </button>

          {/* Toggle mode button - only show when not in confirmation mode */}
          {!showConfirmation && (
            <div className="mt-4 text-center">
              <p className="text-sm text-slate-600">
                {authMode === 'signup' ? "Already have an account?" : "Don't have an account yet?"}
                <button
                  type="button"
                  onClick={toggleMode}
                  className="text-indigo-600 underline ml-1 cursor-pointer hover:text-indigo-800"
                >
                  {authMode === 'signup' ? "Sign in" : "Sign up"}
                </button>
              </p>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="mt-4 text-center">
          <p className="text-xs text-slate-500">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthComponent; 