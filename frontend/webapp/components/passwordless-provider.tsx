'use client'

import { Passwordless } from 'amazon-cognito-passwordless-auth';
import { PasswordlessContextProvider } from 'amazon-cognito-passwordless-auth/react'
import { Amplify } from 'aws-amplify';

console.log('configuring amplify...');

const amplifyConfig = {
  Auth: {
    region: process.env.NEXT_PUBLIC_REGION, // e.g., us-west-2
    userPoolId: process.env.NEXT_PUBLIC_USER_POOL_ID, // e.g., us-west-2_example
    userPoolWebClientId: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID, // e.g., example-client-id
    mandatorySignIn: process.env.NEXT_PUBLIC_MANDATORY_SIGN_IN === 'true', // true or false
    authenticationFlowType: 'USER_PASSWORD_AUTH', // For classic authentication flow, can be changed as needed
  },
}

console.log(JSON.stringify(amplifyConfig, null, 2));

Amplify.configure(amplifyConfig);
Passwordless.configureFromAmplify(amplifyConfig);

export function PasswordlessProvider({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <PasswordlessContextProvider>{children}</PasswordlessContextProvider>
}
