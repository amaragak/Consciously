"use client"
import { useState } from "react"
import { ArrowLeft, Lock } from "lucide-react"
import { Award, PieChart, Settings } from "lucide-react"
import SkillUpDetailPage from "./skill-detail-page" // Import the new component

// Using Lucide React icons instead of react-icons for consistency
const GiLotus = () => (
  <svg className="w-full h-full" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C8.5 2 6 4.5 6 8c0 2.5 1.5 4.5 3.5 5.5C8.5 14.5 8 15.5 8 16.5c0 2.5 2 4.5 4 4.5s4-2 4-4.5c0-1-0.5-2-1.5-3C16.5 12.5 18 10.5 18 8c0-3.5-2.5-6-6-6z" />
  </svg>
)

const GiMeditation = () => (
  <svg className="w-full h-full" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 4c-2.2 0-4 1.8-4 4v6c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-6c0-2.2-1.8-4-4-4z" />
  </svg>
)

const GiSonicBoom = () => (
  <svg className="w-full h-full" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
)

// Icons for skill detail page - these are no longer directly used in the skill detail view
// but are kept here as they might be used elsewhere or for future re-introduction.
const GiWindSlap = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 8l4-4 4 4-4 4-4-4zm10 0l4-4 4 4-4 4-4-4zM8 13l4-4 4 4-4 4-4-4z" />
  </svg>
)

const GiInfinity = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.6 6.62c-1.44 0-2.8.56-3.77 1.53L12 10.66 10.48 9.14A5.39 5.39 0 0 0 6.4 6.62C2.85 6.62 0 9.47 0 13s2.85 6.38 6.4 6.38c1.44 0 2.8-.56 3.77-1.53L12 16.34l1.52 1.52c.97.97 2.33 1.53 3.77 1.53 3.55 0 6.4-2.85 6.4-6.38s-2.85-6.38-6.4-6.38z" />
  </svg>
)

function PracticeDashboard({ pillar, onBack }) {
  const [selectedCard, setSelectedCard] = useState(null)

  const handleCardClick = (title) => {
    console.log(`Card clicked: ${title}`)
    setSelectedCard(title)
  }

  const handleBackToMain = () => {
    setSelectedCard(null)
  }

  // Removed skillData object as it's now handled within SkillUpDetailPage

  // If a card is selected, show the new SkillUpDetailPage
  if (selectedCard) {
    return <SkillUpDetailPage title={selectedCard} onBack={handleBackToMain} />
  }

  // Main dashboard view
  return (
    <div className="h-full text-slate-900 font-['Inter',sans-serif] flex flex-col relative bg-[#fefcf8]">
      {/* Light overlay for better readability */}
      <div className="absolute inset-0 bg-white/40 backdrop-blur-sm"></div>

      <div className="relative z-10 h-full flex flex-col">
        {/* Blur overlay for entire content */}
        <div className="blur-sm pointer-events-none h-full">
          {/* Main Content */}
          <div className="flex-1 flex flex-col p-6 h-full">
            {/* Header Title */}
            <div className="flex justify-center mb-6 relative">
              <button
                onClick={onBack}
                className="absolute left-0 top-4 p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-900" />
              </button>

              <div className="flex flex-col items-center text-center">
                <h1 className="text-4xl font-bold text-slate-900">Breathwork Mastery</h1>
                <p className="text-sm text-slate-600 mt-2">Cultivate calm and presence through conscious breathing</p>
              </div>

              <div className="absolute right-16 top-10 flex items-center gap-4 text-4xl text-teal-600">
                <details className="relative group">
                  <summary className="list-none focus:outline-none cursor-pointer">
                    <Award className="w-8 h-8 hover:scale-110 transition-transform" />
                  </summary>
                  <div className="absolute top-12 right-0 bg-white/95 backdrop-blur-md text-slate-900 rounded-xl p-4 shadow-xl w-[22rem] z-50 border border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-yellow-600">🏆 Badges</h3>
                      <span className="text-teal-600 text-sm cursor-pointer">View All</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-yellow-100 text-yellow-900 p-3 rounded-lg text-center border border-yellow-200">
                        <div className="text-2xl">⭐</div>
                        <p className="mt-1 text-sm font-medium">First Breath</p>
                      </div>
                      <div className="bg-blue-100 text-blue-900 p-3 rounded-lg text-center border border-blue-200">
                        <div className="text-2xl">🔵</div>
                        <p className="mt-1 text-sm font-medium">Consistency</p>
                      </div>
                      <div className="bg-slate-100 text-slate-400 p-3 rounded-lg text-center border border-slate-200">
                        <div className="text-2xl">🔒</div>
                        <p className="mt-1 text-sm font-medium">Locked</p>
                      </div>
                      <div className="bg-slate-100 text-slate-400 p-3 rounded-lg text-center border border-slate-200">
                        <div className="text-2xl">🔒</div>
                        <p className="mt-1 text-sm font-medium">Locked</p>
                      </div>
                    </div>
                  </div>
                </details>

                <details className="relative group">
                  <summary className="list-none focus:outline-none cursor-pointer">
                    <PieChart className="w-8 h-8 hover:scale-110 transition-transform" />
                  </summary>
                  <div className="absolute top-12 right-0 bg-slate-800/90 backdrop-blur-md text-white rounded-xl p-6 shadow-xl w-60 flex flex-col items-center z-50 border border-slate-700/50">
                    <p className="text-md font-semibold text-teal-300 mb-3">Your Journey</p>
                    <div className="relative w-32 h-32">
                      <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="45" stroke="rgb(51 65 85)" strokeWidth="10" fill="none" />
                        <circle
                          cx="60"
                          cy="60"
                          r="45"
                          stroke="url(#gradient)"
                          strokeWidth="10"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray={`${60 * 2.827} ${(100 - 60) * 2.827}`}
                          className="transition-all duration-700"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgb(20 184 166)" />
                            <stop offset="100%" stopColor="rgb(34 211 238)" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-white">
                        60%
                      </div>
                    </div>
                  </div>
                </details>

                <details className="relative group">
                  <summary className="list-none focus:outline-none cursor-pointer">
                    <Settings className="w-8 h-8 hover:scale-110 transition-transform" />
                  </summary>
                  <div className="absolute top-12 right-0 bg-slate-800/90 backdrop-blur-md text-white rounded-xl p-4 shadow-xl w-[20rem] z-50 border border-slate-700/50">
                    <h3 className="text-lg font-semibold mb-4 text-white">Practice Log</h3>
                    <div className="flex justify-between text-sm text-gray-300 mb-2">
                      <span>Fri</span>
                      <span>May 17</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-300 mb-2">
                      <span>Sat</span>
                      <span>May 18</span>
                    </div>
                    <div className="bg-slate-900/60 p-3 rounded-lg border border-teal-500/60 mb-2">
                      <p className="text-teal-400 text-sm font-medium">Today</p>
                      <p className="text-white font-semibold">Box Breathing</p>
                      <p className="text-xs text-gray-400 mt-1">100 Breathing • 80 min</p>
                    </div>
                    <div className="flex justify-between text-sm text-gray-300 mb-2">
                      <span>Sun</span>
                      <span>May 19</span>
                    </div>
                    <div className="text-sm text-white ml-4">Deep Belly Breathing (3 times)</div>
                    <div className="flex justify-between text-sm text-gray-300 mt-2">
                      <span>Fri</span>
                      <span>May 17</span>
                    </div>
                    <div className="text-sm text-gray-500 ml-4">No pr.</div>
                  </div>
                </details>
              </div>
            </div>

            {/* Sub Pillars as Vertical Cards with Progress */}
            <div className="flex flex-col gap-6">
              <button
                className="w-11/12 mx-auto rounded-2xl bg-gradient-to-r from-purple-100 to-pink-100 p-8 shadow-lg text-left border border-purple-200"
              >
                <div className="flex items-center gap-6">
                  <div className="text-purple-600 w-16 h-16">
                    <GiLotus />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-3xl font-bold text-slate-900">Reset your nervous system</h3>
                    <div className="w-full bg-purple-200 rounded-full h-4 mt-4">
                      <div className="bg-purple-400 h-4 rounded-full w-[75%] transition-all duration-500"></div>
                    </div>
                  </div>
                </div>
              </button>

              <button
                className="w-11/12 mx-auto rounded-2xl bg-gradient-to-r from-emerald-100 to-teal-100 p-8 shadow-lg text-left border border-emerald-200"
              >
                <div className="flex items-center gap-6">
                  <div className="text-teal-600 w-16 h-16">
                    <GiMeditation />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-3xl font-bold text-slate-900">Anchor into calm</h3>
                    <div className="w-full bg-teal-200 rounded-full h-4 mt-4">
                      <div className="bg-teal-400 h-4 rounded-full w-[50%] transition-all duration-500"></div>
                    </div>
                  </div>
                </div>
              </button>

              <button
                className="w-11/12 mx-auto rounded-2xl bg-gradient-to-r from-indigo-100 to-blue-100 p-8 shadow-lg text-left border border-indigo-200"
              >
                <div className="flex items-center gap-6">
                  <div className="text-indigo-600 w-16 h-16">
                    <GiSonicBoom />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-3xl font-bold text-slate-900">Wake without stimulants</h3>
                    <div className="w-full bg-indigo-200 rounded-full h-4 mt-4">
                      <div className="bg-indigo-400 h-4 rounded-full w-[30%] transition-all duration-500"></div>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Coming Soon Overlay - Centered and positioned properly */}
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center p-8 bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md mx-auto">
            <div className="mb-4">
              <Lock className="w-12 h-12 text-teal-600 mx-auto mb-4" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Coming Soon</h3>
            <p className="text-slate-600 text-lg">Skill up sections are currently under development</p>
            <div className="mt-4 px-6 py-2 bg-teal-50 rounded-lg border border-teal-100">
              <span className="text-teal-700 text-sm font-medium">Stay tuned for updates!</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PracticeDashboard
