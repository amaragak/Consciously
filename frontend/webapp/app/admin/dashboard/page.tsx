"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import AdminApp from "../../admin-dashboard/src/app"

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    checkAuthStatus()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Admin auth state change:', event, session?.user?.email)
        if (event === 'SIGNED_OUT' || !session) {
          setIsAuthenticated(false)
          setUser(null)
          localStorage.removeItem("adminAuthenticated")
          localStorage.removeItem("adminUser")
          router.push("/admin")
        } else if (session?.user) {
          // Check if user is admin
          if (session.user.email === "mark@markxquadros.com") {
            setIsAuthenticated(true)
            setUser(session.user)
            localStorage.setItem("adminAuthenticated", "true")
            localStorage.setItem("adminUser", JSON.stringify(session.user))
          } else {
            // Not an admin, sign out
            await supabase.auth.signOut()
            setIsAuthenticated(false)
            setUser(null)
            router.push("/admin")
          }
        }
        setIsLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [router])

  const checkAuthStatus = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('Error getting session:', error)
        setIsAuthenticated(false)
        router.push("/admin")
        return
      }

      if (session?.user) {
        // Check if user is admin
        if (session.user.email === "mark@markxquadros.com") {
          setIsAuthenticated(true)
          setUser(session.user)
          localStorage.setItem("adminAuthenticated", "true")
          localStorage.setItem("adminUser", JSON.stringify(session.user))
        } else {
          // Not an admin, sign out and redirect
          await supabase.auth.signOut()
          setIsAuthenticated(false)
          router.push("/admin")
        }
      } else {
        // No session, check localStorage as fallback
        const authStatus = localStorage.getItem("adminAuthenticated")
        if (authStatus === "true") {
          // Clear invalid localStorage
          localStorage.removeItem("adminAuthenticated")
          localStorage.removeItem("adminUser")
        }
        setIsAuthenticated(false)
        router.push("/admin")
      }
    } catch (error) {
      console.error('Auth check error:', error)
      setIsAuthenticated(false)
      router.push("/admin")
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying admin access...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null // Will redirect to /admin
  }

  return (
    <div className="min-h-screen">
      <AdminApp />
    </div>
  )
} 