"use client"

import type React from "react"
import { useState } from "react"
import { Search, PlusCircle, UploadCloud, X, Plus, Minus, FileText } from "lucide-react"

const dummyBreaks = [
  { id: 1, title: "Box Breathing", duration: "5 min", type: "Breathwork", canHaveSkillUp: true },
  { id: 2, title: "Deep Breathing", duration: "7 min", type: "Breathwork", canHaveSkillUp: true },
  { id: 3, title: "Mindful Listening", duration: "10 min", type: "Stillness", canHaveSkillUp: true },
  { id: 4, title: "Quick Meditation", duration: "3 min", type: "Stillness", canHaveSkillUp: true },
]

export default function SkillUpManager() {
  const [search, setSearch] = useState("")
  const [showAddSkillUp, setShowAddSkillUp] = useState(false)
  const [showImport, setShowImport] = useState(false)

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

  const skillUpEligibleBreaks = dummyBreaks.filter((b) => b.canHaveSkillUp)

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

  const addLevel = (subPillarIndex: number) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subPillarIndex
          ? {
              ...sp,
              levels: [
                ...sp.levels,
                {
                  skill_up_level: sp.levels.length === 1 ? "Deepening" : "Integration",
                  breaks: [""],
                },
              ],
            }
          : sp,
      ),
    }))
  }

  const updateLevel = (subPillarIndex: number, levelIndex: number, field: string, value: any) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subPillarIndex
          ? {
              ...sp,
              levels: sp.levels.map((level, j) => (j === levelIndex ? { ...level, [field]: value } : level)),
            }
          : sp,
      ),
    }))
  }

  const addBreakToLevel = (subPillarIndex: number, levelIndex: number) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subPillarIndex
          ? {
              ...sp,
              levels: sp.levels.map((level, j) =>
                j === levelIndex ? { ...level, breaks: [...level.breaks, ""] } : level,
              ),
            }
          : sp,
      ),
    }))
  }

  const updateBreakInLevel = (subPillarIndex: number, levelIndex: number, breakIndex: number, value: string) => {
    setSkillUpForm((prev) => ({
      ...prev,
      subPillars: prev.subPillars.map((sp, i) =>
        i === subPillarIndex
          ? {
              ...sp,
              levels: sp.levels.map((level, j) =>
                j === levelIndex
                  ? {
                      ...level,
                      breaks: level.breaks.map((breakItem, k) => (k === breakIndex ? value : breakItem)),
                    }
                  : level,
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

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      console.log("Importing CSV:", file.name)
      setShowImport(false)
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
          <button
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <UploadCloud size={18} /> Import CSV
          </button>
        </div>
      </div>

      {/* Add SkillUp Form */}
      {showAddSkillUp && (
        <div className="bg-white rounded-xl shadow-lg border p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Add New SkillUp</h3>
            <button onClick={() => setShowAddSkillUp(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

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

          {/* Sub-Pillars */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-md font-medium text-gray-800">Sub-Pillars</h4>
              <button
                onClick={addSubPillar}
                className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200"
              >
                <Plus size={16} /> Add Sub-Pillar
              </button>
            </div>

            {skillUpForm.subPillars.map((subPillar, subIndex) => (
              <div key={subIndex} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div className="flex gap-2 items-start">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sub-Pillar {subIndex + 1}</label>
                    <input
                      type="text"
                      value={subPillar.sub_pillar}
                      onChange={(e) => updateSubPillar(subIndex, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="e.g., Reset Your Nervous System"
                    />
                  </div>
                  {skillUpForm.subPillars.length > 1 && (
                    <button
                      onClick={() => removeSubPillar(subIndex)}
                      className="mt-6 p-1 text-red-500 hover:text-red-700"
                    >
                      <Minus size={16} />
                    </button>
                  )}
                </div>

                {/* Levels */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h5 className="text-sm font-medium text-gray-700">Levels</h5>
                    {subPillar.levels.length < 3 && (
                      <button
                        onClick={() => addLevel(subIndex)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                      >
                        <Plus size={14} /> Add Level
                      </button>
                    )}
                  </div>

                  {subPillar.levels.map((level, levelIndex) => (
                    <div key={levelIndex} className="bg-gray-50 rounded-lg p-3 space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Level</label>
                        <select
                          value={level.skill_up_level}
                          onChange={(e) => updateLevel(subIndex, levelIndex, "skill_up_level", e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="Foundation">Foundation</option>
                          <option value="Deepening">Deepening</option>
                          <option value="Integration">Integration</option>
                        </select>
                      </div>

                      {/* Breaks for this level */}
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
                              {skillUpEligibleBreaks.map((eligibleBreak) => (
                                <option key={eligibleBreak.id} value={eligibleBreak.title}>
                                  {eligibleBreak.title} ({eligibleBreak.duration})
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

      {/* Import CSV Form */}
      {showImport && (
        <div className="bg-white rounded-xl shadow-lg border p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Import SkillUp CSV</h3>
            <button onClick={() => setShowImport(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Choose a CSV file to import skillups</p>
              <p className="text-xs text-gray-500">
                Expected format: skill_up_pillar, Status, skill_up_level, sub_pillar, break_name, etc.
              </p>
              <input type="file" accept=".csv" onChange={handleImportCSV} className="hidden" id="skillup-csv-upload" />
              <label
                htmlFor="skillup-csv-upload"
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

        <div className="bg-white rounded-xl shadow p-6 space-y-4">
          <div className="font-bold text-gray-700">Breathwork Mastery</div>
          <div className="text-sm text-gray-600">Sub-Pillar: Reset Your Nervous System</div>

          <div className="space-y-4">
            <div className="border-l-4 border-teal-500 pl-4">
              <div className="text-sm font-medium text-teal-700 mb-2">Level: Foundation</div>
              <ul className="text-sm list-disc list-inside text-gray-700 space-y-1">
                <li>No-Screen Gratitude Breath (5 min)</li>
                <li>Open Window Breathe (5 min)</li>
                <li>Mini Breathwork Boost (5 min)</li>
              </ul>
              <div className="text-sm mt-2 text-gray-600">
                Status: Completed |<span className="text-green-600 ml-1">Active</span>
              </div>
            </div>

            <div className="border-l-4 border-indigo-500 pl-4">
              <div className="text-sm font-medium text-indigo-700 mb-2">Level: Deepening</div>
              <ul className="text-sm list-disc list-inside text-gray-700">
                <li>Breath of Fire (2 min)</li>
              </ul>
              <div className="text-sm mt-2 text-gray-600">
                Status: In Progress |<span className="text-orange-600 ml-1">Locked</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button className="text-sm text-blue-600 hover:underline">Edit</button>
            <button className="text-sm text-red-600 hover:underline">Delete</button>
            <button className="text-sm text-green-600 hover:underline">Preview</button>
          </div>
        </div>
      </div>
    </div>
  )
}
