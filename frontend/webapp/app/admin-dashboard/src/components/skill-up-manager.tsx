"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Search, PlusCircle, X, Plus, Minus, Loader2, Edit, Trash2, Eye } from "lucide-react"

interface SkillupPillar {
  id: string
  title: string
  description: string
  skillup_sub_pillars: SkillupSubPillar[]
}

interface SkillupSubPillar {
  id: string
  title: string
  description: string
  pillar_id: string
  skillup_pillars: {
    title: string
  }
  skill_up_levels: SkillupLevel[]
}

interface SkillupLevel {
  id: string
  level_number: number
  reps_required: number
  locked: boolean
  reward_cp: number
  breaks: {
    id: string
    title: string
    duration: number
  }
}

interface Break {
  id: string
  title: string
  duration: number
  skillup_eligible: boolean
}

export default function SkillUpManager() {
  const [search, setSearch] = useState("")
  const [showAddSkillUp, setShowAddSkillUp] = useState(false)
  const [pillars, setPillars] = useState<SkillupPillar[]>([])
  const [subPillars, setSubPillars] = useState<SkillupSubPillar[]>([])
  const [skillupEligibleBreaks, setSkillupEligibleBreaks] = useState<Break[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Add SkillUp Form State
  const [skillUpForm, setSkillUpForm] = useState({
    skill_up_pillar: "",
    Status: "In Progress",
    subPillars: [
      {
        sub_pillar: "",
        levels: [
          {
            skill_up_level: "Foundation",
            breaks: [""],
          },
        ],
      },
    ],
  })

  useEffect(() => {
    fetchSkillupData()
    fetchSkillupEligibleBreaks()
  }, [])

  const fetchSkillupData = async () => {
    try {
      setLoading(true)
      
      // Fetch pillars with sub-pillars
      const pillarsResponse = await fetch('/api/admin/skillup?type=pillars')
      if (pillarsResponse.ok) {
        const pillarsData = await pillarsResponse.json()
        setPillars(pillarsData.pillars || [])
      }

      // Fetch sub-pillars with levels
      const subPillarsResponse = await fetch('/api/admin/skillup?type=sub_pillars')
      if (subPillarsResponse.ok) {
        const subPillarsData = await subPillarsResponse.json()
        setSubPillars(subPillarsData.subPillars || [])
      }

    } catch (error) {
      console.error('Error fetching skillup data:', error)
      setError('Failed to fetch skillup data')
    } finally {
      setLoading(false)
    }
  }

  const fetchSkillupEligibleBreaks = async () => {
    try {
      const response = await fetch('/api/admin/breaks?skillup_eligible=true')
      if (response.ok) {
        const data = await response.json()
        setSkillupEligibleBreaks(data.breaks?.filter((b: Break) => b.skillup_eligible) || [])
      }
    } catch (error) {
      console.error('Error fetching skillup eligible breaks:', error)
    }
  }

  const filteredPillars = pillars.filter(
    (p) => p.title.toLowerCase().includes(search.toLowerCase())
  )

  // SkillUp Form Handlers
  const addSubPillar = () => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: [
        ...prev.subPillars,
        {
          sub_pillar: "",
          levels: [
            {
              skill_up_level: "Foundation",
              breaks: [""],
            },
          ],
        },
      ],
    }))
  }

  const updateSubPillar = (index: number, name: string) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) => (i === index ? { ...sp, sub_pillar: name } : sp)),
    }))
  }

  const removeSubPillar = (index: number) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.filter((_, i) => i !== index),
    }))
  }

  const addLevelToSubPillar = (subIndex: number) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subIndex
          ? {
              ...sp,
              levels: [
                ...sp.levels,
                {
                  skill_up_level: "Foundation",
                  breaks: [""],
                },
              ],
            }
          : sp,
      ),
    }))
  }

  const removeLevelFromSubPillar = (subIndex: number, levelIndex: number) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subIndex
          ? {
              ...sp,
              levels: sp.levels.filter((_, li) => li !== levelIndex),
            }
          : sp,
      ),
    }))
  }

  const updateLevelInSubPillar = (subIndex: number, levelIndex: number, level: string) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subIndex
          ? {
              ...sp,
              levels: sp.levels.map((l, li) => (li === levelIndex ? { ...l, skill_up_level: level } : l)),
            }
          : sp,
      ),
    }))
  }

  const addBreakToLevel = (subIndex: number, levelIndex: number) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subIndex
          ? {
              ...sp,
              levels: sp.levels.map((l, li) =>
                li === levelIndex
                  ? {
                      ...l,
                      breaks: [...l.breaks, ""],
                    }
                  : l,
              ),
            }
          : sp,
      ),
    }))
  }

  const updateBreakInLevel = (subIndex: number, levelIndex: number, breakIndex: number, breakValue: string) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subIndex
          ? {
              ...sp,
              levels: sp.levels.map((l, li) =>
                li === levelIndex
                  ? {
                      ...l,
                      breaks: l.breaks.map((b, bi) => (bi === breakIndex ? breakValue : b)),
                    }
                  : l,
              ),
            }
          : sp,
      ),
    }))
  }

  const handleAddSkillUp = () => {
    console.log("Adding SkillUp:", skillUpForm)
    setSkillUpForm({
      skill_up_pillar: "",
      Status: "In Progress",
      subPillars: [
        {
          sub_pillar: "",
          levels: [
            {
              skill_up_level: "Foundation",
              breaks: [""],
            },
          ],
        },
      ],
    })
    setShowAddSkillUp(false)
  }

  const handleDeletePillar = async (pillarId: string) => {
    if (!confirm('Are you sure you want to delete this pillar? This will also delete all sub-pillars and levels.')) return

    try {
      const response = await fetch(`/api/admin/skillup?type=pillar&id=${pillarId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchSkillupData() // Refresh the data
      } else {
        setError('Failed to delete pillar')
      }
    } catch (error) {
      console.error('Error deleting pillar:', error)
      setError('Failed to delete pillar')
    }
  }

  const handleDeleteSubPillar = async (subPillarId: string) => {
    if (!confirm('Are you sure you want to delete this sub-pillar? This will also delete all levels.')) return

    try {
      const response = await fetch(`/api/admin/skillup?type=sub_pillar&id=${subPillarId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchSkillupData() // Refresh the data
      } else {
        setError('Failed to delete sub-pillar')
      }
    } catch (error) {
      console.error('Error deleting sub-pillar:', error)
      setError('Failed to delete sub-pillar')
    }
  }

  return (
    <div className="px-12 py-10 bg-gray-50 min-h-screen space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">SkillUp Manager</h1>

        <div className="flex gap-3">
          <button
            onClick={() => setShowAddSkillUp(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <PlusCircle size={18} /> Add SkillUp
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

      {/* Add SkillUp Form */}
      {showAddSkillUp && (
        <div className="bg-white rounded-xl shadow-lg border p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Add New SkillUp</h3>
            <button onClick={() => setShowAddSkillUp(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

          {/* Basic Information */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-800 border-b pb-2">Basic Information</h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SkillUp Pillar</label>
              <input
                type="text"
                value={skillUpForm.skill_up_pillar}
                onChange={(e) => setSkillUpForm((prev) => ({ ...prev, skill_up_pillar: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Breathwork Mastery"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={skillUpForm.Status}
                onChange={(e) => setSkillUpForm((prev) => ({ ...prev, Status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Draft">Draft</option>
              </select>
              </div>
            </div>
          </div>

          {/* Sub-Pillars */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-medium text-gray-800 border-b pb-2">Sub-Pillars</h4>
              <button
                onClick={addSubPillar}
                className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200"
              >
                <Plus size={14} /> Add Sub-Pillar
              </button>
            </div>

            {skillUpForm.subPillars.map((subPillar, subIndex) => (
              <div key={subIndex} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sub-Pillar Name</label>
                    <input
                      type="text"
                      value={subPillar.sub_pillar}
                      onChange={(e) => updateSubPillar(subIndex, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="e.g., Reset Your Nervous System"
                    />
                  </div>
                    <button
                      onClick={() => removeSubPillar(subIndex)}
                    className="ml-3 text-red-500 hover:text-red-700"
                    >
                      <Minus size={16} />
                    </button>
                </div>

                {/* Levels for this Sub-Pillar */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-gray-600">Levels</label>
                      <button
                      onClick={() => addLevelToSubPillar(subIndex)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded border hover:bg-gray-200"
                      >
                      <Plus size={12} /> Add Level
                      </button>
                  </div>

                  {subPillar.levels.map((level, levelIndex) => (
                    <div key={levelIndex} className="bg-gray-50 p-3 rounded border space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Level</label>
                        <select
                          value={level.skill_up_level}
                            onChange={(e) => updateLevelInSubPillar(subIndex, levelIndex, e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="Foundation">Foundation</option>
                          <option value="Deepening">Deepening</option>
                          <option value="Integration">Integration</option>
                        </select>
                        </div>
                        <button
                          onClick={() => removeLevelFromSubPillar(subIndex, levelIndex)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <Minus size={14} />
                        </button>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-medium text-gray-600">Breaks</label>
                          <button
                            onClick={() => addBreakToLevel(subIndex, levelIndex)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-white text-gray-600 rounded border hover:bg-gray-50"
                          >
                            <Plus size={12} /> Add Break
                          </button>
                        </div>

                        {level.breaks.map((breakItem, breakIndex) => (
                          <div key={breakIndex} className="mb-2">
                            <select
                              value={breakItem}
                              onChange={(e) => updateBreakInLevel(subIndex, levelIndex, breakIndex, e.target.value)}
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                              <option value="">Select a break</option>
                              {skillupEligibleBreaks.map((eligibleBreak) => (
                                <option key={eligibleBreak.id} value={eligibleBreak.title}>
                                  {eligibleBreak.title} ({eligibleBreak.duration} min)
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={handleAddSkillUp}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Add SkillUp
            </button>
            <button
              onClick={() => setShowAddSkillUp(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* SkillUp Overview */}
      <div className="space-y-6">
        <div className="text-xl font-semibold text-gray-800">SkillUp Overview</div>

        <div className="relative w-full max-w-lg">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search skillups..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin mr-2" size={20} />
            <span className="text-gray-600">Loading skillups...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredPillars.map((pillar) => (
              <div key={pillar.id} className="bg-white rounded-xl shadow border p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{pillar.title}</h3>
                    <p className="text-gray-600 text-sm mt-1">{pillar.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-blue-600 hover:text-blue-800 p-1">
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => handleDeletePillar(pillar.id)}
                      className="text-red-600 hover:text-red-800 p-1"
                    >
                      <Trash2 size={16} />
                    </button>
              </div>
            </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-800">Sub-Pillars ({pillar.skillup_sub_pillars.length})</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {pillar.skillup_sub_pillars.map((subPillar) => (
                      <div key={subPillar.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h5 className="font-medium text-gray-900">{subPillar.title}</h5>
                            <p className="text-gray-600 text-xs mt-1">{subPillar.description}</p>
                          </div>
                          <div className="flex gap-1">
                            <button className="text-blue-600 hover:text-blue-800 p-1">
                              <Edit size={14} />
                            </button>
                            <button 
                              onClick={() => handleDeleteSubPillar(subPillar.id)}
                              className="text-red-600 hover:text-red-800 p-1"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {subPillar.skill_up_levels?.length || 0} levels configured
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredPillars.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">No skillups found. {search ? 'Try a different search term.' : 'Upload a CSV file to get started.'}</div>
          </div>
        )}
      </div>
    </div>
  )
}
