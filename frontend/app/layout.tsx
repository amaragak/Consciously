import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/extension/src/context/auth-context';
import { Amplify } from 'aws-amplify';

// Amplify.configure({
//   Auth: {
//     Cognito: {
//       userPoolId: process.env.NEXT_PUBLIC_USER_POOL_ID!,
//       userPoolClientId: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID!,
//       signUpVerificationMethod: 'code',
//     },
//   },
// });

console.log('configuring amplify...');

Amplify.configure({
  Auth: {
    region: process.env.NEXT_PUBLIC_REGION, // e.g., us-west-2
    userPoolId: process.env.NEXT_PUBLIC_USER_POOL_ID, // e.g., us-west-2_example
    userPoolWebClientId: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID, // e.g., example-client-id
    mandatorySignIn: process.env.NEXT_PUBLIC_MANDATORY_SIGN_IN === 'true', // true or false
    authenticationFlowType: 'USER_PASSWORD_AUTH', // For classic authentication flow, can be changed as needed
  },
});

export const metadata: Metadata = {
  title: 'v0 App',
  description: 'Created with v0',
  generator: 'v0.dev',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
