import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/extension/src/context/auth-context';
import { Amplify } from 'aws-amplify';
import { PasswordlessContextProvider } from "amazon-cognito-passwordless-auth/react";
import { Passwordless } from "amazon-cognito-passwordless-auth";
import WithAuth from './with-auth';

// Amplify.configure({
//   Auth: {
//     Cognito: {
//       userPoolId: process.env.NEXT_PUBLIC_USER_POOL_ID!,
//       userPoolClientId: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID!,
//       signUpVerificationMethod: 'code',
//     },
//   },
// });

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
        <WithAuth>
          {children}
        </WithAuth>
      </body>
    </html>
  )
}
