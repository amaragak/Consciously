"use client"

import { useState } from "react"
import { LayoutDashboard, Users, PlayCircle, Brain, UploadCloud, BarChart2, LogOut } from "lucide-react"
import { supabase } from "../../../../lib/supabase"
import DashboardPage from "./dashboard-page"
import UserManagement from "./user-management"
import BreakManager from "./break-manager"
import SkillUpManager from "./skill-up-manager"
import UploadLogs from "./upload-logs"
import Analytics from "./analytics"

const menuItems = [
  { label: "Dashboard", icon: <LayoutDashboard />, component: "dashboard" },
  { label: "User Management", icon: <Users />, component: "users" },
  { label: "Break Manager", icon: <PlayCircle />, component: "breaks" },
  { label: "SkillUp Manager", icon: <Brain />, component: "skillups" },
  { label: "Upload Logs", icon: <UploadCloud />, component: "logs" },
  { label: "Analytics", icon: <BarChart2 />, component: "analytics" },
]

export default function AdminLayout() {
  const [activeComponent, setActiveComponent] = useState("dashboard")
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('Logout error:', error)
      }
      
      // Clear localStorage
      localStorage.removeItem("adminAuthenticated")
      localStorage.removeItem("adminUser")
      
      // Redirect to admin login
      window.location.href = "/admin"
    } catch (error) {
      console.error('Logout error:', error)
      // Force redirect even if there's an error
      localStorage.removeItem("adminAuthenticated")
      localStorage.removeItem("adminUser")
      window.location.href = "/admin"
    } finally {
      setIsLoggingOut(false)
    }
  }

  const renderComponent = () => {
    switch (activeComponent) {
      case "dashboard":
        return <DashboardPage />
      case "users":
        return <UserManagement />
      case "breaks":
        return <BreakManager />
      case "skillups":
        return <SkillUpManager />
      case "logs":
        return <UploadLogs />
      case "analytics":
        return <Analytics />
      default:
        return <DashboardPage />
    }
  }

  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-white shadow-md p-4 border-r">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Admin Panel</h2>
          <p className="text-sm text-gray-500 mt-1">Consciously Admin Dashboard</p>
        </div>
        <nav className="space-y-2">
          {menuItems.map((item, index) => (
            <div
              key={index}
              onClick={() => setActiveComponent(item.component)}
              className={`flex items-center gap-3 px-4 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${
                activeComponent === item.component
                  ? "bg-teal-100 text-teal-900"
                  : "text-gray-700 hover:bg-teal-50 hover:text-teal-900"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
          
          {/* Logout Button */}
          <div className="pt-4 mt-4 border-t border-gray-200">
            <div
              onClick={handleLogout}
              className={`flex items-center gap-3 px-4 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${
                isLoggingOut 
                  ? "text-gray-400 cursor-not-allowed" 
                  : "text-red-600 hover:bg-red-50 hover:text-red-700"
              }`}
            >
              <LogOut className={isLoggingOut ? "animate-spin" : ""} />
              <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
            </div>
          </div>
        </nav>
      </aside>

      <main className="flex-1 overflow-auto">
        {renderComponent()}
      </main>
    </div>
  )
}
