"use client"

import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, ChevronDown } from "lucide-react"
import { useState } from "react"

interface AnalyticsProps {
  onBack: () => void
}

type TimeRange = "weekly" | "monthly" | "yearly"
type AnalyticsView = "workVsBreak" | "breakTypes" | "scheduleTimes" | "energyGoals"

// Mock data - in real app this would come from API
const mockWorkBreakData = {
  weekly: {
    Mon: { work: 390, break: 90 }, // in minutes
    Tue: { work: 432, break: 48 },
    Wed: { work: 348, break: 132 },
    Thu: { work: 414, break: 66 },
    Fri: { work: 330, break: 150 },
    Sat: { work: 180, break: 60 },
    Sun: { work: 120, break: 120 },
  },
  monthly: {
    "Week 1": { work: 90, break: 140 },
    "Week 2": { work: 70, break: 120 },
    "Week 3": { work: 80, break: 105 },
    "Week 4": { work: 70, break: 95 },
    "Week 5": { work: 60, break: 90 },
  },
  yearly: {
    Jan: { work: 7200, break: 1200 },
    Feb: { work: 6800, break: 1400 },
    Mar: { work: 7500, break: 1000 },
    Apr: { work: 7000, break: 1300 },
    May: { work: 6500, break: 1600 },
  },
}

const mockBreakTypesData = {
  weekly: {
    Mon: { mindfulness: 40, physical: 30, creative: 20, reset: 10 },
    Tue: { mindfulness: 35, physical: 25, creative: 25, reset: 15 },
    Wed: { mindfulness: 45, physical: 20, creative: 15, reset: 20 },
    Thu: { mindfulness: 30, physical: 35, creative: 20, reset: 15 },
    Fri: { mindfulness: 50, physical: 15, creative: 25, reset: 10 },
    Sat: { mindfulness: 60, physical: 10, creative: 20, reset: 10 },
    Sun: { mindfulness: 55, physical: 15, creative: 20, reset: 10 },
  },
}

export function Analytics({ onBack }: AnalyticsProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("weekly")
  const [currentView, setCurrentView] = useState<AnalyticsView>("workVsBreak")
  const [showTimeDropdown, setShowTimeDropdown] = useState(false)

  const timeRangeOptions = [
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
  ]

  const renderWorkVsBreakChart = () => {
    const data = mockWorkBreakData[timeRange]
    const maxValue = Math.max(...Object.values(data).map((d) => d.work + d.break))

    const formatTime = (minutes: number) => {
      if (timeRange === "yearly") return `${Math.floor(minutes / 60)}h`
      return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
    }

    return (
      <div className="flex flex-col h-full">
        <h3 className="text-lg font-bold text-white mb-2">Work Time vs Break Time</h3>

        <div className="flex-1 relative">
          {/* Y-axis label */}
          <div className="absolute -left-8 top-1/2 -rotate-90 text-sm text-white opacity-70 origin-center font-medium">
            Time (min)
          </div>

          {/* Y-axis values */}
          <div className="absolute left-0 top-0 bottom-12 flex flex-col justify-between text-xs text-white opacity-70 w-8">
            {[maxValue, maxValue * 0.75, maxValue * 0.5, maxValue * 0.25, 0].map((value, i) => (
              <span key={i} className="text-right">
                {Math.round(value)}
              </span>
            ))}
          </div>

          <div className="ml-10 mr-2 h-full relative">
            {/* Y-axis line */}
            <div className="absolute left-0 top-0 bottom-16 w-0.5 bg-white opacity-60"></div>

            {/* X-axis line (0 baseline) */}
            <div className="absolute bottom-16 left-0 right-0 h-0.5 bg-white opacity-60"></div>

            {/* Grid lines */}
            <div className="absolute inset-0 pb-16">
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
                <div
                  key={i}
                  className="absolute w-full border-t border-teal-800 opacity-20"
                  style={{ bottom: `${ratio * 100}%` }}
                />
              ))}
            </div>

            {/* Stacked bars positioned exactly at 0 line */}
            <div className="flex justify-around items-end h-full pt-4 pb-16 ml-4">
              {Object.entries(data).map(([period, values]) => {
                const chartHeight = 200

                // Calculate heights proportional to maxValue
                const breakHeightPx = (values.break / maxValue) * chartHeight
                const workHeightPx = (values.work / maxValue) * chartHeight

                return (
                  <div key={period} className="flex flex-col items-center group cursor-pointer">
                    {/* Stacked bar starting exactly at 0 line */}
                    <div
                      className="relative transition-all duration-200 hover:scale-105"
                      style={{
                        width: "36px",
                        height: `${Math.max(breakHeightPx + workHeightPx, 10)}px`,
                      }}
                    >
                      {/* Break Time (bottom segment - orange) */}
                      <div
                        className="absolute bottom-0 left-0 w-full bg-orange-500 hover:bg-orange-400 transition-colors"
                        style={{
                          height: `${Math.max(breakHeightPx, 2)}px`,
                          borderRadius: workHeightPx > 2 ? "0px 0px 3px 3px" : "3px",
                        }}
                      >
                        {/* Hover tooltip for break time */}
                        <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-20">
                          Break: {formatTime(values.break)}
                        </div>
                      </div>

                      {/* Work Time (top segment - teal) */}
                      <div
                        className="absolute w-full hover:bg-teal-300 transition-colors"
                        style={{
                          height: `${Math.max(workHeightPx, 2)}px`,
                          bottom: `${breakHeightPx}px`,
                          backgroundColor: "#14B8A6",
                          borderRadius: breakHeightPx > 2 ? "3px 3px 0px 0px" : "3px",
                        }}
                      >
                        {/* Hover tooltip for work time */}
                        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-20">
                          Work: {formatTime(values.work)}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Week labels below X-axis */}
            <div
              className="absolute bottom-0 left-0 right-0 flex justify-around"
              style={{ paddingLeft: "16px", top: "calc(100% - 16px)" }}
            >
              {Object.keys(data).map((period) => (
                <span key={period} className="text-sm text-white font-medium">
                  {period}
                </span>
              ))}
            </div>

            {/* X-axis label */}
            <div className="absolute bottom-0 left-0 right-0 text-center" style={{ top: "calc(100% + 20px)" }}>
              <span className="text-sm text-white opacity-70 font-medium">
                {timeRange === "weekly" ? "Days" : timeRange === "monthly" ? "Weeks" : "Months"}
              </span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex justify-center space-x-6 mt-2 pb-2">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-teal-400 rounded"></div>
            <span className="text-sm text-white font-medium">Work Time</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-400 rounded"></div>
            <span className="text-sm text-white font-medium">Break Time</span>
          </div>
        </div>
      </div>
    )
  }

  const renderBreakTypesChart = () => {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    const data = mockBreakTypesData.weekly

    return (
      <div className="space-y-3">
        <h3 className="text-xl font-semibold text-white">Break Types Distribution</h3>
        <div className="grid grid-cols-3 gap-3">
          {days.map((day) => {
            const dayKey = day.substring(0, 3) as keyof typeof data
            const dayData = data[dayKey] || { mindfulness: 25, physical: 35, creative: 25, reset: 15 }

            return (
              <div key={day} className="text-center">
                <h4 className="text-sm font-medium text-white mb-2">{day}</h4>
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">Chart</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-teal-400"></div>
            <span className="text-white text-sm">Mindfulness</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span className="text-white text-sm">Physical</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-white text-sm">Creative</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-gray-500"></div>
            <span className="text-white text-sm">Reset</span>
          </div>
        </div>
      </div>
    )
  }

  const renderScheduleTimesChart = () => {
    return (
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-white">User Work Schedule: Start and End Times</h3>
        <div className="relative h-80 bg-teal-900 bg-opacity-20 rounded p-3">
          <div className="flex items-center justify-center h-full">
            <div className="text-white text-center">
              <div className="text-4xl mb-4">📊</div>
              <p>Schedule visualization for {timeRange} view</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderEnergyGoalsChart = () => {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-teal-300 mb-4">
          {timeRange === "weekly" ? "WEEKLY" : timeRange === "monthly" ? "MONTHLY" : "YEARLY"} ENERGY LEVEL TRACKING
        </h3>

        {/* Chart container */}
        <div className="relative h-80 bg-slate-900/20 rounded-lg p-4">
          <div className="flex items-center justify-center h-full">
            <div className="text-white text-center">
              <div className="text-4xl mb-4">⚡</div>
              <p>Energy tracking for {timeRange} view</p>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-cyan-400 rounded"></div>
            <span className="text-cyan-300 font-medium">HIGH (7-10)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-orange-500 rounded"></div>
            <span className="text-orange-300 font-medium">MEDIUM (5-6)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-red-300 font-medium">LOW (1-4)</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900">
      <div className="w-[1040px] h-[600px] flex flex-col text-white bg-gradient-to-b from-slate-900 via-teal-900 to-slate-900 relative overflow-hidden rounded-2xl shadow-2xl">
        {/* Space background with stars */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Twinkling stars */}
          {Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-0.5 h-0.5 bg-white rounded-full"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{
                duration: 2 + Math.random() * 2,
                repeat: Number.POSITIVE_INFINITY,
                delay: Math.random() * 2,
              }}
            />
          ))}

          {/* Background nebula clouds */}
          <div className="absolute top-20 left-20 w-32 h-16 bg-teal-500 rounded-full opacity-10 blur-xl" />
          <div className="absolute bottom-32 right-24 w-40 h-20 bg-purple-500 rounded-full opacity-10 blur-xl" />
          <div className="absolute top-40 right-40 w-24 h-12 bg-blue-500 rounded-full opacity-10 blur-xl" />
        </div>

        {/* Header */}
        <div className="relative z-20 flex items-center justify-between p-3 border-b border-teal-700 bg-teal-900/30 backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <button onClick={onBack} className="p-1 hover:bg-teal-700 rounded">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-lg font-bold">Analytics Overview</h1>
          </div>

          {/* Time Range Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowTimeDropdown(!showTimeDropdown)}
              className="flex items-center space-x-1 bg-teal-700 hover:bg-teal-600 px-2 py-1.5 rounded-lg text-sm"
            >
              <span className="font-medium">{timeRangeOptions.find((opt) => opt.value === timeRange)?.label}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            <AnimatePresence>
              {showTimeDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full right-0 mt-1 bg-teal-800 border border-teal-600 rounded-lg shadow-lg z-50"
                >
                  {timeRangeOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setTimeRange(option.value as TimeRange)
                        setShowTimeDropdown(false)
                      }}
                      className="block w-full text-left px-3 py-1.5 hover:bg-teal-700 first:rounded-t-lg last:rounded-b-lg text-sm"
                    >
                      {option.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="relative z-20 flex border-b border-teal-700 bg-teal-800 bg-opacity-50 backdrop-blur-sm">
          {[
            { id: "workVsBreak", label: "Work vs Break" },
            { id: "breakTypes", label: "Break Types" },
            { id: "scheduleTimes", label: "Schedule Times" },
            { id: "energyGoals", label: "Energy Goals" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id as AnalyticsView)}
              className={`flex-1 py-2 px-1 text-xs font-medium border-b-2 transition-colors ${
                currentView === tab.id
                  ? "border-orange-400 text-orange-400"
                  : "border-transparent text-white opacity-70 hover:opacity-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="relative z-10 flex-1 p-3 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {currentView === "workVsBreak" && renderWorkVsBreakChart()}
              {currentView === "breakTypes" && renderBreakTypesChart()}
              {currentView === "scheduleTimes" && renderScheduleTimesChart()}
              {currentView === "energyGoals" && renderEnergyGoalsChart()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
