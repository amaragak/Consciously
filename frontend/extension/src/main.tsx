import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { Amplify } from 'aws-amplify'

console.log('configuring amplify...');

Amplify.configure({
  Auth: {
    region: process.env.VITE_REGION || 'eu-west-1', // e.g., us-west-2
    userPoolId: process.env.VITE_USER_POOL_ID, // e.g., us-west-2_example
    userPoolWebClientId: process.env.VITE_USER_POOL_CLIENT_ID, // e.g., example-client-id
    mandatorySignIn: process.env.VITE_MANDATORY_SIGN_IN === 'true', // true or false
    authenticationFlowType: 'USER_PASSWORD_AUTH', // For classic authentication flow, can be changed as needed
  },
});

console.log(JSON.stringify({
  region: process.env.VITE_REGION || 'eu-west-1', // e.g., us-west-2
  userPoolId: process.env.VITE_USER_POOL_ID, // e.g., us-west-2_example
  userPoolWebClientId: process.env.VITE_USER_POOL_CLIENT_ID, // e.g., example-client-id
  mandatorySignIn: process.env.VITE_MANDATORY_SIGN_IN === 'true', // true or false
  authenticationFlowType: 'USER_PASSWORD_AUTH', // For classic authentication flow, can be changed as needed
}, null, 2));

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
) 