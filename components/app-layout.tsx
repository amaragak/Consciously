"use client"

import { useState } from "react"
import { Home, Calendar, BookOpen, Volume2, BarChart3, User, LogOut, TrendingUp, Lock } from "lucide-react"
import PracticeDashboard from "../growth-pillar-dashboard"
import BreaksLibrary from "../breaks-library"
import { BreakAnalytics } from "../break-analytics"
import { Analytics } from "../analytics-overview"
import { AmbientSounds } from "../ambient-sounds"
import { Schedule } from "../schedule"

const navigationItems = [
  { icon: Home, id: "home" },
  { icon: Calendar, id: "calendar" },
  { icon: BookOpen, id: "library" },
  { icon: Volume2, id: "audio" },
  { icon: BarChart3, id: "analytics" },
  { icon: TrendingUp, id: "growth" },
  { icon: User, id: "profile" },
  { icon: LogOut, id: "logout" },
]



export default function AppLayout() {
  const [activeSection, setActiveSection] = useState("home")
  const [analyticsView, setAnalyticsView] = useState<"dashboard" | "overview">("dashboard")

  return (
    <div className="flex h-screen bg-[#fefcf8] font-['Inter',sans-serif]">
      {/* Sidebar Navigation */}
      <div className="w-20 bg-white/80 border-r border-slate-200 h-full flex flex-col items-center py-6 space-y-4 relative z-10 shadow-sm">
        {navigationItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`p-3 rounded-xl transition-all duration-200 ${
              activeSection === item.id
                ? "bg-teal-900 text-white shadow-lg"
                : "bg-slate-100 text-slate-600 hover:bg-teal-100 hover:text-teal-900"
            }`}
          >
            <item.icon size={20} />
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 h-full overflow-hidden relative z-0">
        {activeSection === "growth" ? (
          <PracticeDashboard pillar={null} onBack={() => setActiveSection("home")} />
        ) : activeSection === "library" ? (
          <BreaksLibrary
            onNavigateToGrowthPillars={(pillarId) => {
              setActiveSection("growth")
            }}
          />
        ) : activeSection === "audio" ? (
          <AmbientSounds
            onBack={() => setActiveSection("home")}
            onShowSchedule={() => setActiveSection("calendar")}
            onShowBreaksLibrary={() => setActiveSection("library")}
            onShowAnalytics={() => setActiveSection("analytics")}
          />
        ) : activeSection === "analytics" ? (
          <div className="h-full overflow-y-auto">
            {analyticsView === "dashboard" ? (
              <BreakAnalytics
                onOpenOverview={() => setAnalyticsView("overview")}
                onBack={() => setActiveSection("home")}
              />
            ) : (
              <Analytics onBack={() => setAnalyticsView("dashboard")} />
            )}
          </div>
        ) : activeSection === "home" ? (
          <div className="p-8 h-full overflow-y-auto">
            <div className="text-slate-900 text-center mt-20">
              <h2 className="text-2xl font-bold mb-4">Home Dashboard</h2>
              <p className="text-slate-600">Welcome to your wellness dashboard</p>
            </div>
          </div>
        ) : activeSection === "calendar" ? (
          <div className="relative h-full">
            <div className="blur-sm pointer-events-none h-full">
              <Schedule
                onBack={() => setActiveSection("home")}
                onShowBreaksLibrary={() => setActiveSection("library")}
                onShowAmbientSounds={() => setActiveSection("audio")}
                onShowAnalytics={() => setActiveSection("analytics")}
              />
            </div>
            {/* Coming Soon Overlay - Centered and positioned properly */}
            <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="text-center p-8 bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md mx-auto">
                <div className="mb-4">
                  <Lock className="w-12 h-12 text-teal-600 mx-auto mb-4" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Coming Soon</h3>
                <p className="text-slate-600 text-lg">This feature is currently under development</p>
                <div className="mt-4 px-6 py-2 bg-teal-50 rounded-lg border border-teal-100">
                  <span className="text-teal-700 text-sm font-medium">Stay tuned for updates!</span>
                </div>
              </div>
            </div>
          </div>
        ) : activeSection === "profile" ? (
          <div className="p-8 h-full overflow-y-auto">
            <div className="text-slate-900 text-center mt-20">
              <h2 className="text-2xl font-bold mb-4">User Profile</h2>
              <p className="text-slate-600">Manage your account and preferences</p>
            </div>
          </div>
        ) : activeSection === "logout" ? (
          <div className="p-8 h-full overflow-y-auto">
            <div className="text-slate-900 text-center mt-20">
              <h2 className="text-2xl font-bold mb-4">Logout</h2>
              <p className="text-slate-600">Are you sure you want to sign out?</p>
            </div>
          </div>
        ) : (
          <div className="p-8 h-full overflow-y-auto">
            <div className="text-slate-900 text-center mt-20">
              <h2 className="text-2xl font-bold mb-4">Section Not Found</h2>
              <p className="text-slate-600">This section is coming soon...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 