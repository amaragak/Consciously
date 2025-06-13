"use client"

import type React from "react"
import { useState } from "react"
import { Search, PlusCircle, UploadCloud, X, FileText } from "lucide-react"

const dummyBreaks = [
  { id: 1, title: "Box Breathing", duration: "5 min", type: "Breathwork", canHaveSkillUp: true },
  { id: 2, title: "Shoulder Stretch", duration: "8 min", type: "Movement", canHaveSkillUp: false },
  { id: 3, title: "Mindful Listening", duration: "10 min", type: "Stillness", canHaveSkillUp: true },
  { id: 4, title: "Deep Breathing", duration: "7 min", type: "Breathwork", canHaveSkillUp: true },
  { id: 5, title: "Quick Meditation", duration: "3 min", type: "Stillness", canHaveSkillUp: true },
]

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
  const [showImport, setShowImport] = useState(false)
  const [showSkillUpLevel, setShowSkillUpLevel] = useState(false) // New state for SkillUp Level visibility

  // Add Break Form State - Updated with all CSV fields
  const [breakForm, setBreakForm] = useState({
    break_name: "",
    duration: "",
    Category: "Morning",
    description: "",
    Script: "",
    mental_state: "",
    environment: "",
    energy_goal: "",
    sensory_preference: "",
    is_public: "Yes",
    admin_created: false,
    tags: "",
    videoUrl: "",
    videoSource: "Supabase Storage (Direct URL)",
    mascotUrl: "",
    zone: "anytime",
    Recording: "",
    canHaveSkillUp: false,
    skillUpLevel: "", // New field for SkillUp Level
  })

  const filteredBreaks = dummyBreaks.filter(
    (b) => b.title.toLowerCase().includes(search.toLowerCase()) || b.type.toLowerCase().includes(search.toLowerCase()),
  )

  // Add Break Form Handlers
  const handleBreakFormChange = (field: string, value: any) => {
    setBreakForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddBreak = () => {
    console.log("Adding break:", breakForm)
    setBreakForm({
      break_name: "",
      duration: "",
      Category: "Morning",
      description: "",
      Script: "",
      mental_state: "",
      environment: "",
      energy_goal: "",
      sensory_preference: "",
      is_public: "Yes",
      admin_created: false,
      tags: "",
      videoUrl: "",
      videoSource: "Supabase Storage (Direct URL)",
      mascotUrl: "",
      zone: "anytime",
      Recording: "",
      canHaveSkillUp: false,
      skillUpLevel: "", // Reset skillUpLevel
    })
    setShowAddBreak(false)
    setShowSkillUpLevel(false) // Also reset visibility
  }

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      console.log("Importing CSV:", file.name)
      // CSV processing logic would go here
      setShowImport(false)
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
          <button
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <UploadCloud size={18} /> Import CSV
          </button>
        </div>
      </div>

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
                  value={breakForm.break_name}
                  onChange={(e) => handleBreakFormChange("break_name", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., No-Screen Gratitude Breath"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                <input
                  type="text"
                  value={breakForm.duration}
                  onChange={(e) => handleBreakFormChange("duration", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., 5 Minutes: Short pause"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={breakForm.Category}
                  onChange={(e) => handleBreakFormChange("Category", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
                <select
                  value={breakForm.zone}
                  onChange={(e) => handleBreakFormChange("zone", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {zones.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Mental State & Environment */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-800 border-b pb-2">Context & Goals</h4>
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
                    <option key={state} value={state}>
                      {state}
                    </option>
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
                    <option key={env} value={env}>
                      {env}
                    </option>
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
                    <option key={goal} value={goal}>
                      {goal}
                    </option>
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
                    <option key={pref} value={pref}>
                      {pref}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-800 border-b pb-2">Content</h4>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={breakForm.description}
                onChange={(e) => handleBreakFormChange("description", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows={2}
                placeholder="Brief description of the break"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Script</label>
              <textarea
                value={breakForm.Script}
                onChange={(e) => handleBreakFormChange("Script", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows={4}
                placeholder="Full script for the break activity"
              />
            </div>
          </div>

          {/* Media & Settings */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-800 border-b pb-2">Media & Settings</h4>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                <input
                  type="text"
                  value={breakForm.tags}
                  onChange={(e) => handleBreakFormChange("tags", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., gratitude,no screen,reflection"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Recording</label>
                <input
                  type="text"
                  value={breakForm.Recording}
                  onChange={(e) => handleBreakFormChange("Recording", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., Mark"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Video URL</label>
                <input
                  type="url"
                  value={breakForm.videoUrl}
                  onChange={(e) => handleBreakFormChange("videoUrl", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mascot URL</label>
                <input
                  type="text"
                  value={breakForm.mascotUrl}
                  onChange={(e) => handleBreakFormChange("mascotUrl", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="/sienna_noscreen.png"
                />
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={breakForm.is_public === "Yes"}
                  onChange={(e) => handleBreakFormChange("is_public", e.target.checked ? "Yes" : "No")}
                  className="mr-2"
                />
                <label htmlFor="isPublic" className="text-sm text-gray-700">
                  Is Public
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="adminCreated"
                  checked={breakForm.admin_created}
                  onChange={(e) => handleBreakFormChange("admin_created", e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="adminCreated" className="text-sm text-gray-700">
                  Admin Created
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="canHaveSkillUp"
                  checked={breakForm.canHaveSkillUp}
                  onChange={(e) => handleBreakFormChange("canHaveSkillUp", e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="canHaveSkillUp" className="text-sm text-gray-700">
                  Can be used in SkillUps
                </label>
              </div>

              {/* New SkillUp Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="skillUp"
                  checked={showSkillUpLevel}
                  onChange={(e) => {
                    setShowSkillUpLevel(e.target.checked)
                    if (!e.target.checked) {
                      handleBreakFormChange("skillUpLevel", "") // Clear value if unchecked
                    }
                  }}
                  className="mr-2"
                />
                <label htmlFor="skillUp" className="text-sm text-gray-700">
                  SkillUp
                </label>
              </div>
            </div>

            {/* Conditional SkillUp Level Dropdown */}
            {showSkillUpLevel && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">SkillUp Level</label>
                <select
                  value={breakForm.skillUpLevel}
                  onChange={(e) => handleBreakFormChange("skillUpLevel", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select SkillUp Level</option>
                  <option value="Foundation">Foundation</option>
                  <option value="Deepening">Deepening</option>
                  <option value="Integration">Integration</option>
                </select>
              </div>
            )}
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

      {/* Import CSV Form */}
      {showImport && (
        <div className="bg-white rounded-xl shadow-lg border p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Import CSV</h3>
            <button onClick={() => setShowImport(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Choose a CSV file to import breaks</p>
              <p className="text-xs text-gray-500">
                Expected format: break_name, duration, Category, description, etc.
              </p>
              <input type="file" accept=".csv" onChange={handleImportCSV} className="hidden" id="csv-upload" />
              <label
                htmlFor="csv-upload"
                className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 cursor-pointer"
              >
                Browse Files
              </label>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowImport(false)}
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

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBreaks.map((breakItem) => (
            <div key={breakItem.id} className="bg-white p-4 rounded-xl shadow border">
              <div className="text-lg font-bold text-gray-900">{breakItem.title}</div>
              <div className="text-sm text-gray-600">
                {breakItem.duration} • {breakItem.type}
              </div>
              {breakItem.canHaveSkillUp && <div className="text-xs text-indigo-600 mt-1">✓ SkillUp Eligible</div>}
              <div className="mt-3 flex gap-3">
                <button className="text-xs text-blue-600 hover:underline">Edit</button>
                <button className="text-xs text-red-600 hover:underline">Delete</button>
                <button className="text-xs text-green-600 hover:underline">Preview</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
