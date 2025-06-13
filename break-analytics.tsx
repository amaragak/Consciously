"use client"

import { useState } from "react"
import { ChevronDown, BarChart3, Check, Calendar } from "lucide-react"

interface BreakAnalyticsProps {
  onOpenOverview: () => void
  onBack: () => void
}

export function BreakAnalytics({ onOpenOverview, onBack }: BreakAnalyticsProps) {
  const [activeTab, setActiveTab] = useState("Overview")
  const [selectedDate, setSelectedDate] = useState(0) // Default to today (index 0)
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false)
  const [focusGoal, setFocusGoal] = useState({ enabled: true, minutes: 480, days: ["S", "M", "T", "W", "T", "F", "S"] })
  const [breakGoal, setBreakGoal] = useState({ enabled: true, minutes: 90, days: ["S", "M", "T", "W", "T", "F", "S"] })

  const tabs = ["Overview", "Focus Stats", "Break Stats", "Break Types", "Work vs Break"]

  // Generate date options (today and past 30 days)
  const generateDateOptions = () => {
    const dates = []
    const today = new Date()

    for (let i = 0; i < 31; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)

      let label
      if (i === 0) label = "Today"
      else if (i === 1) label = "Yesterday"
      else label = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })

      dates.push({
        label,
        date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        fullDate: date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
        index: i,
      })
    }

    return dates
  }

  const dateOptions = generateDateOptions()

  // Sample data with goal completion status
  const focusData = [
    { day: "M", hours: 6.2, completed: false, goalMet: false },
    { day: "T", hours: 8.1, completed: true, goalMet: true },
    { day: "W", hours: 0, completed: false, goalMet: false },
    { day: "T", hours: 7.8, completed: true, goalMet: false },
    { day: "F", hours: 8.2, completed: true, goalMet: true },
    { day: "S", hours: 3.5, completed: false, goalMet: false },
    { day: "S", hours: 2.1, completed: false, goalMet: false },
  ]

  const breakData = [
    { day: "M", hours: 2.2, completed: true, goalMet: true },
    { day: "T", hours: 1.8, completed: true, goalMet: true },
    { day: "W", hours: 0, completed: false, goalMet: false },
    { day: "T", hours: 1.2, completed: false, goalMet: false },
    { day: "F", hours: 1.9, completed: true, goalMet: true },
    { day: "S", hours: 1.1, completed: false, goalMet: false },
    { day: "S", hours: 0.8, completed: false, goalMet: false },
  ]

  // Dynamic focus data based on selected date
  const getFocusDataForDate = (dateIndex: number) => {
    const focusDataByDate: Record<number, { hours: number; tasks: number; timers: number; distractions: number }> = {
      0: { hours: 8.2, tasks: 15, timers: 42, distractions: 8 }, // Today
      1: { hours: 7.8, tasks: 12, timers: 38, distractions: 6 }, // Yesterday
      2: { hours: 0, tasks: 0, timers: 0, distractions: 0 }, // 2 days ago
      3: { hours: 6.5, tasks: 9, timers: 28, distractions: 4 }, // 3 days ago
      4: { hours: 7.2, tasks: 11, timers: 32, distractions: 7 }, // 4 days ago
      5: { hours: 5.8, tasks: 8, timers: 24, distractions: 3 }, // 5 days ago
      6: { hours: 6.9, tasks: 10, timers: 30, distractions: 5 }, // 6 days ago
    }
    return focusDataByDate[dateIndex] || { hours: 0, tasks: 0, timers: 0, distractions: 0 }
  }

  // Dynamic break data based on selected date
  const getBreakStatsForDate = (dateIndex: number) => {
    const breakStatsDataByDate: Record<number, { hours: number; breaks: number; topType: string; streak: string }> = {
      0: { hours: 1.9, breaks: 18, topType: "Creative", streak: "3-Day" }, // Today
      1: { hours: 1.2, breaks: 12, topType: "Physical", streak: "2-Day" }, // Yesterday
      2: { hours: 0, breaks: 0, topType: "None", streak: "0-Day" }, // 2 days ago
      3: { hours: 1.5, breaks: 15, topType: "Mindfulness", streak: "4-Day" }, // 3 days ago
      4: { hours: 2.1, breaks: 20, topType: "Reset", streak: "5-Day" }, // 4 days ago
      5: { hours: 1.8, breaks: 16, topType: "Physical", streak: "3-Day" }, // 5 days ago
      6: { hours: 1.6, breaks: 14, topType: "Creative", streak: "2-Day" }, // 6 days ago
    }
    return breakStatsDataByDate[dateIndex] || { hours: 0, breaks: 0, topType: "None", streak: "0-Day" }
  }

  const workVsBreakData = [
    { day: "Mon", work: 6.2, break: 2.2 },
    { day: "Tue", work: 8.1, break: 1.8 },
    { day: "Wed", work: 0, break: 0 },
    { day: "Thu", work: 7.8, break: 1.2 },
    { day: "Fri", work: 8.2, break: 1.9 },
    { day: "Sat", work: 3.5, break: 1.1 },
    { day: "Sun", work: 2.1, break: 0.8 },
  ]

  // Dynamic break data based on selected date
  const getBreakDataForDate = (dateIndex: number) => {
    // Sample data for different dates
    const breakDataByDate: Record<
      number,
      {
        breaks: Array<{ type: string; count: number; percentage: number; color: string; icon: string }>
        logs: Array<{ title: string; time: string; duration: string; type: string; icon: string; tags: string[] }>
      }
    > = {
      0: {
        // Today
        breaks: [
          { type: "Mindfulness", count: 3, percentage: 50, color: "#14b8a6", icon: "🧘" },
          { type: "Physical", count: 2, percentage: 33, color: "#facc15", icon: "🏃‍♂️" },
          { type: "Creative", count: 1, percentage: 17, color: "#f97316", icon: "🎨" },
        ],
        logs: [
          {
            title: "Morning Meditation",
            time: "9:00 AM",
            duration: "10m",
            type: "Mindfulness",
            icon: "🧘",
            tags: ["No Screen", "Energizing", "Seated"],
          },
          {
            title: "Walk Outside",
            time: "11:45 AM",
            duration: "12m",
            type: "Physical",
            icon: "🏃‍♂️",
            tags: ["Outdoor", "Fresh Air", "Moving"],
          },
          {
            title: "Breathing Exercise",
            time: "2:15 PM",
            duration: "8m",
            type: "Mindfulness",
            icon: "🧘",
            tags: ["No Screen", "Reset", "Seated"],
          },
          {
            title: "Desk Stretches",
            time: "3:30 PM",
            duration: "5m",
            type: "Physical",
            icon: "🏃‍♂️",
            tags: ["No Screen", "Tension Release", "Standing"],
          },
          {
            title: "Meditation Break",
            time: "4:20 PM",
            duration: "8m",
            type: "Mindfulness",
            icon: "🧘",
            tags: ["No Screen", "Reset", "Visual"],
          },
          {
            title: "Doodle Break",
            time: "5:10 PM",
            duration: "7m",
            type: "Creative",
            icon: "🎨",
            tags: ["Visual", "Playful", "Hands-On"],
          },
        ],
      },
      1: {
        // Yesterday
        breaks: [
          { type: "Physical", count: 4, percentage: 57, color: "#facc15", icon: "🏃‍♂️" },
          { type: "Mindfulness", count: 2, percentage: 29, color: "#14b8a6", icon: "🧘" },
          { type: "Reset", count: 1, percentage: 14, color: "#a78bfa", icon: "💤" },
        ],
        logs: [
          {
            title: "Morning Yoga",
            time: "8:00 AM",
            duration: "15m",
            type: "Physical",
            icon: "🏃‍♂️",
            tags: ["No Screen", "Energizing", "Mat Work"],
          },
          {
            title: "Stair Climbing",
            time: "10:30 AM",
            duration: "5m",
            type: "Physical",
            icon: "🏃‍♂️",
            tags: ["Cardio", "Energizing", "Indoor"],
          },
          {
            title: "Meditation Break",
            time: "1:20 PM",
            duration: "8m",
            type: "Mindfulness",
            icon: "🧘",
            tags: ["No Screen", "Reset", "Seated"],
          },
          {
            title: "Walk Break",
            time: "3:45 PM",
            duration: "10m",
            type: "Physical",
            icon: "🏃‍♂️",
            tags: ["Outdoor", "Moving", "Fresh Air"],
          },
          {
            title: "Shoulder Rolls",
            time: "4:30 PM",
            duration: "3m",
            type: "Physical",
            icon: "🏃‍♂️",
            tags: ["No Screen", "Tension Release", "Seated"],
          },
          {
            title: "Breathing Exercise",
            time: "6:00 PM",
            duration: "6m",
            type: "Mindfulness",
            icon: "🧘",
            tags: ["No Screen", "Calming", "Anywhere"],
          },
          {
            title: "Power Nap",
            time: "2:00 PM",
            duration: "20m",
            type: "Reset",
            icon: "💤",
            tags: ["No Screen", "Restorative", "Lying Down"],
          },
        ],
      },
      2: {
        // 2 days ago
        breaks: [],
        logs: [],
      },
      3: {
        // 3 days ago
        breaks: [
          { type: "Creative", count: 3, percentage: 75, color: "#f97316", icon: "🎨" },
          { type: "Mindfulness", count: 1, percentage: 25, color: "#14b8a6", icon: "🧘" },
        ],
        logs: [
          {
            title: "Sketching Session",
            time: "10:15 AM",
            duration: "15m",
            type: "Creative",
            icon: "🎨",
            tags: ["Visual", "Hands-On", "Seated"],
          },
          {
            title: "Poetry Reading",
            time: "1:30 PM",
            duration: "10m",
            type: "Creative",
            icon: "🎨",
            tags: ["Mental", "Inspiring", "Seated"],
          },
          {
            title: "Doodle Break",
            time: "4:45 PM",
            duration: "8m",
            type: "Creative",
            icon: "🎨",
            tags: ["Visual", "Playful", "Anywhere"],
          },
          {
            title: "Mindful Walking",
            time: "11:00 AM",
            duration: "12m",
            type: "Mindfulness",
            icon: "🧘",
            tags: ["Outdoor", "Moving", "Grounding"],
          },
        ],
      },
    }

    return breakDataByDate[dateIndex] || { breaks: [], logs: [] }
  }

  const formatTime = (hours: number) => {
    if (hours === 0) return "0m"
    const h = Math.floor(hours)
    const m = Math.round((hours - h) * 60)
    if (h === 0) return `${m}m`
    if (m === 0) return `${h}h`
    return `${h}h ${m}m`
  }

  // Date Dropdown Component
  const DateDropdown = () => {
    const selectedOption = dateOptions[selectedDate]

    return (
      <div className="relative">
        <button
          onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
          className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-2 sm:px-4 py-2 hover:bg-gray-50 transition-colors min-w-0"
        >
          <Calendar className="w-4 h-4 text-gray-600 flex-shrink-0" />
          <span className="font-medium text-gray-900 truncate text-sm sm:text-base">{selectedOption.label}</span>
          <ChevronDown
            className={`w-4 h-4 text-gray-600 transition-transform flex-shrink-0 ${isDateDropdownOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isDateDropdownOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsDateDropdownOpen(false)} />
            <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-lg z-20 max-h-80 overflow-y-auto">
              {dateOptions.map((option, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedDate(index)
                    setIsDateDropdownOpen(false)
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors first:rounded-t-xl last:rounded-b-xl ${
                    selectedDate === index ? "bg-blue-50 text-blue-700" : "text-gray-900"
                  }`}
                >
                  <div className="font-medium">{option.label}</div>
                  <div className="text-sm text-gray-500">{option.date}</div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  // Goal Feedback Component
  const GoalFeedback = ({ type, goalMet, streak }: { type: string; goalMet: boolean; streak: string }) => {
    const isBreak = type === "break"
    const metIcon = isBreak ? "🎉" : "✅"
    const missedIcon = isBreak ? "💤" : "⚠️"
    const metLabel = isBreak ? "Goal Met" : "Goal Met"
    const missedLabel = isBreak ? "Goal Missed" : "Goal Missed"
    const metDescription = isBreak ? "Well rested today!" : "You reached your daily focus goal!"
    const missedDescription = isBreak ? "You could use more rest." : "Try to stay focused a bit longer today."
    const streakIcon = isBreak ? "🌿" : "🔥"

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div
          className={`p-4 rounded-xl border-2 ${
            goalMet
              ? isBreak
                ? "bg-orange-50 border-orange-200"
                : "bg-green-50 border-green-200"
              : "bg-gray-50 border-gray-200"
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">{goalMet ? metIcon : missedIcon}</span>
            <div>
              <div
                className={`font-semibold ${
                  goalMet ? (isBreak ? "text-orange-800" : "text-green-800") : "text-gray-600"
                }`}
              >
                {goalMet ? metLabel : missedLabel}
              </div>
              <div className="text-sm text-gray-600">{goalMet ? metDescription : missedDescription}</div>
            </div>
          </div>
        </div>

        <div
          className={`p-4 rounded-xl border-2 ${
            isBreak ? "bg-orange-50 border-orange-200" : "bg-green-50 border-green-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{streakIcon}</span>
            <div>
              <div className={`font-semibold ${isBreak ? "text-orange-800" : "text-green-800"}`}>
                {isBreak ? "Break" : "Focus"} Streak
              </div>
              <div className="text-2xl font-bold text-gray-900">{streak}</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Stat Card Component
  const StatCard = ({
    title,
    value,
    subtitle,
    color,
    icon,
  }: { title: string; value: string; subtitle?: string; color: string; icon?: string }) => (
    <div
      className={`bg-white rounded-xl p-6 border-2 transition-all duration-200 hover:shadow-lg ${
        color === "green"
          ? "border-green-100 hover:border-green-200"
          : color === "orange"
            ? "border-orange-100 hover:border-orange-200"
            : "border-gray-100 hover:border-gray-200"
      }`}
    >
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-600">{title}</div>
      {subtitle && <div className="text-xs text-gray-500 mt-1">{subtitle}</div>}
    </div>
  )

  // Overview Component
  const OverviewContent = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top Stats Cards */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Focus Time Card */}
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg">🧠</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">35h 50m</div>
                <div className="text-sm text-gray-600">Focus Time</div>
                <div className="text-xs text-gray-400">Last 7 days</div>
              </div>
            </div>
          </div>

          {/* Break Time Card */}
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg">🛋️</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">9h 00m</div>
                <div className="text-sm text-gray-600">Break Time</div>
                <div className="text-xs text-gray-400">Last 7 days</div>
              </div>
            </div>
          </div>

          {/* Most Used Break Type Card */}
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg">🎨</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">Creative</div>
                <div className="text-sm text-gray-600">Top Break Type</div>
                <div className="text-xs text-gray-400">Most frequent this week</div>
              </div>
            </div>
          </div>
        </div>

        {/* Break Type Distribution */}
        <div className="lg:col-span-2 bg-white rounded-xl p-4 border border-gray-200 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Break Type Distribution</h3>

          <div className="flex items-center justify-center mb-4">
            <div className="relative">
              <svg width="200" height="200" className="transform -rotate-90">
                <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" strokeWidth="20" />
                {/* Mindfulness - 35% */}
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#14b8a6"
                  strokeWidth="20"
                  strokeDasharray={`${(35 / 100) * 502.65} 502.65`}
                  strokeDashoffset="0"
                />
                {/* Physical - 25% */}
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#facc15"
                  strokeWidth="20"
                  strokeDasharray={`${(25 / 100) * 502.65} 502.65`}
                  strokeDashoffset={`-${(35 / 100) * 502.65}`}
                />
                {/* Creative - 25% */}
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="20"
                  strokeDasharray={`${(25 / 100) * 502.65} 502.65`}
                  strokeDashoffset={`-${((35 + 25) / 100) * 502.65}`}
                />
                {/* Reset - 15% */}
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#a78bfa"
                  strokeWidth="20"
                  strokeDasharray={`${(15 / 100) * 502.65} 502.65`}
                  strokeDashoffset={`-${((35 + 25 + 25) / 100) * 502.65}`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">17</div>
                  <div className="text-sm text-gray-600">breaks</div>
                </div>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-teal-500 rounded-full"></div>
              <span className="text-sm text-gray-600">🧘 Mindfulness</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
              <span className="text-sm text-gray-600">🏃‍♂️ Physical</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span className="text-sm text-gray-600">🎨 Creative</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
              <span className="text-sm text-gray-600">🛋️ Reset</span>
            </div>
          </div>

          <button
            onClick={onOpenOverview}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 px-4 rounded-xl font-medium transition-colors mt-4"
          >
            Show Overview
          </button>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            Quick Stats
          </h3>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Tasks Completed</span>
              <span className="text-xl font-bold text-teal-600">15</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Focus Timers</span>
              <span className="text-xl font-bold text-teal-600">42</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Breaks Taken</span>
              <span className="text-xl font-bold text-orange-500">18</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Current Streak</span>
              <span className="text-xl font-bold text-orange-500 flex items-center gap-1">🔥 5-Day</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Full Focus Stats Component
  const FocusStatsFull = () => {
    const goalHours = focusGoal.minutes / 60
    const maxHours = 10
    const goalsMet = focusData.filter((d) => d.goalMet).length
    const totalGoals = focusData.filter((d) => d.hours > 0).length
    const goalMet = goalsMet >= 3
    const [showFocusGoalDetails, setShowFocusGoalDetails] = useState(false)

    // Get data for selected date
    const selectedDateInfo = dateOptions[selectedDate]
    const selectedDayData = getFocusDataForDate(selectedDate)

    return (
      <div className="space-y-6">
        <GoalFeedback type="focus" goalMet={goalMet} streak="5-Day" />

        {/* Collapsible Focus Goal Overview */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
          <button
            onClick={() => setShowFocusGoalDetails(!showFocusGoalDetails)}
            className="w-full p-4 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <span className="text-sm font-medium text-gray-700">
              {showFocusGoalDetails ? "⬆ Hide Goal Details" : "📊 Show Goal Details"}
            </span>
            <div className={`transform transition-transform duration-200 ${showFocusGoalDetails ? "rotate-180" : ""}`}>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          <div
            className={`transition-all duration-300 ease-in-out ${
              showFocusGoalDetails ? "max-h-96 opacity-100" : "max-h-0 opacity-0 overflow-hidden"
            }`}
          >
            <div className="p-6 pt-0 border-t border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                🎯 Focus Goal Overview
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-sm text-green-600 font-medium mb-1">Your Goal</div>
                  <div className="text-lg font-bold text-green-800">6h per day</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-sm text-green-600 font-medium mb-1">Applied On</div>
                  <div className="text-lg font-bold text-green-800">Mon–Fri</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-sm text-green-600 font-medium mb-1">Goal Met</div>
                  <div className="text-lg font-bold text-green-800 flex gap-1">✅ ✅ ❌ ✅ ❌</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-sm text-green-600 font-medium mb-1">Current Streak</div>
                  <div className="text-lg font-bold text-green-800">🔥 3-Day Streak</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-semibold text-gray-900">Focus Statistics</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <div className="text-3xl font-bold text-gray-900 mb-2">{formatTime(selectedDayData.hours)} focused</div>
              <div className="text-gray-600 mb-6">
                {selectedDateInfo.label === "Today" ? "Today" : selectedDateInfo.fullDate}
              </div>

              <div className="mb-6" style={{ height: "250px" }}>
                <div className="flex items-end justify-between relative px-4 h-full">
                  {/* Y-axis */}
                  <div className="absolute left-0 top-0 bottom-8 w-8 flex flex-col justify-between text-right py-2">
                    {[10, 8, 6, 4, 2, 0].map((hour) => (
                      <span key={hour} className="text-sm text-gray-400">
                        {hour}h
                      </span>
                    ))}
                  </div>

                  {/* Grid lines */}
                  <div className="absolute left-8 right-0 top-0 bottom-8 flex flex-col justify-between py-2">
                    {[10, 8, 6, 4, 2, 0].map((hour) => (
                      <div key={hour} className="h-px bg-gray-200"></div>
                    ))}
                  </div>

                  {/* Goal line */}
                  <div
                    className="absolute left-8 right-0 h-px z-10"
                    style={{
                      bottom: `${8 + ((10 - goalHours) / 10) * 220}px`,
                      backgroundColor: "#468476",
                    }}
                  />

                  {/* Bars */}
                  <div className="absolute left-8 right-0 bottom-8" style={{ height: "220px" }}>
                    <div className="flex items-end justify-between h-full">
                      {focusData.map((data, index) => {
                        // Highlight selected date
                        const isSelectedDate =
                          (selectedDate === 6 && index === 6) || // Today (Sunday)
                          (selectedDate === 5 && index === 5) || // Saturday
                          (selectedDate === 4 && index === 4) || // Friday
                          (selectedDate === 3 && index === 3) || // Thursday
                          (selectedDate === 2 && index === 2) || // Wednesday
                          (selectedDate === 1 && index === 1) || // Tuesday
                          (selectedDate === 0 && index === 0) // Monday (for today if it's Monday)

                        return (
                          <div
                            key={index}
                            className="flex flex-col items-center group relative"
                            style={{ width: "60px" }}
                          >
                            {data.goalMet && data.hours > 0 && (
                              <div
                                className="absolute left-1/2 transform -translate-x-1/2 z-20"
                                style={{ bottom: `${(data.hours / 10) * 220 + 4}px` }}
                              >
                                <div className="w-2 h-2 bg-white rounded-full flex items-center justify-center border border-green-600">
                                  <Check className="w-1 h-1 text-green-600" />
                                </div>
                              </div>
                            )}

                            <div
                              className="w-8 rounded-t-sm transition-all duration-300 group-hover:opacity-80"
                              style={{
                                height: `${Math.max((data.hours / 10) * 220, data.hours > 0 ? 3 : 2)}px`,
                                backgroundColor: isSelectedDate ? "#f97316" : data.hours > 0 ? "#468476" : "#e5e7eb",
                              }}
                            >
                              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                                {formatTime(data.hours)}
                              </div>
                            </div>

                            <span className="text-sm text-gray-500 mt-2">{data.day}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Date Description */}
              <div className="text-center text-sm text-gray-600 mb-4">
                Showing focus statistics for {selectedDateInfo.label === "Today" ? "today" : selectedDateInfo.fullDate}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-green-50 rounded-xl p-4">
                <div className="text-2xl font-bold text-green-800">{selectedDayData.tasks}</div>
                <div className="text-sm text-green-600">Tasks Completed</div>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <div className="text-2xl font-bold text-green-800">{selectedDayData.timers}</div>
                <div className="text-sm text-green-600">Focus Timers</div>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <div className="text-2xl font-bold text-green-800">{selectedDayData.distractions}</div>
                <div className="text-sm text-green-600">Distractions Resisted</div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-md bg-green-100/10 border border-green-400/20 p-3 text-sm text-green-200">
            <div className="font-medium">🎯 Focus Goal</div>
            <div className="text-right">
              <div>Goal: 6h/day</div>
              <div className="text-green-300">✅ Goal Met 4/7 days</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Full Break Stats Component
  const BreakStatsFull = () => {
    const goalHours = breakGoal.minutes / 60
    const maxHours = 4
    const goalsMet = breakData.filter((d) => d.goalMet).length
    const goalMet = goalsMet >= 3
    const [showBreakGoalDetails, setShowBreakGoalDetails] = useState(false)

    // Get data for selected date
    const selectedDateInfo = dateOptions[selectedDate]
    const selectedDayData = getBreakStatsForDate(selectedDate)

    return (
      <div className="space-y-6">
        <GoalFeedback type="break" goalMet={goalMet} streak="3-Day" />

        {/* Collapsible Break Goal Overview */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
          <button
            onClick={() => setShowBreakGoalDetails(!showBreakGoalDetails)}
            className="w-full p-4 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <span className="text-sm font-medium text-gray-700">
              {showBreakGoalDetails ? "⬆ Hide Break Goal" : "📊 Show Break Goal"}
            </span>
            <div className={`transform transition-transform duration-200 ${showBreakGoalDetails ? "rotate-180" : ""}`}>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          <div
            className={`transition-all duration-300 ease-in-out ${
              showBreakGoalDetails ? "max-h-96 opacity-100" : "max-h-0 opacity-0 overflow-hidden"
            }`}
          >
            <div className="p-6 pt-0 border-t border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                🎯 Break Goal Overview
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="text-sm text-orange-600 font-medium mb-1">Your Goal</div>
                  <div className="text-lg font-bold text-orange-800">90 min per day</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="text-sm text-orange-600 font-medium mb-1">Applied On</div>
                  <div className="text-lg font-bold text-orange-800">Mon–Fri</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="text-sm text-orange-600 font-medium mb-1">Goal Met</div>
                  <div className="text-lg font-bold text-orange-800 flex gap-1">✅ ✅ ❌ ✅ ❌</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="text-sm text-orange-600 font-medium mb-1">Current Streak</div>
                  <div className="text-lg font-bold text-orange-800">🌿 3-Day Streak</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-orange-600" />
            <h2 className="text-2xl font-semibold text-gray-900">Break Statistics</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <div className="text-3xl font-bold text-gray-900 mb-2">{formatTime(selectedDayData.hours)} rested</div>
              <div className="text-gray-600 mb-6">
                {selectedDateInfo.label === "Today" ? "Today" : selectedDateInfo.fullDate}
              </div>

              <div className="mb-6" style={{ height: "250px" }}>
                <div className="flex items-end justify-between relative px-4 h-full">
                  {/* Y-axis */}
                  <div className="absolute left-0 top-0 bottom-8 w-8 flex flex-col justify-between text-right py-2">
                    {[4, 3, 2, 1, 0].map((hour) => (
                      <span key={hour} className="text-sm text-gray-400">
                        {hour}h
                      </span>
                    ))}
                  </div>

                  {/* Grid lines */}
                  <div className="absolute left-8 right-0 top-0 bottom-8 flex flex-col justify-between py-2">
                    {[4, 3, 2, 1, 0].map((hour) => (
                      <div key={hour} className="h-px bg-gray-200"></div>
                    ))}
                  </div>

                  {/* Goal line */}
                  <div
                    className="absolute left-8 right-0 h-px z-10"
                    style={{
                      bottom: `${8 + ((4 - goalHours) / 4) * 220}px`,
                      backgroundColor: "#f97316",
                    }}
                  />

                  {/* Bars */}
                  <div className="absolute left-8 right-0 bottom-8" style={{ height: "220px" }}>
                    <div className="flex items-end justify-between h-full">
                      {breakData.map((data, index) => {
                        // Highlight selected date
                        const isSelectedDate =
                          (selectedDate === 6 && index === 6) || // Today (Sunday)
                          (selectedDate === 5 && index === 5) || // Saturday
                          (selectedDate === 4 && index === 4) || // Friday
                          (selectedDate === 3 && index === 3) || // Thursday
                          (selectedDate === 2 && index === 2) || // Wednesday
                          (selectedDate === 1 && index === 1) || // Tuesday
                          (selectedDate === 0 && index === 0) // Monday (for today if it's Monday)

                        return (
                          <div
                            key={index}
                            className="flex flex-col items-center group relative"
                            style={{ width: "60px" }}
                          >
                            {data.goalMet && data.hours > 0 && (
                              <div
                                className="absolute left-1/2 transform -translate-x-1/2 z-20"
                                style={{ bottom: `${(data.hours / 4) * 220 + 4}px` }}
                              >
                                <div className="w-2 h-2 bg-white rounded-full flex items-center justify-center border border-orange-600">
                                  <Check className="w-1 h-1 text-orange-600" />
                                </div>
                              </div>
                            )}

                            <div
                              className="w-8 rounded-t-sm transition-all duration-300 group-hover:opacity-80"
                              style={{
                                height: `${Math.max((data.hours / 4) * 220, data.hours > 0 ? 3 : 2)}px`,
                                backgroundColor: isSelectedDate ? "#14b8a6" : data.hours > 0 ? "#f97316" : "#e5e7eb",
                              }}
                            >
                              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                                {formatTime(data.hours)}
                              </div>
                            </div>

                            <span className="text-sm text-gray-500 mt-2">{data.day}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Date Description */}
              <div className="text-center text-sm text-gray-600 mb-4">
                Showing break statistics for {selectedDateInfo.label === "Today" ? "today" : selectedDateInfo.fullDate}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-orange-50 rounded-xl p-4">
                <div className="text-2xl font-bold text-orange-800">{selectedDayData.breaks}</div>
                <div className="text-sm text-orange-600">🛋️ Breaks Taken</div>
              </div>
              <div className="bg-orange-50 rounded-xl p-4">
                <div className="text-2xl font-bold text-orange-800">{selectedDayData.topType}</div>
                <div className="text-sm text-orange-600">🎨 Top Break Type</div>
              </div>
              <div className="bg-orange-50 rounded-xl p-4">
                <div className="text-2xl font-bold text-orange-800">{selectedDayData.streak}</div>
                <div className="text-sm text-orange-600">🌿 Streak</div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-md bg-orange-100/10 border border-orange-400/20 p-3 text-sm text-orange-200">
            <div className="font-medium">🎯 Break Goal</div>
            <div className="text-right">
              <div>Goal: 90m/day</div>
              <div className="text-orange-300">✅ Goal Met 5/7 days</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Break Types View with Large Donut Chart
  const BreakTypesView = () => {
    const [expandedTypes, setExpandedTypes] = useState(new Set())

    const selectedDayData = getBreakDataForDate(selectedDate)
    const totalBreaks = selectedDayData.breaks.reduce((sum, breakType) => sum + breakType.count, 0)
    const selectedDateInfo = dateOptions[selectedDate]

    // Toggle accordion function
    const toggleBreakType = (breakType: string) => {
      const newExpandedTypes = new Set(expandedTypes)
      if (newExpandedTypes.has(breakType)) {
        newExpandedTypes.delete(breakType)
      } else {
        newExpandedTypes.add(breakType)
      }
      setExpandedTypes(newExpandedTypes)
    }

    // Large donut chart component
    const LargeDonutChart = ({ dayData }: { dayData: any }) => {
      const radius = 120
      const strokeWidth = 30
      const circumference = 2 * Math.PI * radius
      let cumulativePercentage = 0
      const totalBreaks = dayData.breaks.reduce((sum: number, breakType: any) => sum + breakType.count, 0)

      return (
        <div className="relative">
          <svg width="300" height="300" className="transform -rotate-90">
            <circle cx="150" cy="150" r={radius} fill="none" stroke="#f3f4f6" strokeWidth={strokeWidth} />
            {dayData.breaks.map((breakType: any, index: number) => {
              const strokeDasharray = `${(breakType.percentage / 100) * circumference} ${circumference}`
              const strokeDashoffset = (-cumulativePercentage * circumference) / 100
              cumulativePercentage += breakType.percentage

              return (
                <circle
                  key={index}
                  cx="150"
                  cy="150"
                  r={radius}
                  fill="none"
                  stroke={breakType.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 hover:opacity-80"
                  title={`${breakType.count} breaks, ${breakType.percentage}% total`}
                />
              )
            })}
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900">{totalBreaks}</div>
              <div className="text-lg text-gray-600">breaks</div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-semibold text-gray-900">Break Types</h2>
          </div>

          {/* Date Title */}
          <h3 className="text-xl font-semibold text-gray-900 text-center mb-8">
            {selectedDateInfo.label === "Today" ? "Today" : selectedDateInfo.fullDate}
          </h3>

          {/* Main Content - Horizontal Layout */}
          {selectedDayData.breaks.length > 0 ? (
            <div className="flex flex-col lg:flex-row items-start gap-8">
              {/* Left Side - Donut Chart */}
              <div className="flex-shrink-0 flex justify-center lg:justify-start w-full lg:w-auto">
                <LargeDonutChart dayData={selectedDayData} />
              </div>

              {/* Right Side - Break Type Tags/Legend */}
              <div className="flex-1 w-full">
                <div className="grid grid-cols-1 gap-4">
                    {selectedDayData.breaks.map((breakType: any, index: number) => {
                      const typeEntries = selectedDayData.logs.filter((entry: any) => entry.type === breakType.type)
                      const isExpanded = expandedTypes.has(breakType.type)

                      return (
                        <div
                          key={index}
                          className="border border-gray-200 rounded-lg overflow-hidden bg-white hover:border-gray-300 transition-colors"
                        >
                          {/* Clickable Summary Row */}
                          <button
                            onClick={() => toggleBreakType(breakType.type)}
                            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: breakType.color }} />
                              <span className="text-xl">{breakType.icon}</span>
                              <span className="font-medium text-gray-900">{breakType.type}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <div className="font-bold text-gray-900">{breakType.percentage}%</div>
                                <div className="text-sm text-gray-600">
                                  {breakType.count} {breakType.count === 1 ? "break" : "breaks"}
                                </div>
                              </div>
                              <div className="text-gray-400 text-lg font-mono">{isExpanded ? "▾" : "▸"}</div>
                            </div>
                          </button>

                          {/* Expanded Log Content */}
                          <div
                            className={`transition-all duration-300 ease-in-out ${
                              isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0 overflow-hidden"
                            }`}
                          >
                            <div className="px-4 pb-4 border-t border-gray-100">
                              <div className="space-y-3 mt-3">
                                {typeEntries.map((entry: any, entryIndex: number) => (
                                  <div key={entryIndex} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                                    <div className="flex items-start gap-3">
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2">
                                          <h5 className="font-medium text-gray-900">{entry.title}</h5>
                                          <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <span>{entry.time}</span>
                                            <span>•</span>
                                            <span>{entry.duration}</span>
                                          </div>
                                        </div>

                                        {/* Tags */}
                                        <div className="flex flex-wrap gap-1.5">
                                          {entry.tags.slice(0, 3).map((tag: string, tagIndex: number) => (
                                            <span
                                              key={tagIndex}
                                              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-white text-gray-700 border border-gray-300"
                                            >
                                              {tag}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-8xl mb-6">🌱</div>
                <div className="text-xl text-gray-500 mb-2">No breaks recorded</div>
                <div className="text-sm text-gray-400">for {selectedDateInfo.label.toLowerCase()}</div>
              </div>
            )}
        </div>
      </div>
    )
  }

  // Work vs Break Chart (No Goal Lines)
  const WorkVsBreakView = () => {
    const maxHours = 10

    return (
      <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-lg">
        <h2 className="text-2xl font-semibold text-gray-900 mb-8">Work vs Break Time</h2>

        <div className="mb-8" style={{ height: "350px" }}>
          <div className="flex items-end justify-between relative px-4 h-full">
            {/* Y-axis */}
            <div className="absolute left-0 top-0 bottom-8 w-8 flex flex-col justify-between text-right py-2">
              {[10, 8, 6, 4, 2, 0].map((hour) => (
                <span key={hour} className="text-sm text-gray-400">
                  {hour}h
                </span>
              ))}
            </div>

            {/* Grid lines */}
            <div className="absolute left-8 right-0 top-0 bottom-8 flex flex-col justify-between py-2">
              {[10, 8, 6, 4, 2, 0].map((hour) => (
                <div key={hour} className="h-px bg-gray-200"></div>
              ))}
            </div>

            {/* Bars */}
            <div className="absolute left-8 right-0 bottom-8" style={{ height: "300px" }}>
              <div className="flex items-end justify-between h-full">
                {workVsBreakData.map((data, index) => (
                  <div key={index} className="flex flex-col items-center relative group" style={{ width: "80px" }}>
                    {/* Break bar (on top) */}
                    <div
                      className="w-16 transition-all duration-300"
                      style={{
                        height: `${(data.break / 10) * 300}px`,
                        backgroundColor: "#f97316",
                        borderRadius: data.work > 0 ? "0" : "4px 4px 0 0",
                      }}
                    />
                    {/* Work bar (on bottom) */}
                    <div
                      className="w-16 rounded-b-sm transition-all duration-300"
                      style={{
                        height: `${(data.work / 10) * 300}px`,
                        backgroundColor: "#468476",
                      }}
                    />

                    {/* Tooltip */}
                    <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-sm px-3 py-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                      Work: {formatTime(data.work)}
                      <br />
                      Break: {formatTime(data.break)}
                    </div>

                    <span className="text-sm text-gray-500 mt-3">{data.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-green-600 rounded"></div>
            <span className="font-medium text-gray-700">Work Time</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-orange-600 rounded"></div>
            <span className="font-medium text-gray-700">Break Time</span>
          </div>
        </div>
      </div>
    )
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "Overview":
        return <OverviewContent />
      case "Focus Stats":
        return <FocusStatsFull />
      case "Break Stats":
        return <BreakStatsFull />
      case "Break Types":
        return <BreakTypesView />
      case "Work vs Break":
        return <WorkVsBreakView />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-['Poppins']">
      <div className="max-w-7xl mx-auto p-3 sm:p-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">Analytics</h1>

          {/* Tab Navigation */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex bg-white rounded-xl border border-gray-200 p-1 overflow-x-auto min-w-0">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-2 sm:px-3 md:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
                    activeTab === tab
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  <span className="hidden sm:inline">{tab}</span>
                  <span className="sm:hidden">
                    {tab === "Overview" && "Overview"}
                    {tab === "Focus Stats" && "Focus"}
                    {tab === "Break Stats" && "Breaks"}
                    {tab === "Break Types" && "Types"}
                    {tab === "Work vs Break" && "W vs B"}
                  </span>
                </button>
              ))}
            </div>

            {/* Date Dropdown - Show on all tabs except Overview */}
            {activeTab !== "Overview" && <DateDropdown />}
          </div>
        </div>

        {/* Tab Content */}
        <div className="min-h-[600px]">{renderTabContent()}</div>
      </div>
    </div>
  )
}
