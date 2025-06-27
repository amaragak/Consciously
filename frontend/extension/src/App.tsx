// import React, { useState, useEffect } from 'react'
// import FocusScreen from './focus-screen'
// import { ThemeProvider } from './components/theme-provider'
// import { TaskProvider } from './context/task-context'
// import ExtensionLogin from './components/auth/extension-login'
// import { LoginSignup } from './components/auth/login-signup'
// import { AuthProvider, useAuth } from './context/auth-context'
// import { Amplify } from 'aws-amplify'
// import awsconfig from './lib/aws-config'

// // Initialize AWS Amplify
// Amplify.configure(awsconfig)

// function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   )
// }

// function AppContent() {
//   const { user, loading, isAuthenticated } = useAuth()

//   // Show loading state while checking authentication
//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9f9f9' }}>
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
//           <p className="mt-2 text-gray-600">Loading...</p>
//         </div>
//       </div>
//     )
//   }

//   // Show login screen if not authenticated
//   // if (!isAuthenticated) {
//   //   return (
//   //     <div style={{ backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
//   //       <ExtensionLogin onLogin={() => {
//   //         // This callback is no longer needed as auth state is managed by AuthProvider
//   //         // But we keep it for backward compatibility
//   //         console.log('Login callback triggered')
//   //       }} />
//   //     </div>
//   //   )
//   // }

//   if (!isAuthenticated) {
//     return (
//       <div style={{ backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
//         <LoginSignup />
//       </div>
//     )
//   }

//   // Show main extension if authenticated
//   return (
//     <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
//       <TaskProvider>
//         <FocusScreen />
//       </TaskProvider>
//     </ThemeProvider>
//   )
// }

// export default App 

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import FocusScreen from './focus-screen';
import { ThemeProvider } from './components/theme-provider';
import { TaskProvider } from './context/task-context';
import { LoginSignup } from './components/auth/login-signup';
import { AuthProvider, useAuth } from './context/auth-context';
import { Amplify } from 'aws-amplify';
// import awsconfig from './lib/aws-config';
import { ProtectedRoute, PublicRoute } from './routes';

/*

VITE_API_URL=https://cqgpyugjf7.execute-api.eu-west-1.amazonaws.com/prod/

VITE_AUTH_API_URL=https://q7450ilxek.execute-api.eu-west-1.amazonaws.com/prod/

VITE_REGION=eu-west-1

VITE_USER_POOL_ID=eu-west-1_0wHkVFl5Z

VITE_USER_POOL_CLIENT_ID=3s6enagic9vq382ge32modd7cq

VITE_MANDATORY_SIGN_IN=false

  
*/

const awsconfig = {
  Auth: {
    region: import.meta.env.VITE_REGION, // Your AWS region
    userPoolId: import.meta.env.VITE_USER_POOL_ID, // Your Cognito User Pool ID
    userPoolWebClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID, // Your Cognito User Pool App Client ID
    mandatorySignIn: import.meta.env.VITE_MANDATORY_SIGN_IN === 'true',
  },
};

console.log('Configuring amplify:');
console.log(awsconfig);
// Initialize AWS Amplify
Amplify.configure(awsconfig);


// Main App Component
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes - redirect to home if authenticated */}
          <Route path="/login" element={
            <PublicRoute>
              <LoginSignup />
            </PublicRoute>
          } />
          
          {/* Protected routes - redirect to login if not authenticated */}
          <Route path="/" element={
            <ProtectedRoute>
              <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
                <TaskProvider>
                  <FocusScreen />
                </TaskProvider>
              </ThemeProvider>
            </ProtectedRoute>
          } />
          
          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
