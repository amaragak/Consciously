"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Volume2,
  CloudRain,
  Wind,
  Waves,
  TreePine,
  Flame,
  Coffee,
  VolumeX,
  Volume1,
  Zap,
  Bird,
  Leaf,
  Fish,
  Moon,
  Sparkles,
  Heart,
  CloudDrizzle,
  Book,
  Building,
  Type,
  Users,
  CreditCard,
  Armchair,
  PenTool,
  Footprints,
  BookOpenIcon,
  Phone,
  Printer,
  Laptop,
  MousePointer,
  Tv,
  Radio,
  Filter,
  Speaker,
  Volume,
  Globe,
  Monitor,
  Square,
} from "lucide-react"

interface AmbientSoundsProps {
  onBack: () => void
  onShowSchedule?: () => void
  onShowBreaksLibrary?: () => void
  onShowAnalytics?: () => void
}

interface SoundItem {
  id: string
  name: string
  icon: any
  isActive: boolean
  volume: number
}

const soundCategories = {
  productivity: [
    {
      id: "coffee-shop",
      name: "Coffee Shop",
      icon: Coffee,
      subSounds: [
        { id: "espresso-machine", name: "Espresso Machine", icon: Coffee },
        { id: "soft-chatter", name: "Soft Chatter", icon: Users },
        { id: "cash-register", name: "Cash Register", icon: CreditCard },
        { id: "chair-movement", name: "Chair Movement", icon: Armchair },
      ],
    },
    {
      id: "library",
      name: "Library",
      icon: Book,
      subSounds: [
        { id: "page-turning", name: "Page Turning", icon: Book },
        { id: "pencil-writing", name: "Pencil Writing", icon: PenTool },
        { id: "quiet-footsteps", name: "Quiet Footsteps", icon: Footprints },
        { id: "book-closing", name: "Book Closing", icon: BookOpenIcon },
      ],
    },
    {
      id: "office",
      name: "Office",
      icon: Building,
      subSounds: [
        { id: "keyboard-typing", name: "Keyboard Typing", icon: Type },
        { id: "phone-ringing", name: "Phone Ringing", icon: Phone },
        { id: "printer-sounds", name: "Printer", icon: Printer },
        { id: "air-conditioning", name: "Air Conditioning", icon: Wind },
      ],
    },
    {
      id: "workspace",
      name: "Workspace",
      icon: Type,
      subSounds: [
        { id: "mechanical-keyboard", name: "Mechanical Keys", icon: Type },
        { id: "laptop-keys", name: "Laptop Keys", icon: Laptop },
        { id: "mouse-clicks", name: "Mouse Clicks", icon: MousePointer },
        { id: "ambient-hum", name: "Ambient Hum", icon: Volume2 },
      ],
    },
  ],
  chill: [
    {
      id: "rain",
      name: "Rain",
      icon: CloudRain,
      subSounds: [
        { id: "light-rain", name: "Light Rain", icon: CloudDrizzle },
        { id: "thunder", name: "Thunder", icon: Zap },
        { id: "wind-rain", name: "Wind & Rain", icon: Wind },
        { id: "rain-on-leaves", name: "Rain on Leaves", icon: Leaf },
      ],
    },
    {
      id: "ocean",
      name: "Ocean",
      icon: Waves,
      subSounds: [
        { id: "gentle-waves", name: "Gentle Waves", icon: Waves },
        { id: "seagulls", name: "Seagulls", icon: Bird },
        { id: "beach-wind", name: "Beach Wind", icon: Wind },
        { id: "ocean-depth", name: "Ocean Depth", icon: Fish },
      ],
    },
    {
      id: "forest",
      name: "Forest",
      icon: TreePine,
      subSounds: [
        { id: "birds-chirping", name: "Birds Chirping", icon: Bird },
        { id: "wind-trees", name: "Wind in Trees", icon: TreePine },
        { id: "creek-flowing", name: "Creek Flowing", icon: Waves },
        { id: "owl-hooting", name: "Owl Hooting", icon: Moon },
      ],
    },
    {
      id: "fireplace",
      name: "Fireplace",
      icon: Flame,
      subSounds: [
        { id: "crackling-fire", name: "Crackling Fire", icon: Flame },
        { id: "wood-popping", name: "Wood Popping", icon: TreePine },
        { id: "ember-glow", name: "Ember Glow", icon: Sparkles },
        { id: "cozy-warmth", name: "Cozy Warmth", icon: Heart },
      ],
    },
  ],
  "noise-blocker": [
    {
      id: "white-noise",
      name: "White Noise",
      icon: Volume2,
      subSounds: [
        { id: "static-white", name: "Static White", icon: Volume2 },
        { id: "tv-static", name: "TV Static", icon: Tv },
        { id: "radio-static", name: "Radio Static", icon: Radio },
        { id: "air-hiss", name: "Air Hiss", icon: Wind },
      ],
    },
    {
      id: "pink-noise",
      name: "Pink Noise",
      icon: Volume1,
      subSounds: [
        { id: "soft-pink", name: "Soft Pink", icon: Volume1 },
        { id: "rumbling-pink", name: "Rumbling Pink", icon: VolumeX },
        { id: "filtered-noise", name: "Filtered Noise", icon: Filter },
        { id: "deep-hum", name: "Deep Hum", icon: Speaker },
      ],
    },
    {
      id: "brown-noise",
      name: "Brown Noise",
      icon: VolumeX,
      subSounds: [
        { id: "deep-brown", name: "Deep Brown", icon: VolumeX },
        { id: "low-rumble", name: "Low Rumble", icon: Volume },
        { id: "bass-noise", name: "Bass Noise", icon: Speaker },
        { id: "earth-tone", name: "Earth Tone", icon: Globe },
      ],
    },
    {
      id: "fan-sounds",
      name: "Fan Sounds",
      icon: Wind,
      subSounds: [
        { id: "ceiling-fan", name: "Ceiling Fan", icon: Wind },
        { id: "desk-fan", name: "Desk Fan", icon: Monitor },
        { id: "tower-fan", name: "Tower Fan", icon: Building },
        { id: "box-fan", name: "Box Fan", icon: Square },
      ],
    },
  ],
}

export function AmbientSounds({ onBack, onShowSchedule, onShowBreaksLibrary, onShowAnalytics }: AmbientSoundsProps) {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof soundCategories>("chill")
  const [expandedSounds, setExpandedSounds] = useState<Set<string>>(new Set())
  const [activeSounds, setActiveSounds] = useState<{ [key: string]: SoundItem }>({})

  const toggleSound = (soundId: string, soundName: string, icon: any) => {
    setActiveSounds((prev) => {
      const newSounds = { ...prev }
      if (newSounds[soundId]) {
        delete newSounds[soundId]
      } else {
        newSounds[soundId] = {
          id: soundId,
          name: soundName,
          icon,
          isActive: true,
          volume: 50,
        }
      }
      return newSounds
    })
  }

  const toggleExpansion = (soundId: string) => {
    setExpandedSounds((prev) => {
      const newExpanded = new Set(prev)
      if (newExpanded.has(soundId)) {
        newExpanded.delete(soundId)
      } else {
        newExpanded.add(soundId)
      }
      return newExpanded
    })
  }

  const updateVolume = (soundId: string, volume: number) => {
    setActiveSounds((prev) => ({
      ...prev,
      [soundId]: { ...prev[soundId], volume },
    }))
  }

  const clearAllSounds = () => {
    setActiveSounds({})
  }

  return (
    <div className="h-full flex flex-col bg-[#fefcf8] overflow-hidden">
      {/* Light background with subtle elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Subtle floating elements */}
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-teal-200 rounded-full opacity-20"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Number.POSITIVE_INFINITY,
              delay: Math.random() * 2,
            }}
          />
        ))}

        {/* Background soft shapes */}
        <div className="absolute top-20 left-20 w-32 h-16 bg-teal-100 rounded-full opacity-30 blur-xl" />
        <div className="absolute bottom-32 right-24 w-40 h-20 bg-slate-100 rounded-full opacity-30 blur-xl" />
        <div className="absolute top-40 right-40 w-24 h-12 bg-blue-100 rounded-full opacity-30 blur-xl" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative z-10 p-6 md:p-8">
        {/* Header */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">Ambient Sounds</h1>
          <p className="text-slate-600 text-sm">Craft your perfect working atmosphere</p>
        </motion.div>

        {/* Category Filters */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex gap-3">
            {(Object.keys(soundCategories) as Array<keyof typeof soundCategories>).map((category) => (
              <motion.button
                key={category}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 backdrop-blur-md border ${
                  selectedCategory === category
                    ? "bg-teal-900 text-white shadow-lg border-teal-700"
                    : "bg-white/70 text-slate-700 hover:bg-white hover:shadow-lg border-slate-200 hover:border-slate-300"
                }`}
              >
                {category === "noise-blocker" ? "Noise Blocker" : category.charAt(0).toUpperCase() + category.slice(1)}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Sound Grid */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex-1 overflow-y-auto"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {soundCategories[selectedCategory].map((sound) => {
              const IconComponent = sound.icon
              const isExpanded = expandedSounds.has(sound.id)

              return (
                <motion.div key={sound.id} className="relative" layout>
                  {/* Main sound card - expandable tile */}
                  <motion.div
                    whileHover={{ scale: isExpanded ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative cursor-pointer transition-all duration-500 border rounded-xl shadow-lg ${
                      isExpanded
                        ? "p-6 bg-white border-slate-200 hover:shadow-xl"
                        : "h-32 p-6 bg-white border-slate-200 hover:border-slate-300 hover:shadow-xl"
                    }`}
                    onClick={() => toggleExpansion(sound.id)}
                    layout
                  >
                    {!isExpanded ? (
                      /* Collapsed state - centered icon and text */
                      <div className="flex flex-col items-center justify-center text-center h-full">
                        <IconComponent className="w-10 h-10 text-teal-600 mb-3" />
                        <span className="text-sm font-medium text-slate-700">{sound.name}</span>
                      </div>
                    ) : (
                      /* Expanded state - title at top, grid below */
                      <div className="h-full">
                        {/* Header with main sound info */}
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                          <div className="flex items-center space-x-3">
                            <IconComponent className="w-8 h-8 text-teal-600" />
                            <span className="text-lg font-semibold text-slate-900">{sound.name}</span>
                          </div>

                          {/* Close indicator */}
                          <motion.div
                            animate={{ rotate: 180 }}
                            transition={{ duration: 0.2 }}
                            className="text-slate-600"
                          >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M8 11L3 6h10l-5 5z" />
                            </svg>
                          </motion.div>
                        </div>

                        {/* Sub-sounds in 2x2 grid */}
                        <div className="grid grid-cols-2 gap-3">
                          {sound.subSounds?.map((subSound, index) => {
                            const SubIconComponent = subSound.icon
                            const isActive = activeSounds[subSound.id]

                            return (
                              <motion.div
                                key={subSound.id}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className={`relative p-4 rounded-lg transition-all duration-300 border cursor-pointer shadow-md ${
                                  isActive
                                    ? "bg-teal-50 border-teal-200 shadow-lg hover:shadow-xl"
                                    : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg"
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleSound(subSound.id, subSound.name, subSound.icon)
                                }}
                              >
                                <div className="flex flex-col items-center text-center space-y-2">
                                  <SubIconComponent
                                    className={`w-6 h-6 ${isActive ? "text-teal-700" : "text-slate-600"}`}
                                  />
                                  <span
                                    className={`text-xs font-medium ${
                                      isActive ? "text-teal-900" : "text-slate-700"
                                    }`}
                                  >
                                    {subSound.name}
                                  </span>

                                  {/* Active indicator dot */}
                                  {isActive && (
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="w-2 h-2 bg-cyan-300 rounded-full"
                                      style={{
                                        boxShadow: "0 0 8px rgba(165, 243, 252, 0.8)",
                                      }}
                                    />
                                  )}
                                </div>

                                {/* Volume slider - show when active */}
                                {isActive && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="mt-3 px-1"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="relative w-full h-3 flex items-center">
                                      {/* Track line */}
                                      <div className="absolute w-full h-1 bg-white/40 rounded-full backdrop-blur-sm"></div>

                                      {/* Progress fill */}
                                      <div
                                        className="absolute h-1 bg-gradient-to-r from-cyan-300 to-blue-400 rounded-full backdrop-blur-sm"
                                        style={{
                                          width: `${activeSounds[subSound.id]?.volume || 50}%`,
                                          boxShadow: "0 0 8px rgba(34, 211, 238, 0.6)",
                                        }}
                                      ></div>

                                      {/* Slider input */}
                                      <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={activeSounds[subSound.id]?.volume || 50}
                                        onChange={(e) => {
                                          const newVolume = Number.parseInt(e.target.value)
                                          setActiveSounds((prev) => ({
                                            ...prev,
                                            [subSound.id]: {
                                              ...prev[subSound.id],
                                              volume: newVolume,
                                            },
                                          }))
                                        }}
                                        className="absolute w-full h-3 bg-transparent appearance-none cursor-pointer z-10"
                                        style={{
                                          background: "transparent",
                                          WebkitAppearance: "none",
                                          appearance: "none",
                                        }}
                                      />

                                      {/* Custom thumb */}
                                      <div
                                        className="absolute w-3 h-3 bg-white rounded-full backdrop-blur-md border border-cyan-300 z-20 pointer-events-none transition-all duration-200"
                                        style={{
                                          left: `calc(${activeSounds[subSound.id]?.volume || 50}% - 6px)`,
                                          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(34, 211, 238, 0.4)",
                                        }}
                                      ></div>
                                    </div>
                                  </motion.div>
                                )}
                              </motion.div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
