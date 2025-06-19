// Completed SkillUpDetailPage with full component and collapsible creator + video play button + full flow
"use client"
import React, { useState } from "react";
import { Trophy, Lock, Volume2, PlayCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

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

export default function SkillUpDetailPage({ title, onBack }) {
  const [showMarkDesc, setShowMarkDesc] = useState(false);

  return (
    <div className="bg-[#0b0f10] text-white max-h-screen overflow-y-auto font-poppins px-[6.91%] pt-[3.5%] pb-10">
      <div className="text-sm text-gray-400 mb-4">Breathwork Mastery &gt; Reset Your Nervous System</div>

      <div className="flex flex-col md:flex-row md:items-start gap-6 mb-6">
        <div className="flex-1">
          <h1 className="text-5xl font-bold leading-tight mb-4">
            Reset Your <span className="text-green-400">Nervous System</span>
          </h1>
          <p className="text-gray-300 text-base max-w-xl">
            Learn to regulate your body's response to stress and activate its relaxation response. This course will guide you through practices that help you calm your mind, balance your body, and build resilience.
          </p>
        </div>
        <div className="relative rounded-3xl w-full md:w-[420px] aspect-video bg-gradient-to-tr from-[#0a2f24] via-[#0b3b2d] to-[#083228] border border-green-800 shadow-2xl overflow-hidden">
          <div className="absolute inset-0 backdrop-blur-[2px] backdrop-brightness-[0.8] rounded-3xl" />
          <button className="absolute inset-0 flex items-center justify-center">
            <PlayCircle className="w-16 h-16 text-white/80 hover:text-white transition" />
          </button>
        </div>
      </div>

      <div className="flex justify-end items-center gap-2 mb-6">
        <span className="text-sm text-gray-300 font-medium">By Mark</span>
        <button className="bg-white/10 text-white px-4 py-1 rounded-full text-sm flex items-center gap-2 hover:bg-white/20">
          <Volume2 className="w-4 h-4" /> Play Audio
        </button>
      </div>

      <div className="border-t border-gray-700 pt-8">
        <Card className="bg-[#111416] border border-gray-800 p-6 shadow-xl mb-8">
          <CardContent className="p-0 flex flex-col gap-6">
            <div className="flex justify-between items-start flex-wrap">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-3 flex items-center gap-2 text-white">
                  <Trophy className="w-5 h-5 text-yellow-400" /> Master This Consciously
                </h3>
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-sm text-gray-400">Progress</p>
                  <div className="w-[25rem] bg-gray-700 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: "70%" }}></div>
                  </div>
                  <p className="text-sm text-gray-400">70%</p>
                </div>
                <p className="text-sm text-yellow-500">✅ Complete Foundation to unlock</p>
                <p className="text-sm text-gray-400 mt-1">Completed Breaks: Box Breathing, Doodle Break</p>
              </div>
              <div className="flex gap-4 mt-6 md:mt-0">
                <div className="w-24 h-24 rounded-full bg-yellow-200 flex items-center justify-center text-4xl">🌿</div>
                <div className="w-24 h-24 rounded-full bg-white/10 blur-sm opacity-40 flex items-center justify-center text-4xl">💜</div>
                <div className="w-24 h-24 rounded-full bg-white/10 blur-sm opacity-40 flex items-center justify-center text-4xl">⛰</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#111416] border border-gray-800 p-6 shadow-xl mb-12 cursor-pointer" onClick={() => setShowMarkDesc(!showMarkDesc)}>
          <CardContent className="p-0 flex flex-col gap-4 items-start">
            <h3 className="text-2xl font-bold text-white mb-3">Creators</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-900 rounded-full flex items-center justify-center text-white text-lg font-semibold">M</div>
              <span className="text-sm text-white">Mark</span>
            </div>
            {showMarkDesc && (
              <div className="mt-4 bg-white/10 rounded-xl p-4 text-sm text-gray-200">
                Mark is a co-creator of the Consciously course series. He blends self-regulation techniques, deep rest practices, and nature-based prompts to support a calmer work rhythm. His work integrates conscious design with daily recovery.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center mb-6">
          <h3 className="text-3xl font-bold mb-2">Foundation</h3>
          <p className="text-sm text-gray-400">Start here to build your base with essential breathwork techniques.</p>
          <button className="mt-4 text-sm text-green-400 hover:underline">View All</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-center">
          <BreakCard title="Box Breathing" icon="⏱️" description="A simple but powerful breathing flow to tame overwhelm or anxiety." duration={5} timesCompleted={12} bgColor="bg-[#1a2e2a]" />
          <BreakCard title="Doodle Break" icon="🖍️" description="Take a few minutes to doodle and set your creativity free." duration={3} timesCompleted={6} bgColor="bg-[#2f2614]" />
          <BreakCard title="Gratitude Journaling" icon="💚" description="A short time to reflect on what you're grateful for." duration={5} timesCompleted={8} bgColor="bg-[#2f2614]" />
        </div>

        <div className="mt-12 text-center">
          <h3 className="text-3xl font-bold mb-6">Deepening</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-center">
            {[
              "🌀",
              "🌿",
              "🔥"
            ].map((icon, idx) => (
              <div key={idx} className="relative rounded-2xl px-6 pt-5 pb-4 w-full bg-white/5 border border-white/10 shadow-inner backdrop-blur-md">
                <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                  <Lock className="text-white opacity-80" size={28} />
                </div>
                <div className="text-lg font-bold mb-1 flex items-center gap-2 text-white opacity-40">
                  <span className="text-xl">{icon}</span> Locked Break
                </div>
                <p className="text-sm text-gray-300 mb-4 leading-snug opacity-30">
                  Unlock this session by completing all Foundation practices.
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center">
          <h3 className="text-3xl font-bold mb-6">Integration</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-center">
            {[
              "💫",
              "🛑",
              "🫁"
            ].map((icon, idx) => (
              <div key={idx} className="relative rounded-2xl px-6 pt-5 pb-4 w-full bg-white/5 border border-white/10 shadow-inner backdrop-blur-md">
                <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                  <Lock className="text-white opacity-80" size={28} />
                </div>
                <div className="text-lg font-bold mb-1 flex items-center gap-2 text-white opacity-40">
                  <span className="text-xl">{icon}</span> Locked Break
                </div>
                <p className="text-sm text-gray-300 mb-4 leading-snug opacity-30">
                  Complete Deepening to access these advanced practices.
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center">
          <h3 className="text-3xl font-bold mb-2">Other Suggested Pillars</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-center">
            {[
              "Focus Flow",
              "Stillness Mastery",
              "Creative Sparks"
            ].map((title, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 p-6 rounded-2xl text-white text-center text-lg font-semibold">
                {title}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
