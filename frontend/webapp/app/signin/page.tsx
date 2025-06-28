import { Suspense } from 'react'
import { SignInForm } from '@/components/signin-form'
import { ClientOnly } from '@/components/client-only'

function SignInFormWrapper() {
  return (
    <ClientOnly
      fallback={
        <div className="w-full max-w-md">
          <div className="animate-pulse">
            <div className="bg-gray-200 rounded-lg h-64"></div>
          </div>
        </div>
      }
    >
      <Suspense fallback={
        <div className="w-full max-w-md">
          <div className="animate-pulse">
            <div className="bg-gray-200 rounded-lg h-64"></div>
          </div>
        </div>
      }>
        <SignInForm />
      </Suspense>
    </ClientOnly>
  )
}

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md">
        <SignInFormWrapper />
      </div>
    </div>
  )
} 