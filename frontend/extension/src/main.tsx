import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { Amplify } from 'aws-amplify'
import { Passwordless } from "amazon-cognito-passwordless-auth";
import {
  PasswordlessContextProvider,
  Passwordless as PasswordlessComponent,
  Fido2Toast,
} from "amazon-cognito-passwordless-auth/react";

console.log('configuring amplify...');

const amplifyConfig = {
  Auth: {
    region: import.meta.env.VITE_REGION || 'eu-west-1', // e.g., us-west-2
    userPoolId: import.meta.env.VITE_USER_POOL_ID, // e.g., us-west-2_example
    userPoolWebClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID, // e.g., example-client-id
    mandatorySignIn: import.meta.env.VITE_MANDATORY_SIGN_IN === 'true', // true or false
    authenticationFlowType: 'USER_AUTH', // For classic authentication flow, can be changed as needed
  },
}

Amplify.configure(amplifyConfig);
console.log(JSON.stringify(amplifyConfig, null, 2));

Passwordless.configureFromAmplify(amplifyConfig);


ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PasswordlessContextProvider>
      <App />
    </PasswordlessContextProvider>
  </React.StrictMode>,
) 