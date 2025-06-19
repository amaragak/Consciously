"use client"
import { PieChart, Pie, Cell, BarChart as ReBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

const pieData = [
  { name: "Focus", value: 25, color: "#2DD4BF" },
  { name: "Calm", value: 20, color: "#FACC15" },
  { name: "Energize", value: 20, color: "#FB923C" },
  { name: "Reset", value: 20, color: "#A78BFA" },
]

const barData = [
  { name: "M", users: 40 },
  { name: "T", users: 55 },
  { name: "W", users: 65 },
  { name: "T", users: 75 },
  { name: "F", users: 90 },
  { name: "S", users: 100 },
  { name: "S", users: 60 },
]

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-10 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 flex flex-col items-center text-center shadow">
          <div className="text-5xl">🧘‍♂️</div>
          <div className="text-4xl font-bold text-gray-900">312</div>
          <div className="text-sm text-gray-600 mt-2">Total Users</div>
        </div>

        <div className="bg-white rounded-xl p-6 flex flex-col items-center text-center shadow">
          <div className="text-5xl">📤</div>
          <div className="text-4xl font-bold text-gray-900">1,254</div>
          <div className="text-sm text-gray-600 mt-2">Breaks Uploaded</div>
        </div>

        <div className="bg-white rounded-xl p-6 flex flex-col items-center text-center shadow">
          <div className="text-5xl">🌬️</div>
          <div className="text-md font-semibold mt-3">Breathing Exercise</div>
          <div className="text-sm text-gray-600">Top Break Used</div>
        </div>

        <div className="bg-white rounded-xl p-6 flex flex-col items-center text-center shadow">
          <div className="text-5xl">⏱️</div>
          <div className="text-4xl font-bold text-gray-900">849h</div>
          <div className="text-sm text-gray-600 mt-2">Total Break Time</div>
        </div>

        <div className="bg-white rounded-xl p-6 flex flex-col text-center shadow">
          <div className="text-sm font-semibold text-gray-700 mb-2">Total Breaks Taken</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} label>
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 text-xs text-gray-500">Focus • Calm • Energize • Reset</div>
        </div>

        <div className="bg-white rounded-xl p-6 flex flex-col text-center shadow">
          <div className="text-sm font-semibold text-gray-700 mb-2">Daily Active Users</div>
          <ResponsiveContainer width="100%" height={200}>
            <ReBarChart data={barData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="users" fill="#34D399" radius={[4, 4, 0, 0]} />
            </ReBarChart>
          </ResponsiveContainer>
          <div className="mt-2 text-xs text-gray-500">Mon to Sun Overview</div>
        </div>
      </div>
    </div>
  )
}
