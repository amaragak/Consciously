"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronRight, CheckCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

// Icons for break types
const BreakIcons = {
  breathing: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  mindfulness: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 14C8 14 9.5 16 12 16C14.5 16 16 14 16 14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9 9H9.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 9H15.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  physical: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M18 8C19.6569 8 21 6.65685 21 5C21 3.34315 19.6569 2 18 2C16.3431 2 15 3.34315 15 5C15 6.65685 16.3431 8 18 8Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 15C7.65685 15 9 13.6569 9 12C9 10.3431 7.65685 9 6 9C4.34315 9 3 10.3431 3 12C3 13.6569 4.34315 15 6 15Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 22C19.6569 22 21 20.6569 21 19C21 17.3431 19.6569 16 18 16C16.3431 16 15 17.3431 15 19C15 20.6569 16.3431 22 18 22Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.59 13.51L15.42 17.49"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.41 6.51L8.59 10.49"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  creative: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 19L19 12L22 15L15 22L12 19Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 13L16.5 5.5L2 2L5.5 16.5L13 18L18 13Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2 2L9.586 9.586" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11 13C12.1046 13 13 12.1046 13 11C13 9.89543 12.1046 9 11 9C9.89543 9 9 9.89543 9 11C9 12.1046 9.89543 13 11 13Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  walking: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M13 4C14.1046 4 15 3.10457 15 2C15 0.895431 14.1046 0 13 0C11.8954 0 11 0.895431 11 2C11 3.10457 11.8954 4 13 4Z"
        fill="currentColor"
      />
      <path
        d="M9.00001 22L7.00001 16L10 12L7.00001 9.00001L9.00001 4.00001C10 4.00001 12 5.00001 12 5.00001L15 10L19 12L22 19L19 22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M6 16L2 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  gratitude: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z"
        fill="currentColor"
      />
    </svg>
  ),
  journaling: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}

// Sample breaks data with Skill Up integration
const breaksData = [
  {
    id: 1,
    title: "Box Breathing",
    description: "A simple but powerful breathing flow to tame overwhelm or anxiety.",
    duration: 5,
    icon: "breathing",
    category: "breathing",
    mentalState: ["stressed", "distracted"],
    environment: ["desk", "office", "home"],
    energyGoal: ["calm", "focus"],
    sensoryPreference: ["auditory"],
    bgColor: "bg-[#e1f5f2]",
    textColor: "text-teal-900",
    skillUp: {
      pillar: "Breathwork Mastery",
      level: "🌱 Foundation",
      pillarId: 1,
      completed: true,
      completionCount: 12,
    },
  },
  {
    id: 2,
    title: "Doodle Break",
    description: "Take a few minutes to doodle and set your creativity free.",
    duration: 3,
    icon: "creative",
    category: "creative",
    mentalState: ["bored", "tired"],
    environment: ["desk", "home"],
    energyGoal: ["creative", "energize"],
    sensoryPreference: ["visual"],
    bgColor: "bg-[#fff2c5]",
    textColor: "text-amber-900",
    skillUp: null,
  },
  {
    id: 3,
    title: "Gratitude Journaling",
    description: "A short time to reflect on what you're grateful for.",
    duration: 5,
    icon: "gratitude",
    category: "mindfulness",
    mentalState: ["stressed", "tired"],
    environment: ["home", "office"],
    energyGoal: ["calm"],
    sensoryPreference: ["visual"],
    bgColor: "bg-[#fff2c5]",
    textColor: "text-amber-900",
    skillUp: {
      pillar: "Emotional Intelligence",
      level: "🌱 Foundation",
      pillarId: 4,
      completed: true,
      completionCount: 8,
    },
  },
  {
    id: 4,
    title: "Mindful Walking",
    description: "Step outside and enjoy a mindful walk to refresh your mind.",
    duration: 10,
    icon: "walking",
    category: "physical",
    mentalState: ["tired", "distracted"],
    environment: ["home"],
    energyGoal: ["energize", "calm"],
    sensoryPreference: ["visual", "auditory"],
    bgColor: "bg-[#e1f5f2]",
    textColor: "text-teal-900",
    skillUp: {
      pillar: "Core Strength",
      level: "🌱 Foundation",
      pillarId: 2,
      completed: false,
      completionCount: 0,
    },
  },
  {
    id: 5,
    title: "Creative Journaling",
    description: "Express your thoughts through creative writing and reflection.",
    duration: 7,
    icon: "journaling",
    category: "creative",
    mentalState: ["bored", "distracted"],
    environment: ["home", "office"],
    energyGoal: ["creative", "focus"],
    sensoryPreference: ["visual"],
    bgColor: "bg-[#fff2c5]",
    textColor: "text-amber-900",
    skillUp: {
      pillar: "Purpose & Vision",
      level: "🌱 Foundation",
      pillarId: 5,
      completed: true,
      completionCount: 3,
    },
  },
  {
    id: 6,
    title: "Present Moment",
    description: "Anchor yourself in the now with gentle awareness.",
    duration: 2,
    icon: "mindfulness",
    category: "mindfulness",
    mentalState: ["stressed", "distracted"],
    environment: ["desk", "office", "home"],
    energyGoal: ["calm", "focus"],
    sensoryPreference: ["auditory"],
    bgColor: "bg-[#e1f5f2]",
    textColor: "text-teal-900",
    skillUp: {
      pillar: "Mental Clarity",
      level: "🌱 Foundation",
      pillarId: 3,
      completed: true,
      completionCount: 15,
    },
  },
  {
    id: 7,
    title: "Music Break",
    description: "Listen to calming music and let your mind wander.",
    duration: 4,
    icon: "mindfulness",
    category: "mindfulness",
    mentalState: ["stressed", "tired"],
    environment: ["desk", "home", "office"],
    energyGoal: ["calm", "energize"],
    sensoryPreference: ["auditory"],
    bgColor: "bg-[#e1f5f2]",
    textColor: "text-teal-900",
    skillUp: null,
  },
  {
    id: 8,
    title: "Desk Stretches",
    description: "Release tension while working with gentle movements.",
    duration: 3,
    icon: "physical",
    category: "physical",
    mentalState: ["tired"],
    environment: ["desk", "office"],
    energyGoal: ["energize"],
    sensoryPreference: ["visual"],
    bgColor: "bg-[#e1f5f2]",
    textColor: "text-teal-900",
    skillUp: {
      pillar: "Core Strength",
      level: "🌱 Foundation",
      pillarId: 2,
      completed: true,
      completionCount: 18,
    },
  },
  {
    id: 9,
    title: "4-7-8 Technique",
    description: "Deep relaxation breathing for advanced practitioners.",
    duration: 6,
    icon: "breathing",
    category: "breathing",
    mentalState: ["stressed"],
    environment: ["home", "office"],
    energyGoal: ["calm"],
    sensoryPreference: ["auditory"],
    bgColor: "bg-[#e1f5f2]",
    textColor: "text-teal-900",
    skillUp: {
      pillar: "Breathwork Mastery",
      level: "🌿 Deepening Practice",
      pillarId: 1,
      completed: false,
      completionCount: 0,
    },
  },
]

const filterCategories = {
  mentalState: {
    title: "Mental State",
    options: ["stressed", "tired", "distracted", "bored"],
  },
  duration: {
    title: "Duration",
    options: ["1 min", "2 min", "5 min", "10 min", "15+"],
  },
  environment: {
    title: "Environment",
    options: ["desk", "home", "office"],
  },
  energyGoal: {
    title: "Energy Goal",
    options: ["energize", "calm", "focus", "creative"],
  },
  sensoryPreference: {
    title: "Sensory Preference",
    options: ["visual", "auditory"],
  },
  skillUp: {
    title: "Skill Up",
    options: ["Breathwork Mastery", "Core Strength", "Mental Clarity", "Emotional Intelligence", "Purpose & Vision"],
  },
}

interface BreaksLibraryProps {
  onNavigateToGrowthPillars?: (pillarId: number) => void
}

export default function BreaksLibrary({ onNavigateToGrowthPillars }: BreaksLibraryProps) {
  const [filters, setFilters] = useState({
    mentalState: [],
    duration: [],
    environment: [],
    energyGoal: [],
    sensoryPreference: [],
    skillUp: [],
  })
  const [expandedSections, setExpandedSections] = useState({
    mentalState: true,
    duration: true,
    environment: true,
    energyGoal: true,
    sensoryPreference: true,
    skillUp: true,
  })
  const [activeCategory, setActiveCategory] = useState("all")

  const toggleFilter = (category, value) => {
    setFilters((prev) => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter((v) => v !== value)
        : [...prev[category], value],
    }))
  }

  const clearFilter = (category) => {
    setFilters((prev) => ({
      ...prev,
      [category]: [],
    }))
  }

  const clearAllFilters = () => {
    setFilters({
      mentalState: [],
      duration: [],
      environment: [],
      energyGoal: [],
      sensoryPreference: [],
      skillUp: [],
    })
  }

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const filteredBreaks = useMemo(() => {
    let filtered = breaksData

    // Filter by category first
    if (activeCategory !== "all") {
      filtered = filtered.filter((breakItem) => breakItem.category === activeCategory)
    }

    // Apply other filters
    Object.entries(filters).forEach(([category, selectedValues]) => {
      if (selectedValues.length > 0) {
        filtered = filtered.filter((breakItem) => {
          if (category === "duration") {
            return selectedValues.some((dur) => {
              if (dur === "1 min") return breakItem.duration === 1
              if (dur === "2 min") return breakItem.duration === 2
              if (dur === "5 min") return breakItem.duration >= 3 && breakItem.duration <= 7
              if (dur === "10 min") return breakItem.duration >= 8 && breakItem.duration <= 12
              if (dur === "15+") return breakItem.duration >= 15
              return false
            })
          }
          if (category === "skillUp") {
            return selectedValues.some((skillPillar) => breakItem.skillUp?.pillar === skillPillar)
          }
          return selectedValues.some((value) => breakItem[category]?.includes(value))
        })
      }
    })

    return filtered
  }, [filters, activeCategory])

  const hasActiveFilters = Object.values(filters).some((filterArray) => filterArray.length > 0)

  const categories = [
    { id: "all", label: "All" },
    { id: "mindfulness", label: "Mindfulness" },
    { id: "physical", label: "Physical" },
    { id: "breathing", label: "Breathing" },
    { id: "creative", label: "Creative" },
  ]

  const handleSkillUpClick = (breakItem) => {
    if (breakItem.skillUp && onNavigateToGrowthPillars) {
      onNavigateToGrowthPillars(breakItem.skillUp.pillarId)
    }
  }

  return (
    <div className="h-full flex bg-[#fefcf8] text-slate-900 font-['Inter',sans-serif]">
      {/* Sidebar Filters */}
      <div
        className="w-64 border-r border-slate-200 p-6 overflow-y-auto bg-white/50"
        style={{ scrollbarWidth: "none" }}
      >
        <h1 className="text-2xl font-bold mb-1">Breaks Library</h1>
        <p className="text-slate-600 text-sm mb-6">Browse and filter our selection of mindful break activities</p>

        {/* Filter Sections */}
        {Object.entries(filterCategories).map(([key, category]) => (
          <div key={key} className="mb-4">
            <button
              onClick={() => toggleSection(key)}
              className="flex items-center justify-between w-full text-left font-medium mb-2 hover:text-teal-700 transition-colors"
            >
              <span>{category.title}</span>
              {expandedSections[key] ? (
                <ChevronDown className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-500" />
              )}
            </button>
            <AnimatePresence>
              {expandedSections[key] && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-1 mb-2">
                    {category.options.map((option) => (
                      <button
                        key={option}
                        onClick={() => toggleFilter(key, option)}
                        className={`w-full text-left px-2 py-1 rounded-md text-sm transition-colors ${
                          filters[key].includes(option)
                            ? "bg-teal-100 text-teal-900"
                            : "hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="w-full py-2 mt-2 text-sm text-teal-700 hover:text-teal-900 transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Main Content */}
      <div
        className="flex-1 p-6 overflow-y-auto"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#e2e8f0 transparent" }}
      >
        {/* Category Tabs */}
        <div className="flex space-x-2 mb-6 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === category.id
                  ? "bg-teal-900 text-white"
                  : "bg-white/70 text-slate-700 hover:bg-white border border-slate-200"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* Break Cards Grid */}
        {filteredBreaks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBreaks.map((breakItem) => (
              <motion.div
                key={breakItem.id}
                whileHover={{ y: -2, boxShadow: "0 8px 25px rgba(0,0,0,0.1)" }}
                transition={{ duration: 0.2 }}
                className={`${breakItem.bgColor} ${breakItem.textColor} rounded-2xl overflow-hidden shadow-sm border border-slate-200/50 relative`}
              >
                {/* Skill Up Tag - Corner Tag Style */}
                {breakItem.skillUp && (
                  <div className="absolute top-0 left-0 z-10">
                    <div
                      onClick={() => handleSkillUpClick(breakItem)}
                      className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-br-lg rounded-tl-2xl bg-slate-600 text-white font-medium cursor-pointer shadow-sm"
                    >
                      {breakItem.skillUp.level.includes("Foundation")
                        ? "F"
                        : breakItem.skillUp.level.includes("Deepening")
                          ? "D"
                          : "I"}{" "}
                      • {breakItem.skillUp.pillar.split(" ")[0]}
                    </div>
                  </div>
                )}

                {/* Duration Badge - Top Right */}
                <div className="absolute top-3 right-3">
                  <div className="text-xs px-2.5 py-1 rounded-full bg-white/70 border border-slate-200/60 text-slate-700 font-medium">
                    {breakItem.duration} min
                  </div>
                </div>

                <div className="p-6 pt-8">
                  {/* Icon and Title */}
                  <div className="flex items-start mb-4">
                    <div className="mr-3 text-teal-700 mt-1">{BreakIcons[breakItem.icon]}</div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold leading-tight">{breakItem.title}</h3>
                    </div>
                  </div>

                  {/* Description - Max 2 lines */}
                  <p className="text-sm opacity-75 leading-relaxed mb-6 line-clamp-2">{breakItem.description}</p>

                  {/* Start Break Button */}
                  <Button
                    className="w-full bg-teal-900 hover:bg-teal-800 text-white font-medium py-2.5 rounded-xl transition-colors"
                    onClick={() => console.log(`Starting ${breakItem.title}`)}
                  >
                    Start Break
                  </Button>

                  {/* Completion Count - Below button, subtle */}
                  {breakItem.skillUp && breakItem.skillUp.completed && breakItem.skillUp.completionCount > 1 && (
                    <div className="mt-3 text-center">
                      <div className="text-xs text-slate-500/70 flex items-center justify-center">
                        <CheckCircle size={12} className="text-teal-600/60 mr-1" />
                        <span>{breakItem.skillUp.completionCount}x completed</span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-slate-500 mb-4">
              <svg
                className="mx-auto h-12 w-12 opacity-50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-lg font-medium mt-2">No breaks found</h3>
              <p className="text-sm mt-1">Try adjusting your filters to see more results</p>
            </div>
            <Button onClick={clearAllFilters} className="bg-teal-700 hover:bg-teal-800 text-white">
              Clear All Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
