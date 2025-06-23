'use client'

// import { AuthProvider } from "@/extension/src/context/auth-context"
import { AuthProvider } from "@/components/auth-provider"
// import { PasswordlessProvider } from "@/components/passwordless-provider"
import { Amplify } from "aws-amplify";
import { Passwordless } from "amazon-cognito-passwordless-auth";

// console.log('configuring amplify...');

// const amplifyConfig = {
//   Auth: {
//     region: process.env.NEXT_PUBLIC_REGION, // e.g., us-west-2
//     userPoolId: process.env.NEXT_PUBLIC_USER_POOL_ID, // e.g., us-west-2_example
//     userPoolWebClientId: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID, // e.g., example-client-id
//     mandatorySignIn: process.env.NEXT_PUBLIC_MANDATORY_SIGN_IN === 'true', // true or false
//     authenticationFlowType: 'USER_PASSWORD_AUTH', // For classic authentication flow, can be changed as needed
//   },
// }

// console.log(JSON.stringify(amplifyConfig, null, 2));

// Amplify.configure(amplifyConfig);
// Passwordless.configureFromAmplify(amplifyConfig);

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

export default function WithAuth({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // <PasswordlessProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    // </PasswordlessProvider>
  )
}
