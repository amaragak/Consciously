import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface BreakItem {
  id: string
  name: string
  category: string
  duration: number
  color: string
}

interface BreakLibraryProps {
  isOpen: boolean
  onToggle: () => void
  onBreakSelect: (breakItem: BreakItem) => void
  selectedBreak: BreakItem | null
  shouldCollapse: boolean
}

const breakItems: BreakItem[] = [
  { id: "1", name: "Stretching", category: "Physical", duration: 5, color: "bg-yellow-200 text-yellow-800" },
  { id: "2", name: "Mindfulness", category: "Mindful", duration: 10, color: "bg-green-200 text-green-800" },
  { id: "3", name: "Journaling", category: "Creative", duration: 15, color: "bg-blue-200 text-blue-800" },
  { id: "4", name: "Deep Breathing", category: "Stillness", duration: 5, color: "bg-purple-200 text-purple-800" },
  { id: "5", name: "Quick Walk", category: "Physical", duration: 10, color: "bg-orange-200 text-orange-800" },
  { id: "6", name: "Meditation", category: "Mindful", duration: 20, color: "bg-indigo-200 text-indigo-800" },
  { id: "7", name: "Power Nap", category: "Stillness", duration: 15, color: "bg-gray-200 text-gray-800" },
  { id: "8", name: "Creative Writing", category: "Creative", duration: 10, color: "bg-pink-200 text-pink-800" },
]

const categories = ["All", "Mindful", "Creative", "Physical", "Stillness", "Duration"]
const durations = ["All", "5 min", "10 min", "15 min", "20 min"]

export default function BreakLibrary({
  isOpen,
  onToggle,
  onBreakSelect,
  selectedBreak,
  shouldCollapse,
}: BreakLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedDuration, setSelectedDuration] = useState("All")
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)

  const filteredBreaks = breakItems.filter((item) => {
    const categoryMatch =
      selectedCategory === "All" || selectedCategory === "Duration" || item.category === selectedCategory
    const durationMatch =
      selectedDuration === "All" || item.duration === Number.parseInt(selectedDuration.split(" ")[0])
    return categoryMatch && durationMatch
  })

  const effectiveIsOpen = isOpen && !shouldCollapse

  return (
    <>
      {/* Toggle Button */}
      <div className="fixed left-6 top-1/2 transform -translate-y-1/2 z-50">
        <button
          onClick={onToggle}
          className="bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-r-xl p-3 transition-all duration-300 shadow-xl border-l-0 border border-slate-600/50"
        >
          {effectiveIsOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </button>
      </div>

      {/* Break Library Panel */}
      <div
        className={`fixed left-0 top-1/2 transform -translate-y-1/2 z-40 transition-all duration-300 ${
          effectiveIsOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="bg-slate-800/90 backdrop-blur-xl rounded-r-2xl p-4 border border-slate-700/50 shadow-2xl w-72 max-h-[500px]">
          <h2 className="text-xl font-semibold text-white mb-4">Break Library</h2>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => {
                  setSelectedCategory(category)
                  if (category !== "Duration") setSelectedDuration("All")
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${
                  selectedCategory === category
                    ? "bg-white text-slate-800"
                    : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Duration Filter */}
          {selectedCategory === "Duration" && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {durations.map((duration) => (
                <button
                  key={duration}
                  onClick={() => setSelectedDuration(duration)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${
                    selectedDuration === duration
                      ? "bg-cyan-400 text-slate-800"
                      : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                  }`}
                >
                  {duration}
                </button>
              ))}
            </div>
          )}

          {/* Break Items - 2x2 Grid with Invisible Scrollbar */}
          <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {filteredBreaks.map((breakItem) => (
              <button
                key={breakItem.id}
                onClick={() => onBreakSelect(breakItem)}
                onMouseEnter={() => setHoveredCard(breakItem.id)}
                onMouseLeave={() => setHoveredCard(null)}
                className={`h-20 p-3 rounded-xl text-left transition-all duration-200 relative flex flex-col justify-center ${
                  selectedBreak?.id === breakItem.id
                    ? `${breakItem.color} ring-2 ring-white ring-offset-2 ring-offset-slate-800`
                    : breakItem.color
                } ${hoveredCard === breakItem.id ? "scale-110 z-10 shadow-xl" : "hover:scale-105"}`}
              >
                <div className="font-medium text-sm truncate">{breakItem.name}</div>
                <div className="text-xs opacity-80">{breakItem.duration} min</div>

                {/* Hover Content */}
                {hoveredCard === breakItem.id && (
                  <div className="absolute inset-0 bg-black/80 text-white p-3 rounded-xl flex flex-col justify-center">
                    <div className="font-medium text-sm mb-1">{breakItem.name}</div>
                    <div className="text-xs opacity-90">{breakItem.duration} minutes</div>
                    <div className="text-xs opacity-75 mt-1">{breakItem.category}</div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
