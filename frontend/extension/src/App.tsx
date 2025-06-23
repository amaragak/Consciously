import React from 'react';
import { ThemeProvider } from "./components/theme-provider"
import { AuthProvider } from "./context/auth-context"
import { PasswordlessContextProvider } from "amazon-cognito-passwordless-auth/react";
import { AuthOverlay } from "./components/auth/auth-overlay"
import FocusScreen from "./focus-screen"

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="consciously-ui-theme">
      <AuthProvider>
        <AuthOverlay>
          <FocusScreen />
        </AuthOverlay>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App; 