"use client"

import { useState } from "react"
import { LayoutDashboard, Users, PlayCircle, Brain, UploadCloud, BarChart2, LogOut } from "lucide-react"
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

  const handleLogout = () => {
    localStorage.removeItem("adminAuthenticated")
    window.location.href = "/admin"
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
        <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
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
              className="flex items-center gap-3 px-4 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut />
              <span>Logout</span>
            </div>
          </div>
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto bg-gray-50">{renderComponent()}</main>
    </div>
  )
}
