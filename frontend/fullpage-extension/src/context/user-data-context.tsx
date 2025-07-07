import React, { createContext, useContext, ReactNode } from 'react';
import { useUserData } from '../hooks/useUserData';

// Create the context
const UserDataContext = createContext<ReturnType<typeof useUserData> | undefined>(undefined);

// Provider component
interface UserDataProviderProps {
  children: ReactNode;
}

export const UserDataProvider: React.FC<UserDataProviderProps> = ({ children }) => {
  const userData = useUserData();
  
  return (
    <UserDataContext.Provider value={userData}>
      {children}
    </UserDataContext.Provider>
  );
};

// Custom hook to use the context
export const useUserDataContext = () => {
  const context = useContext(UserDataContext);
  if (context === undefined) {
    throw new Error('useUserDataContext must be used within a UserDataProvider');
  }
  return context;
}; 