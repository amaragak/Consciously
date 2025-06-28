// Updated Integration section with breadcrumb path, progress bar, and badges
import React from "react";

export default function IntegrationPage() {
  return (
    <div className="bg-[#0b0f10] text-white min-h-screen py-10 px-[6.91%] font-poppins">
      <div className="text-sm text-gray-400 mb-4">Breathwork Mastery &gt; Reset Your Nervous System &gt; Integration</div>
      <h1 className="text-5xl font-bold leading-tight mb-4">
        Integration <span className="text-green-400">Breaks</span>
      </h1>
      <p className="text-gray-300 text-base max-w-xl mb-6">
        These integration sessions help you apply your breath practice into everyday situations — enhancing clarity, calm, and presence throughout the day.
      </p>

      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <p className="text-sm text-gray-300">Your Progress</p>
          <div className="w-[20rem] bg-gray-700 rounded-full h-3">
            <div className="bg-green-500 h-3 rounded-full" style={{ width: "30%" }}></div>
          </div>
          <p className="text-sm text-gray-300">30%</p>
        </div>
        <div className="flex gap-4 mt-4">
          <div className="w-12 h-12 rounded-full bg-yellow-300 flex items-center justify-center text-xl">💫</div>
          <div className="w-12 h-12 rounded-full bg-white/10 blur-sm opacity-40 flex items-center justify-center text-xl">🛑</div>
          <div className="w-12 h-12 rounded-full bg-white/10 blur-sm opacity-40 flex items-center justify-center text-xl">🫁</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <BreakCard title="Micro Pause" icon="💫" description="Use quick mindful pauses to reset your nervous system during busy moments." duration={3} timesCompleted={1} bgColor="bg-[#2c1a25]" />
        <BreakCard title="Boundary Breath" icon="🛑" description="Practice setting boundaries with clarity using conscious breath pauses." duration={7} timesCompleted={1} bgColor="bg-[#1f2d38]" />
        <BreakCard title="Breath & Body Scan" icon="🫁" description="Tune into your whole body through layered breath awareness." duration={6} timesCompleted={1} bgColor="bg-[#1a2e2a]" />
      </div>
    </div>
  );
}

function BreakCard({ title, icon, description, duration, timesCompleted, bgColor }) {
  return (
    <div className={`rounded-2xl ${bgColor} px-6 pt-5 pb-4 w-full shadow-sm relative`}>
      <div className="absolute top-4 right-4 text-sm bg-gray-800 text-gray-200 rounded-full px-3 py-0.5 font-medium">
        {duration} min
      </div>
      <div className="text-lg font-bold mb-1 flex items-center gap-2 text-white">
        <span className="text-xl">{icon}</span> {title}
      </div>
      <p className="text-sm text-gray-300 mb-4 leading-snug">{description}</p>
      <button className="w-full rounded-xl bg-[#104f3e] text-white py-2 text-sm font-semibold hover:bg-[#0c3d2f] transition">
        Start Break
      </button>
      <div className="text-xs text-green-400 mt-2">✅ {timesCompleted}x completed</div>
    </div>
  );
}
