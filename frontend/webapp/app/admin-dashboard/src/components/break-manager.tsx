"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Search, PlusCircle, X, Loader2, Edit, Trash2, Eye } from "lucide-react"

interface Break {
  id: string
  title: string
  duration: number
  break_type: string
  category?: string
  description?: string
  script?: string
  mental_state?: string
  environment?: string
  energy_goal?: string
  sensory_preference?: string
  tags?: string[]
  video_url?: string
  mascot_image?: string
  skillup_eligible: boolean
  status?: string
  recording?: string
  is_public: boolean
  admin_created: boolean
  skillup_sub_pillars?: {
    title: string
    skillup_pillars: {
      title: string
    }
  }
}

const categories = ["Deep evening", "Midday", "Late Afternoon", "Morning", "Afternoon"]
const mentalStates = [
  "Stressed: Feeling tense, anxious, or overwhelmed",
  "Tired: Low energy or fatigue",
  "Unfocused: Scattered or distracted",
  "Energized: High energy or excitement",
]
const environments = [
  "Office Space: In a home workspace",
  "Living Space: In a living room or bedroom",
  "Outdoor Space: Outside or by a window",
  "Any Space: Flexible location",
]
const energyGoals = [
  "Calm: Relaxed and peaceful",
  "Focused: Clear and concentrated",
  "Energized: Alert and activated",
  "Restored: Refreshed and renewed",
]
const sensoryPreferences = [
  "Visual: Visual exercises",
  "Audio: Sound-based activities",
  "Tactile: Touch-based movements",
  "Breathing: Breath-focused",
]
const zones = ["anytime", "morning", "afternoon", "evening"]

export default function BreakManager() {
  const [search, setSearch] = useState("")
  const [showAddBreak, setShowAddBreak] = useState(false)
  const [breaks, setBreaks] = useState<Break[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Add Break Form State
  const [breakForm, setBreakForm] = useState({
    title: "",
    duration: "",
    category: "Morning",
    description: "",
    script: "",
    mental_state: "",
    environment: "",
    energy_goal: "",
    sensory_preference: "",
    is_public: true,
    admin_created: true,
    tags: "",
    video_url: "",
    mascot_image: "",
    zone: "anytime",
    recorded_by: "",
    break_type: "Mindfulness",
    skillup_eligible: false,
  })

  useEffect(() => {
    fetchBreaks()
  }, [])

  const fetchBreaks = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/breaks')
      if (response.ok) {
        const data = await response.json()
        setBreaks(data.breaks || [])
      } else {
        setError('Failed to fetch breaks')
      }
    } catch (error) {
      console.error('Error fetching breaks:', error)
      setError('Failed to fetch breaks')
    } finally {
      setLoading(false)
    }
  }

  const filteredBreaks = breaks.filter(
    (b) => b.title.toLowerCase().includes(search.toLowerCase()) || 
           b.break_type.toLowerCase().includes(search.toLowerCase()) ||
           (b.category && b.category.toLowerCase().includes(search.toLowerCase()))
  )

  // Add Break Form Handlers
  const handleBreakFormChange = (field: string, value: any) => {
    setBreakForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddBreak = async () => {
    try {
      const breakData = {
        ...breakForm,
        duration: parseInt(breakForm.duration) || 5,
        tags: breakForm.tags ? breakForm.tags.split(',').map(tag => tag.trim()) : []
      }

      const response = await fetch('/api/admin/breaks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(breakData)
      })

      if (response.ok) {
        await fetchBreaks() // Refresh the list
    setBreakForm({
          title: "",
      duration: "",
          category: "Morning",
      description: "",
          script: "",
      mental_state: "",
      environment: "",
      energy_goal: "",
      sensory_preference: "",
          is_public: true,
          admin_created: true,
      tags: "",
          video_url: "",
          mascot_image: "",
      zone: "anytime",
          recorded_by: "",
          break_type: "Mindfulness",
          skillup_eligible: false,
    })
    setShowAddBreak(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to create break')
      }
    } catch (error) {
      console.error('Error creating break:', error)
      setError('Failed to create break')
    }
  }

  const handleDeleteBreak = async (breakId: string) => {
    if (!confirm('Are you sure you want to delete this break?')) return

    try {
      const response = await fetch(`/api/admin/breaks?id=${breakId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchBreaks() // Refresh the list
      } else {
        setError('Failed to delete break')
      }
    } catch (error) {
      console.error('Error deleting break:', error)
      setError('Failed to delete break')
    }
  }

  return (
    <div className="px-12 py-10 bg-gray-50 min-h-screen space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Break Manager</h1>

        <div className="flex gap-3">
          <button
            onClick={() => setShowAddBreak(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            <PlusCircle size={18} /> Add Break
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-600 text-sm">{error}</div>
          <button
            onClick={() => setError("")}
            className="text-red-400 hover:text-red-600 ml-2"
          >
            ×
          </button>
        </div>
      )}

      {/* Add Break Form */}
      {showAddBreak && (
        <div className="bg-white rounded-xl shadow-lg border p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Add New Break</h3>
            <button onClick={() => setShowAddBreak(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

          {/* Basic Information */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-800 border-b pb-2">Basic Information</h4>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Break Name</label>
                <input
                  type="text"
                  value={breakForm.title}
                  onChange={(e) => handleBreakFormChange("title", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., No-Screen Gratitude Breath"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={breakForm.duration}
                  onChange={(e) => handleBreakFormChange("duration", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Break Type</label>
                <select
                  value={breakForm.break_type}
                  onChange={(e) => handleBreakFormChange("break_type", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="Mindfulness">Mindfulness</option>
                  <option value="Creative">Creative</option>
                  <option value="Reset">Reset</option>
                  <option value="Physical">Physical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={breakForm.category}
                  onChange={(e) => handleBreakFormChange("category", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={breakForm.description}
                onChange={(e) => handleBreakFormChange("description", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows={3}
                placeholder="Brief description of the break"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Script/Instructions</label>
              <textarea
                value={breakForm.script}
                onChange={(e) => handleBreakFormChange("script", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows={4}
                placeholder="Detailed instructions for the break"
              />
          </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mental State</label>
                <select
                  value={breakForm.mental_state}
                  onChange={(e) => handleBreakFormChange("mental_state", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select mental state</option>
                  {mentalStates.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Environment</label>
                <select
                  value={breakForm.environment}
                  onChange={(e) => handleBreakFormChange("environment", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select environment</option>
                  {environments.map((env) => (
                    <option key={env} value={env}>{env}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Energy Goal</label>
                <select
                  value={breakForm.energy_goal}
                  onChange={(e) => handleBreakFormChange("energy_goal", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select energy goal</option>
                  {energyGoals.map((goal) => (
                    <option key={goal} value={goal}>{goal}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sensory Preference</label>
                <select
                  value={breakForm.sensory_preference}
                  onChange={(e) => handleBreakFormChange("sensory_preference", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select sensory preference</option>
                  {sensoryPreferences.map((pref) => (
                    <option key={pref} value={pref}>{pref}</option>
                  ))}
                </select>
            </div>
          </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={breakForm.tags}
                  onChange={(e) => handleBreakFormChange("tags", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="gratitude, breath, mindfulness"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
                <select
                  value={breakForm.zone}
                  onChange={(e) => handleBreakFormChange("zone", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {zones.map((zone) => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={breakForm.is_public}
                  onChange={(e) => handleBreakFormChange("is_public", e.target.checked)}
                  className="mr-2"
                />
                Public Break
                </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={breakForm.skillup_eligible}
                  onChange={(e) => handleBreakFormChange("skillup_eligible", e.target.checked)}
                  className="mr-2"
                />
                SkillUp Eligible
                </label>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button onClick={handleAddBreak} className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
              Add Break
            </button>
            <button
              onClick={() => setShowAddBreak(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Break Library */}
      <div className="space-y-6">
        <div className="text-xl font-semibold text-gray-800">Break Library</div>

        <div className="relative w-full max-w-lg">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search breaks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin mr-2" size={20} />
            <span className="text-gray-600">Loading breaks...</span>
          </div>
        ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBreaks.map((breakItem) => (
            <div key={breakItem.id} className="bg-white p-4 rounded-xl shadow border">
              <div className="text-lg font-bold text-gray-900">{breakItem.title}</div>
              <div className="text-sm text-gray-600">
                  {breakItem.duration} min • {breakItem.break_type}
                </div>
                {breakItem.category && (
                  <div className="text-xs text-gray-500 mt-1">{breakItem.category}</div>
                )}
                {breakItem.skillup_eligible && (
                  <div className="text-xs text-indigo-600 mt-1">✓ SkillUp Eligible</div>
                )}
                {breakItem.skillup_sub_pillars && (
                  <div className="text-xs text-purple-600 mt-1">
                    {breakItem.skillup_sub_pillars.skillup_pillars.title} → {breakItem.skillup_sub_pillars.title}
                  </div>
                )}
                {breakItem.tags && breakItem.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {breakItem.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
              </div>
                )}
              <div className="mt-3 flex gap-3">
                  <button className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                    <Edit size={12} /> Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteBreak(breakItem.id)}
                    className="text-xs text-red-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                  <button className="text-xs text-green-600 hover:underline flex items-center gap-1">
                    <Eye size={12} /> Preview
                  </button>
              </div>
            </div>
          ))}
        </div>
        )}

        {!loading && filteredBreaks.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">No breaks found. {search ? 'Try a different search term.' : 'Upload a CSV file to get started.'}</div>
          </div>
        )}
      </div>
    </div>
  )
}
