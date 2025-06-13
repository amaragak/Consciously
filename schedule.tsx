"use client"

import { motion } from "framer-motion"
import { Settings, X } from "lucide-react"
import { useState, useRef } from "react"

interface ScheduleProps {
  onBack: () => void
  onShowBreaksLibrary?: () => void
  onShowAmbientSounds?: () => void
  onShowAnalytics?: () => void
}

const scheduleItems = [
  {
    time: "9:00 - 9:25",
    title: "Focus Time",
    type: "working",
    badge: "WORKING ZONE",
  },
  {
    time: "9:25 - 10:45",
    title: "Mindful Breathing",
    subtitle: "Refresher",
    type: "refresher",
    badge: "REFRESHER",
  },
  {
    time: "9:45 - 10:50",
    title: "Focus Time",
    type: "working",
    badge: "WORKING ZONE",
  },
  {
    time: "10:50 - 11:20",
    title: "Yoga energy",
    subtitle: "Long break",
    type: "long-break",
    badge: "LONG BREAK",
  },
  {
    time: "10:30 - 11:30",
    title: "Break Zone",
    type: "working",
    badge: "WORKING ZONE",
  },
]

export function Schedule({ onBack, onShowBreaksLibrary, onShowAmbientSounds, onShowAnalytics }: ScheduleProps) {
  const [startTime, setStartTime] = useState("09:00")
  const [endTime, setEndTime] = useState("18:00")
  const [scheduleMode, setScheduleMode] = useState<"planned" | "emergent">("planned")
  const [emergentHours, setEmergentHours] = useState("2")
  const [filterMode, setFilterMode] = useState<"all" | "breaks" | "work">("all")
  const [scheduleName, setScheduleName] = useState("")
  const [showSettings, setShowSettings] = useState(false)
  const [breakZones, setBreakZones] = useState([
    { id: 1, name: "Lunch Break", startTime: "13:00", endTime: "14:00", color: "bg-yellow-100" },
    { id: 2, name: "Coffee Break", startTime: "15:30", endTime: "15:45", color: "bg-orange-100" },
  ])
  const [showAddBreakZone, setShowAddBreakZone] = useState(false)
  const [newBreakZone, setNewBreakZone] = useState({ name: "", startTime: "", endTime: "", color: "bg-yellow-100" })
  const scrollRef = useRef<HTMLDivElement>(null)

  // Generate timeline points based on break schedule logic
  const generateTimelinePoints = () => {
    const startHour = Number.parseInt(startTime.split(":")[0])
    const startMinute = Number.parseInt(startTime.split(":")[1])
    const endHour = Number.parseInt(endTime.split(":")[0])
    const endMinute = Number.parseInt(endTime.split(":")[1])

    const startMinutes = startHour * 60 + startMinute
    const endMinutes = endHour * 60 + endMinute
    const totalMinutes = endMinutes - startMinutes

    // Convert break zones to minutes
    const breakZoneRanges = breakZones.map((zone) => {
      const startHour = Number.parseInt(zone.startTime.split(":")[0])
      const startMinute = Number.parseInt(zone.startTime.split(":")[1])
      const endHour = Number.parseInt(zone.endTime.split(":")[0])
      const endMinute = Number.parseInt(zone.endTime.split(":")[1])
      return {
        ...zone,
        startMinutes: startHour * 60 + startMinute,
        endMinutes: endHour * 60 + endMinute,
      }
    })

    const points = []
    let currentMinutes = startMinutes
    let breakCounter = 0

    // Add start point
    points.push({
      time: currentMinutes,
      type: "start",
      color: "bg-teal-500",
    })

    // Add break zone points
    breakZoneRanges.forEach((zone) => {
      if (zone.startMinutes >= startMinutes && zone.startMinutes <= endMinutes) {
        points.push({
          time: zone.startMinutes,
          type: "break-zone-start",
          color: zone.color,
          name: zone.name,
        })
      }

      if (zone.endMinutes >= startMinutes && zone.endMinutes <= endMinutes) {
        points.push({
          time: zone.endMinutes,
          type: "break-zone-end",
          color: zone.color,
          name: zone.name,
        })
      }
    })

    while (currentMinutes < endMinutes - 30) {
      // Check if we're in any break zone - skip break scheduling during break zones
      const isInBreakZone = breakZoneRanges.some(
        (zone) => currentMinutes >= zone.startMinutes && currentMinutes <= zone.endMinutes,
      )

      if (isInBreakZone) {
        currentMinutes += 15 // Skip during break zones
        continue
      }

      // Add break every 30 minutes (refresher) or 60 minutes (long break)
      if (breakCounter % 2 === 0) {
        // Refresher break (every 30 minutes)
        currentMinutes += 30
        const isInBreakZoneAtBreakTime = breakZoneRanges.some(
          (zone) => currentMinutes >= zone.startMinutes && currentMinutes <= zone.endMinutes,
        )
        if (currentMinutes < endMinutes && !isInBreakZoneAtBreakTime) {
          points.push({
            time: currentMinutes,
            type: "refresher",
            color: "bg-orange-400",
          })
        }
      } else {
        // Long break (every 60 minutes from last break)
        currentMinutes += 30 // Additional 30 minutes to make it 60 total
        const isInBreakZoneAtBreakTime = breakZoneRanges.some(
          (zone) => currentMinutes >= zone.startMinutes && currentMinutes <= zone.endMinutes,
        )
        if (currentMinutes < endMinutes && !isInBreakZoneAtBreakTime) {
          points.push({
            time: currentMinutes,
            type: "long",
            color: "bg-purple-400",
          })
        }
      }
      breakCounter++
    }

    // Add end point
    points.push({
      time: endMinutes,
      type: "end",
      color: "bg-teal-500",
    })

    // Sort points by time
    return points.sort((a, b) => a.time - b.time)
  }

  const timelinePoints = generateTimelinePoints()

  // Generate schedule blocks from timeline with buffer times
  const generateScheduleBlocks = () => {
    const startHour = Number.parseInt(startTime.split(":")[0])
    const startMinute = Number.parseInt(startTime.split(":")[1])
    const endHour = Number.parseInt(endTime.split(":")[0])
    const endMinute = Number.parseInt(endTime.split(":")[1])

    const startMinutes = startHour * 60 + startMinute
    const endMinutes = endHour * 60 + endMinute

    const rawBlocks = []
    let currentMinutes = startMinutes
    let blockCounter = 1

    // Convert break zones to minutes for easier comparison
    const breakZoneRanges = breakZones.map((zone) => {
      const startHour = Number.parseInt(zone.startTime.split(":")[0])
      const startMinute = Number.parseInt(zone.startTime.split(":")[1])
      const endHour = Number.parseInt(zone.endTime.split(":")[0])
      const endMinute = Number.parseInt(zone.endTime.split(":")[1])
      return {
        ...zone,
        startMinutes: startHour * 60 + startMinute,
        endMinutes: endHour * 60 + endMinute,
      }
    })

    // Generate schedule following proper flow pattern
    let cycleCount = 0

    while (currentMinutes < endMinutes) {
      const timeStr = `${Math.floor(currentMinutes / 60)
        .toString()
        .padStart(2, "0")}:${(currentMinutes % 60).toString().padStart(2, "0")}`

      // Check if current time is within any break zone
      const currentBreakZone = breakZoneRanges.find(
        (zone) => currentMinutes >= zone.startMinutes && currentMinutes < zone.endMinutes,
      )

      if (currentBreakZone) {
        // Add break zone block
        const duration = Math.min(60, currentBreakZone.endMinutes - currentMinutes)
        const endTime = currentMinutes + duration
        const endTimeStr = `${Math.floor(endTime / 60)
          .toString()
          .padStart(2, "0")}:${(endTime % 60).toString().padStart(2, "0")}`

        rawBlocks.push({
          time: `${timeStr} - ${endTimeStr}`,
          title: currentBreakZone.name,
          type: "break-zone",
          activityType: "break-zone",
          badge: "BREAK ZONE",
          bgColor: "bg-orange-200 border-orange-300",
          borderColor: "border-orange-300",
          titleColor: "text-orange-900",
          subtitleColor: "text-orange-700",
          timeColor: "text-orange-800",
          badgeBg: "bg-orange-300 rounded-full px-2 py-1",
          badgeText: "text-orange-900 font-bold",
          hasIndicator: false,
          duration,
        })

        currentMinutes += duration
      } else {
        // Follow the proper cycle pattern: Work → Buffer → Break → Essential Pause
        const cyclePosition = cycleCount % 4 // 4-step cycle

        if (cyclePosition === 0) {
          // Step 1: Work Zone (Deep Focus first, then Focus Time)
          let workType, workDuration, bgColor, badgeText

          if (cycleCount === 0) {
            // First work session: Deep Focus
            workType = "Deep Focus"
            workDuration = Math.min(75, endMinutes - currentMinutes)
            bgColor = "bg-teal-700 border-teal-800"
            badgeText = "DEEP FOCUS"
          } else {
            // Regular work sessions: Focus Time
            workType = "Focus Time"
            workDuration = Math.min(25, endMinutes - currentMinutes)
            bgColor = "bg-teal-600 border-teal-700"
            badgeText = "WORKING ZONE"
          }

          if (workDuration >= 5) {
            const endTime = currentMinutes + workDuration
            const endTimeStr = `${Math.floor(endTime / 60)
              .toString()
              .padStart(2, "0")}:${(endTime % 60).toString().padStart(2, "0")}`

            rawBlocks.push({
              time: `${timeStr} - ${endTimeStr}`,
              title: workType,
              type: "focus",
              activityType: "work",
              badge: badgeText,
              bgColor: bgColor,
              borderColor: bgColor.replace("bg-", "border-"),
              titleColor: "text-white",
              subtitleColor: "text-teal-100",
              timeColor: "text-teal-100",
              badgeBg: "bg-teal-700 rounded-full px-2 py-1",
              badgeText: "text-white font-bold",
              hasIndicator: true,
              duration: workDuration,
              workZoneType: workType,
            })

            currentMinutes += workDuration
          }
        } else if (cyclePosition === 1) {
          // Step 2: Buffer Time (2 minutes before break)
          const duration = Math.min(2, endMinutes - currentMinutes)
          if (duration >= 1) {
            const endTime = currentMinutes + duration
            const endTimeStr = `${Math.floor(endTime / 60)
              .toString()
              .padStart(2, "0")}:${(endTime % 60).toString().padStart(2, "0")}`

            rawBlocks.push({
              time: `${timeStr} - ${endTimeStr}`,
              title: "Buffer Time",
              subtitle: "Transition period",
              type: "buffer",
              activityType: "buffer",
              badge: "PREP",
              bgColor: "bg-gray-400 border-gray-500",
              borderColor: "border-gray-500",
              titleColor: "text-white",
              subtitleColor: "text-gray-200",
              timeColor: "text-gray-200",
              badgeBg: "bg-gray-500 rounded-full px-2 py-1",
              badgeText: "text-white font-bold",
              hasIndicator: false,
              duration,
            })

            currentMinutes += duration
          }
        } else if (cyclePosition === 2) {
          // Step 3: Break (Refresher or Long Break alternating)
          const isLongBreakCycle = Math.floor(cycleCount / 4) % 2 === 1

          if (isLongBreakCycle) {
            // Long break (15 min)
            const duration = Math.min(15, endMinutes - currentMinutes)
            if (duration >= 5) {
              const endTime = currentMinutes + duration
              const endTimeStr = `${Math.floor(endTime / 60)
                .toString()
                .padStart(2, "0")}:${(endTime % 60).toString().padStart(2, "0")}`

              rawBlocks.push({
                time: `${timeStr} - ${endTimeStr}`,
                title: "Movement Break",
                subtitle: "Long Break",
                type: "break",
                activityType: "long-break",
                badge: "LONG BREAK",
                bgColor: "bg-purple-200 border-purple-300",
                borderColor: "border-purple-300",
                titleColor: "text-purple-900",
                subtitleColor: "text-purple-700",
                timeColor: "text-purple-800",
                badgeBg: "bg-purple-300 rounded-full px-2 py-1",
                badgeText: "text-purple-900 font-bold",
                hasIndicator: true,
                duration,
              })

              currentMinutes += duration
            }
          } else {
            // Refresher break (5 min)
            const duration = Math.min(5, endMinutes - currentMinutes)
            if (duration >= 2) {
              const endTime = currentMinutes + duration
              const endTimeStr = `${Math.floor(endTime / 60)
                .toString()
                .padStart(2, "0")}:${(endTime % 60).toString().padStart(2, "0")}`

              rawBlocks.push({
                time: `${timeStr} - ${endTimeStr}`,
                title: "Mindful Breathing",
                subtitle: "Refresher",
                type: "break",
                activityType: "refresher",
                badge: "REFRESHER",
                bgColor: "bg-amber-100 border-amber-300",
                borderColor: "border-amber-300",
                titleColor: "text-amber-900",
                subtitleColor: "text-amber-700",
                timeColor: "text-amber-800",
                badgeBg: "bg-amber-200 rounded-full px-2 py-1",
                badgeText: "text-amber-900 font-bold",
                hasIndicator: true,
                duration,
              })

              currentMinutes += duration
            }
          }
        } else if (cyclePosition === 3) {
          // Step 4: Essential Pause (2-3 minutes after break)
          const duration = Math.min(2, endMinutes - currentMinutes)
          if (duration >= 1) {
            const endTime = currentMinutes + duration
            const endTimeStr = `${Math.floor(endTime / 60)
              .toString()
              .padStart(2, "0")}:${(endTime % 60).toString().padStart(2, "0")}`

            rawBlocks.push({
              time: `${timeStr} - ${endTimeStr}`,
              title: "Essential Pause",
              subtitle: "Hydrate · Breathe · Reset",
              type: "buffer",
              activityType: "buffer",
              badge: "ESSENTIAL",
              bgColor: "bg-[#ccebe6] border-[#9ed4c9]",
              borderColor: "border-[#9ed4c9]",
              titleColor: "text-teal-800",
              subtitleColor: "text-teal-700",
              timeColor: "text-teal-700",
              badgeBg: "bg-teal-600 rounded-full px-2 py-1",
              badgeText: "text-white font-bold",
              hasIndicator: false,
              duration,
              isEssential: true,
            })

            currentMinutes += duration
          }
        }

        cycleCount++
      }

      blockCounter++

      // Safety break to prevent infinite loops
      if (blockCounter > 50) break
    }

    // Helper functions
    const shouldAddBuffer = (currentBlock, nextBlock) => {
      const breakToWork =
        ["refresher", "long-break", "break-zone"].includes(currentBlock.activityType) &&
        nextBlock.activityType === "work"
      const breakToBreak =
        ["refresher", "long-break"].includes(currentBlock.activityType) &&
        ["refresher", "long-break"].includes(nextBlock.activityType)
      const workTransition =
        currentBlock.activityType === "work" &&
        nextBlock.activityType === "work" &&
        currentBlock.title !== nextBlock.title

      return breakToWork || breakToBreak || workTransition
    }

    const isEssentialPauseSlot = (currentBlock, nextBlock, duration) => {
      // Only allow for break-to-work transitions
      const isBreakToWork =
        ["refresher", "long-break"].includes(currentBlock.activityType) && nextBlock.activityType === "work"

      // Avoid if user is already coming out of a break zone or custom break
      const isAfterCustomZone = currentBlock.activityType === "break-zone"

      // Only upgrade 2-3 minute buffers
      const isCorrectDuration = duration >= 2 && duration <= 3

      return isBreakToWork && !isAfterCustomZone && isCorrectDuration
    }

    const getBufferDuration = (fromActivity, toActivity) => {
      if (fromActivity === "refresher" && toActivity === "work") return 2
      if (fromActivity === "long-break" && toActivity === "work") return 3
      if (fromActivity === "break-zone" && toActivity === "work") return 3
      if (["refresher", "long-break"].includes(fromActivity) && ["refresher", "long-break"].includes(toActivity))
        return 1
      if (fromActivity === "work" && toActivity === "work") return 2
      return 2 // Default
    }

    const timeStringToMinutes = (timeStr) => {
      const [hours, minutes] = timeStr.split(":").map(Number)
      return hours * 60 + minutes
    }

    const minutesToTimeString = (minutes) => {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`
    }

    // Add buffer times between appropriate transitions
    const addBufferTimes = (blocks) => {
      const bufferedBlocks = []

      for (let i = 0; i < blocks.length; i++) {
        const currentBlock = blocks[i]
        const nextBlock = blocks[i + 1]

        // Add the current block
        bufferedBlocks.push(currentBlock)

        // Determine if buffer is needed
        if (nextBlock && shouldAddBuffer(currentBlock, nextBlock)) {
          const bufferDuration = getBufferDuration(currentBlock.activityType, nextBlock.activityType)
          const bufferStartMinutes = currentBlock.time.split(" - ")[1]
          const [hours, minutes] = bufferStartMinutes.split(":").map(Number)
          const bufferStart = hours * 60 + minutes
          const bufferEnd = bufferStart + bufferDuration

          const formatTime = (mins) => {
            const h = Math.floor(mins / 60)
            const m = mins % 60
            return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
          }

          const bufferStartStr = formatTime(bufferStart)
          const bufferEndStr = formatTime(bufferEnd)

          // Check if this should be an Essential Pause
          const isEssentialEligible = isEssentialPauseSlot(currentBlock, nextBlock, bufferDuration)

          const bufferTitle = isEssentialEligible ? "Essential Pause" : "Buffer Time"
          const subtitle = isEssentialEligible ? "Hydrate · Breathe · Reset" : "Transition period"
          const badge = isEssentialEligible ? "ESSENTIAL" : "PREP"

          // Different styling for Essential Pause
          const bgColor = isEssentialEligible ? "bg-[#ccebe6] border-[#9ed4c9]" : "bg-gray-400 border-gray-500"
          const textColors = isEssentialEligible
            ? {
                titleColor: "text-teal-800",
                subtitleColor: "text-teal-700",
                timeColor: "text-teal-700",
                badgeBg: "bg-teal-600 rounded-full px-2 py-1",
                badgeText: "text-white font-bold",
              }
            : {
                titleColor: "text-white",
                subtitleColor: "text-gray-200",
                timeColor: "text-gray-200",
                badgeBg: "bg-gray-500 rounded-full px-2 py-1",
                badgeText: "text-white font-bold",
              }

          bufferedBlocks.push({
            time: `${bufferStartStr} - ${bufferEndStr}`,
            title: bufferTitle,
            subtitle: subtitle,
            type: "buffer",
            activityType: "buffer",
            badge: badge,
            bgColor: bgColor,
            borderColor: isEssentialEligible ? "border-[#9ed4c9]" : "border-gray-500",
            ...textColors,
            hasIndicator: false,
            duration: bufferDuration,
            isEssential: isEssentialEligible,
          })

          // Update next block's start time
          if (nextBlock) {
            const nextStartMinutes = bufferEnd
            const nextEndMinutes = nextStartMinutes + nextBlock.duration
            nextBlock.time = `${formatTime(nextStartMinutes)} - ${formatTime(nextEndMinutes)}`
          }
        }
      }

      return bufferedBlocks
    }

    return addBufferTimes(rawBlocks)
  }

  const scheduleData = generateScheduleBlocks()

  // Helper function to format time from minutes
  const formatTimeFromMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`
  }

  // Get break info for tooltip
  const getBreakInfo = (point: any) => {
    const time = formatTimeFromMinutes(point.time)
    switch (point.type) {
      case "start":
        return { title: "Work Day Start", description: time }
      case "end":
        return { title: "Work Day End", description: time }
      case "refresher":
        return { title: "Refresher Break", description: `${time} • 5-10 minutes` }
      case "long":
        return { title: "Long Break", description: `${time} • 15-30 minutes` }
      case "meal-start":
        return { title: "Meal Break Start", description: `${time} • Lunch begins` }
      case "meal-end":
        return { title: "Meal Break End", description: `${time} • Lunch ends` }
      default:
        return { title: "Break", description: time }
    }
  }

  // Generate timeline markers based on actual schedule blocks (excluding buffer times)
  const generateTimeline = () => {
    const timeline = []

    // Create timeline markers for each schedule block, but skip buffer times
    scheduleData.forEach((block) => {
      // Skip buffer times from timeline - only show in cards
      if (block.activityType === "buffer") return

      const startTime = block.time.split(" - ")[0]
      const [hours, minutes] = startTime.split(":").map(Number)
      const timeInMinutes = hours * 60 + minutes

      let color = "bg-gray-400" // Default
      let type = "other"

      // Set color and type based on block activity
      if (block.activityType === "work") {
        color =
          block.workZoneType === "Deep Focus"
            ? "bg-teal-600"
            : block.workZoneType === "Wind-down"
              ? "bg-teal-400"
              : "bg-teal-500"
        type = "work"
      } else if (block.activityType === "refresher") {
        color = "bg-orange-400"
        type = "refresher"
      } else if (block.activityType === "long-break") {
        color = "bg-purple-400"
        type = "long"
      } else if (block.activityType === "break-zone") {
        color = "bg-blue-400"
        type = "break-zone"
      }

      timeline.push({
        time: timeInMinutes,
        color,
        type,
        title: block.title,
        workZoneType: block.workZoneType,
        isEssential: block.isEssential || false,
      })
    })

    return timeline
  }

  const timeline = generateTimeline()

  return (
    <div className="h-full flex flex-col bg-slate-900 overflow-y-auto">
      {/* Space background with stars */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative z-10 p-6 md:p-8 min-h-0">
        {/* Header */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-semibold text-white mb-2">Calendar & Scheduling</h1>
          <p className="text-slate-300 text-sm">Plan your perfect work-break balance</p>
        </motion.div>

        {/* Two Cards Side by Side */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <div className="grid grid-cols-2 gap-6">
            {/* How do you want to work today? Card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-bold text-white">How do you want to work today?</h2>
                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Settings className="w-4 h-4 text-teal-300" />
                  </button>
                </div>
              </div>

              {/* Planned/Emergent Tabs - Full Width */}
              <div className="flex bg-slate-800/60 rounded-lg p-1 mb-4">
                <button
                  onClick={() => setScheduleMode("planned")}
                  className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                    scheduleMode === "planned" ? "bg-teal-600 text-white" : "text-teal-300 hover:bg-slate-700/60"
                  }`}
                >
                  Planned
                </button>
                <button
                  onClick={() => setScheduleMode("emergent")}
                  className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                    scheduleMode === "emergent" ? "bg-teal-600 text-white" : "text-teal-300 hover:bg-slate-700/60"
                  }`}
                >
                  Emergent
                </button>
              </div>

              {/* Time Range - Changes based on mode */}
              {scheduleMode === "planned" ? (
                <div className="bg-slate-800/40 rounded-lg p-4 flex items-center justify-center">
                  <div className="flex items-center space-x-3">
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="text-lg font-bold text-white bg-transparent border border-slate-600 rounded px-2 py-1 outline-none focus:border-teal-400"
                    />
                    <span className="text-teal-300 text-xl font-bold">→</span>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="text-lg font-bold text-white bg-transparent border border-slate-600 rounded px-2 py-1 outline-none focus:border-teal-400"
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-slate-800/40 rounded-lg p-4">
                  <div className="flex items-center justify-center space-x-3">
                    <span className="text-white font-medium text-sm">Available hours:</span>
                    <select
                      value={emergentHours}
                      onChange={(e) => setEmergentHours(e.target.value)}
                      className="border border-slate-600 rounded-md px-3 py-1 text-white font-medium bg-slate-700 text-sm"
                    >
                      <option value="1">1 hour</option>
                      <option value="2">2 hours</option>
                      <option value="3">3 hours</option>
                      <option value="4">4 hours</option>
                      <option value="6">6 hours</option>
                      <option value="8">8 hours</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Today's Focus Plan Card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
              <h2 className="text-lg font-bold text-white mb-4">Schedule Focus Plan</h2>

              <div className="flex items-start justify-between">
                {/* Left side - Work and Break stats */}
                <div className="flex flex-col space-y-3 text-base">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-teal-500 rounded-full"></div>
                    <span className="text-white font-medium">Work: 8h 25m</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-orange-400 rounded-full"></div>
                    <span className="text-white font-medium">Breaks: 35m</span>
                  </div>
                </div>

                {/* Right side - Schedule name and save button */}
                <div className="flex flex-col space-y-3">
                  <input
                    type="text"
                    value={scheduleName}
                    onChange={(e) => setScheduleName(e.target.value)}
                    placeholder="Schedule name"
                    className="px-3 py-2 border border-slate-600 rounded-lg text-sm w-32 bg-slate-800/60 text-white placeholder-slate-400"
                  />
                  <button
                    onClick={() => console.log("Saving schedule:", scheduleName)}
                    className="px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    {scheduleMode === "emergent" ? "Start" : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Timeline Visualization */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="mb-6"
        >
          <div className="relative px-4 py-4">
            {/* Timeline Points Container */}
            <div className="relative h-6 flex items-center">
              {/* Base Timeline Line */}
              <div
                className="absolute left-0 right-0 h-1 bg-teal-600 rounded-full"
                style={{ top: "50%", transform: "translateY(-50%)" }}
              ></div>

              {/* Break zone line segments */}
              {breakZones.map((zone, index) => {
                const startMinutes =
                  Number.parseInt(startTime.split(":")[0]) * 60 + Number.parseInt(startTime.split(":")[1])
                const endMinutes = Number.parseInt(endTime.split(":")[0]) * 60 + Number.parseInt(endTime.split(":")[1])
                const totalMinutes = endMinutes - startMinutes
                const zoneStartMinutes =
                  Number.parseInt(zone.startTime.split(":")[0]) * 60 + Number.parseInt(zone.startTime.split(":")[1])
                const zoneEndMinutes =
                  Number.parseInt(zone.endTime.split(":")[0]) * 60 + Number.parseInt(zone.endTime.split(":")[1])
                const zoneStartPosition = ((zoneStartMinutes - startMinutes) / totalMinutes) * 100
                const zoneEndPosition = ((zoneEndMinutes - startMinutes) / totalMinutes) * 100

                if (zoneStartPosition >= 0 && zoneEndPosition <= 100) {
                  return (
                    <div
                      key={index}
                      className={`absolute h-1 rounded-full ${zone.color}`}
                      style={{
                        left: `${zoneStartPosition}%`,
                        width: `${zoneEndPosition - zoneStartPosition}%`,
                        top: "50%",
                        transform: "translateY(-50%)",
                      }}
                    />
                  )
                }
                return null
              })}

              {/* Essential Pause Markers */}
              {scheduleData
                .filter((block) => block.isEssential)
                .map((essentialBlock, index) => {
                  const startMinutes =
                    Number.parseInt(startTime.split(":")[0]) * 60 + Number.parseInt(startTime.split(":")[1])
                  const endMinutes =
                    Number.parseInt(endTime.split(":")[0]) * 60 + Number.parseInt(endTime.split(":")[1])
                  const totalMinutes = endMinutes - startMinutes
                  const blockStartTime = essentialBlock.time.split(" - ")[0]
                  const [hours, minutes] = blockStartTime.split(":").map(Number)
                  const blockStartMinutes = hours * 60 + minutes
                  const position = ((blockStartMinutes - startMinutes) / totalMinutes) * 100

                  if (position >= 0 && position <= 100) {
                    return (
                      <div
                        key={`essential-${index}`}
                        className="absolute group"
                        style={{
                          left: `${Math.max(2.5, Math.min(97.5, position))}%`,
                          top: "50%",
                          transform: "translate(-50%, -50%)",
                        }}
                      >
                        {/* Small Essential Pause marker */}
                        <div className="w-3 h-3 bg-[#ccebe6] border-2 border-teal-600 rounded-full cursor-pointer hover:scale-125 transition-transform duration-200 shadow-sm">
                          {/* Inner dot */}
                          <div className="w-1 h-1 bg-teal-600 rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                        </div>

                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                          <div className="bg-[#ccebe6] text-teal-800 px-3 py-2 rounded-lg text-sm whitespace-nowrap shadow-lg border border-[#9ed4c9]">
                            <div className="flex items-center gap-2 font-semibold">
                              <svg viewBox="0 0 24 24" className="w-3 h-3">
                                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
                                <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                <circle cx="12" cy="12" r="2" fill="currentColor" />
                              </svg>
                              Essential Pause
                            </div>
                            <div className="text-xs text-teal-700">
                              {essentialBlock.time} • Hydrate · Breathe · Reset
                            </div>
                            {/* Tooltip arrow */}
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-[#ccebe6]"></div>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  return null
                })}

              {/* Timeline Points */}
              {timeline.map((point, index) => {
                const startMinutes =
                  Number.parseInt(startTime.split(":")[0]) * 60 + Number.parseInt(startTime.split(":")[1])
                const endMinutes = Number.parseInt(endTime.split(":")[0]) * 60 + Number.parseInt(endTime.split(":")[1])
                const totalMinutes = endMinutes - startMinutes
                const pointPosition = ((point.time - startMinutes) / totalMinutes) * 100

                // Skip Essential Pause markers here since they're rendered separately
                if (point.isEssential) return null

                return (
                  <div
                    key={index}
                    className="absolute group"
                    style={{
                      left: `${Math.max(2.5, Math.min(97.5, pointPosition))}%`,
                      top: "50%",
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {/* Dot */}
                    <div
                      className={`w-4 h-4 ${point.color} rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform duration-200`}
                    />

                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                      <div className="bg-slate-800 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap shadow-lg">
                        <div className="font-semibold">{point.title}</div>
                        <div className="text-xs text-slate-300">{formatTimeFromMinutes(point.time)}</div>
                        {/* Tooltip arrow */}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Time Labels */}
            <div className="flex justify-between text-sm text-white mt-3">
              <span>{startTime}</span>
              <span>{endTime}</span>
            </div>
          </div>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="mb-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-white text-lg">Your workday at a glance</h3>
            <div className="flex bg-slate-800/60 rounded-lg p-1">
              <button
                onClick={() => setFilterMode("all")}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filterMode === "all" ? "bg-white text-slate-800" : "text-white hover:bg-slate-700/60"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterMode("breaks")}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filterMode === "breaks" ? "bg-white text-slate-800" : "text-white hover:bg-slate-700/60"
                }`}
              >
                Breaks
              </button>
              <button
                onClick={() => setFilterMode("work")}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filterMode === "work" ? "bg-white text-slate-800" : "text-white hover:bg-slate-700/60"
                }`}
              >
                Work
              </button>
            </div>
          </div>
        </motion.div>

        {/* Schedule Blocks with Vertical Scroll */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="flex-1 min-h-0"
        >
          {/* Grid Cards Container with Vertical Scroll */}
          <div
            className="grid grid-cols-3 gap-4 overflow-y-auto max-h-[400px] pr-2 scrollbar-thin scrollbar-track-slate-800 scrollbar-thumb-teal-600"
            style={{ scrollbarWidth: "thin", scrollbarColor: "#14B8A6 #1e293b" }}
          >
            {(() => {
              // First, assign numbers to all blocks in the full schedule
              let workCounter = 0
              let breakCounter = 0

              const numberedData = scheduleData.map((block) => {
                let displayNumber = null
                if (block.type === "focus") {
                  workCounter++
                  displayNumber = workCounter
                } else if (block.type === "break" || block.type === "break-zone") {
                  breakCounter++
                  displayNumber = breakCounter
                }
                // Buffer times get no number

                return {
                  ...block,
                  displayNumber,
                }
              })

              // Then filter for display
              const filteredData = numberedData.filter((block) => {
                if (filterMode === "all") return true
                if (filterMode === "work") return block.type === "focus"
                if (filterMode === "breaks") return block.type === "break" || block.type === "break-zone"
                return true
              })

              return filteredData.map((block, index) => {
                return (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    className={`${block.bgColor} ${block.borderColor} rounded-xl p-3 relative cursor-pointer transition-transform duration-200 hover:shadow-lg min-h-[90px] flex flex-col justify-between border`}
                    onClick={() => console.log("Clicked block:", block.title)}
                  >
                    {/* Header Row - Time and Status Indicator */}
                    <div className="flex items-center justify-between mb-2">
                      <div className={`${block.timeColor} text-xs`}>{block.time}</div>
                      {block.displayNumber && (
                        <div className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-white">{block.displayNumber}</span>
                        </div>
                      )}
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1">
                        {/* Icon for Essential Pause */}
                        {block.isEssential && (
                          <div className="w-4 h-4 flex items-center justify-center">
                            <svg viewBox="0 0 24 24" className="w-4 h-4 text-teal-700">
                              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
                              <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                              <circle cx="12" cy="12" r="2" fill="currentColor" />
                            </svg>
                          </div>
                        )}
                        {/* Icon for Work zones */}
                        {block.activityType === "work" && (
                          <div className="w-4 h-4 flex items-center justify-center">
                            <svg viewBox="0 0 24 24" className="w-4 h-4 text-white">
                              <path
                                fill="currentColor"
                                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                              />
                            </svg>
                          </div>
                        )}
                        {/* Icon for Refresher breaks */}
                        {block.activityType === "refresher" && (
                          <div className="w-4 h-4 flex items-center justify-center">
                            <svg viewBox="0 0 24 24" className="w-4 h-4 text-orange-700">
                              <path
                                fill="currentColor"
                                d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 7.5V9L16 9C16 10.1 15.1 11 14 11S12 10.1 12 9L13 9V7.5L7 7V9L8 9C8 10.1 7.1 11 6 11S4 10.1 4 9L5 9V7L3 7V9C3 11.8 5.2 14 8 14V16H16V14C18.8 14 21 11.8 21 9Z"
                              />
                            </svg>
                          </div>
                        )}
                        {/* Icon for Long breaks */}
                        {block.activityType === "long-break" && (
                          <div className="w-4 h-4 flex items-center justify-center">
                            <svg viewBox="0 0 24 24" className="w-4 h-4 text-purple-700">
                              <path
                                fill="currentColor"
                                d="M12 2A2 2 0 0 1 14 4V8A2 2 0 0 1 12 10A2 2 0 0 1 10 8V4A2 2 0 0 1 12 2M12 11.5A6.5 6.5 0 0 1 18.5 18A6.5 6.5 0 0 1 12 24.5A6.5 6.5 0 0 1 5.5 18A6.5 6.5 0 0 1 12 11.5M12 13A5 5 0 0 0 7 18A5 5 0 0 0 12 23A5 5 0 0 0 17 18A5 5 0 0 0 12 13Z"
                              />
                            </svg>
                          </div>
                        )}
                        <h4 className={`${block.titleColor} text-sm font-semibold`}>{block.title}</h4>
                      </div>
                      {block.subtitle && <div className={`${block.subtitleColor} text-xs`}>{block.subtitle}</div>}
                    </div>

                    {/* Bottom Badge */}
                    <div className={`${block.badgeBg} ${block.badgeText} mt-2 text-xs`}>{block.badge}</div>
                  </motion.div>
                )
              })
            })()}
          </div>
        </motion.div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowSettings(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-2xl p-6 w-96 max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Break Settings</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            {/* Break Schedule Section */}
            <div className="bg-slate-50 rounded-xl p-4 mb-4">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Break Schedule</h3>

              {/* Refresher Breaks */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="text-slate-800 font-medium">Refresher breaks:</span>
                </div>
                <span className="text-slate-800 font-bold">Every 30 minutes</span>
              </div>

              {/* Long Breaks */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                  <span className="text-slate-800 font-medium">Long breaks:</span>
                </div>
                <span className="text-slate-800 font-bold">Every 60 minutes</span>
              </div>

              <p className="text-sm text-slate-600 italic">
                Breaks alternate automatically: refresher → long → refresher → long
              </p>
            </div>

            {/* Break Zones Section */}
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                  <span className="text-slate-800 font-medium">Break Zones</span>
                </div>
                <button
                  onClick={() => setShowAddBreakZone(true)}
                  className="bg-teal-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-teal-700 transition-colors"
                >
                  + Add Zone
                </button>
              </div>

              {/* Existing Break Zones */}
              <div className="space-y-3">
                {breakZones.map((zone) => (
                  <div key={zone.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${zone.color}`}></div>
                      <span className="text-slate-800 font-medium">{zone.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-600 text-sm">
                        {zone.startTime} - {zone.endTime}
                      </span>
                      <button
                        onClick={() => setBreakZones(breakZones.filter((z) => z.id !== zone.id))}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Break Zone Form */}
              {showAddBreakZone && (
                <div className="mt-4 p-4 bg-white rounded-lg">
                  <h4 className="text-slate-800 font-medium mb-3">Add New Break Zone</h4>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Zone name (e.g., Lunch Break)"
                      value={newBreakZone.name}
                      onChange={(e) => setNewBreakZone({ ...newBreakZone, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800"
                    />
                    <div className="flex items-center space-x-2">
                      <input
                        type="time"
                        value={newBreakZone.startTime}
                        onChange={(e) => setNewBreakZone({ ...newBreakZone, startTime: e.target.value })}
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-slate-800"
                      />
                      <span className="text-slate-600">-</span>
                      <input
                        type="time"
                        value={newBreakZone.endTime}
                        onChange={(e) => setNewBreakZone({ ...newBreakZone, endTime: e.target.value })}
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-slate-800"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-800 text-sm">Color:</span>
                        <select
                          value={newBreakZone.color}
                          onChange={(e) => setNewBreakZone({ ...newBreakZone, color: e.target.value })}
                          className="px-3 py-2 border border-slate-300 rounded-lg text-slate-800"
                        >
                          <option value="bg-yellow-400">Yellow</option>
                          <option value="bg-orange-400">Orange</option>
                          <option value="bg-red-400">Red</option>
                          <option value="bg-green-400">Green</option>
                          <option value="bg-blue-400">Blue</option>
                          <option value="bg-purple-400">Purple</option>
                        </select>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setShowAddBreakZone(false)
                            setNewBreakZone({ name: "", startTime: "", endTime: "", color: "bg-yellow-400" })
                          }}
                          className="px-3 py-1 text-slate-600 hover:text-slate-800 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            if (newBreakZone.name && newBreakZone.startTime && newBreakZone.endTime) {
                              setBreakZones([...breakZones, { ...newBreakZone, id: Date.now() }])
                              setNewBreakZone({ name: "", startTime: "", endTime: "", color: "bg-yellow-400" })
                              setShowAddBreakZone(false)
                            }
                          }}
                          className="bg-teal-600 text-white px-3 py-1 rounded-lg hover:bg-teal-700 transition-colors"
                        >
                          Add Zone
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
