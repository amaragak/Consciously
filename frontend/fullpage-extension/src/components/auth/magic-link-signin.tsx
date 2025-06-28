import React, { useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { getActiveDevelopmentPort } from '../../lib/session-sync';

export function MagicLinkSignin() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const { signInWithMagicLink } = useAuth();

  // old implementation
  const __supabase_handleSignInRedirect = async () => {
    try {
      // Get the active development port
      const port = await getActiveDevelopmentPort();
      const url = port ? `http://localhost:${port}/signin` : 'http://localhost:3000/signin';
      
      // Open the web app sign-in page in a new tab
      chrome.tabs.create({ url });
    } catch (error) {
      console.error('Error redirecting to sign-in:', error);
      // Fallback to default port
      chrome.tabs.create({ url: 'http://localhost:3000/signin' });
    }
  };

  // AWS implementation
  const handleSignInRedirect = async () => {
    try {
      // Get the current active tab URL
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const currentUrl = tab.url;
      
      if (!currentUrl) {
        throw new Error('No current URL found');
      }
      
      // Extract the base URL (protocol + hostname + port, without path)
      const urlObj = new URL(currentUrl);
      const baseUrl = `${urlObj.protocol}//${urlObj.host}`;
      
      // Append /signin to the base URL
      const signInUrl = `${baseUrl}/signin`;
      
      // Open the sign-in page in a new tab
      chrome.tabs.create({ url: signInUrl });
    } catch (error) {
      console.error('Error redirecting to sign-in:', error);
      // Fallback to default localhost
      chrome.tabs.create({ url: 'http://localhost:3000/signin' });
    }
  };

  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setMessage('Please enter your email address');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      await signInWithMagicLink(email);
      setMessage('Magic link sent! Check your email and click the link to sign in.');
    } catch (error) {
      console.error('Magic link error:', error);
      setMessage(error instanceof Error ? error.message : 'Failed to send magic link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign in to Consciously</h1>
          <p className="text-gray-600">Choose your preferred sign-in method</p>
        </div>

        {!showEmailForm ? (
          <div className="space-y-4">
            {/* Web App Sign In */}
            <button
              onClick={handleSignInRedirect}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Sign in via Web App
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">or</span>
              </div>
            </div>

            {/* Direct Magic Link */}
            <button
              onClick={() => setShowEmailForm(true)}
              className="w-full bg-white border-2 border-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Sign in with Magic Link
            </button>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Web app method opens a new tab for authentication
              </p>
            </div>
          </div>
        ) : (
          <div>
            {/* Magic Link Email Form */}
            <form onSubmit={handleMagicLinkSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sending Magic Link...
                  </div>
                ) : (
                  'Send Magic Link'
                )}
              </button>
            </form>

            {message && (
              <div className={`mt-4 p-3 rounded-lg text-sm ${
                message.includes('sent') 
                  ? 'bg-green-100 text-green-800 border border-green-200' 
                  : 'bg-red-100 text-red-800 border border-red-200'
              }`}>
                {message}
              </div>
            )}

            <button
              onClick={() => {
                setShowEmailForm(false);
                setMessage('');
                setEmail('');
              }}
              className="w-full mt-4 text-gray-600 hover:text-gray-800 text-sm underline"
            >
              ← Back to sign-in options
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 