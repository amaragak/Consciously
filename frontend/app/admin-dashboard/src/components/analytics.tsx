"use client"

import { useState } from "react"
import { BarChart2, TrendingUp, Users, Clock, Download } from "lucide-react"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const weeklyData = [
  { day: "Mon", users: 45, breaks: 120, duration: 180 },
  { day: "Tue", users: 52, breaks: 140, duration: 210 },
  { day: "Wed", users: 48, breaks: 135, duration: 195 },
  { day: "Thu", users: 61, breaks: 165, duration: 245 },
  { day: "Fri", users: 55, breaks: 150, duration: 220 },
  { day: "Sat", users: 38, breaks: 95, duration: 145 },
  { day: "Sun", users: 42, breaks: 110, duration: 160 },
]

const breakTypeData = [
  { name: "Breathwork", value: 35, color: "#2DD4BF" },
  { name: "Movement", value: 25, color: "#FACC15" },
  { name: "Stillness", value: 20, color: "#FB923C" },
  { name: "Focus", value: 20, color: "#A78BFA" },
]

const monthlyGrowth = [
  { month: "Jan", users: 120, retention: 85 },
  { month: "Feb", users: 145, retention: 88 },
  { month: "Mar", users: 180, retention: 92 },
  { month: "Apr", users: 220, retention: 89 },
  { month: "May", users: 280, retention: 94 },
  { month: "Jun", users: 312, retention: 91 },
]

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("7d")
  const [selectedMetric, setSelectedMetric] = useState("users")

  return (
    <div className="px-12 py-10 bg-gray-50 min-h-screen space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <BarChart2 size={32} /> Analytics Dashboard
        </h1>

        <div className="flex gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>

          <button className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
            <Download size={18} /> Export Data
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">312</p>
              <p className="text-sm text-green-600 flex items-center gap-1">
                <TrendingUp size={14} /> +12% from last week
              </p>
            </div>
            <div className="p-3 bg-teal-100 rounded-lg">
              <Users className="text-teal-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Sessions</p>
              <p className="text-2xl font-bold text-gray-900">1,254</p>
              <p className="text-sm text-green-600 flex items-center gap-1">
                <TrendingUp size={14} /> +8% from last week
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <BarChart2 className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Session Time</p>
              <p className="text-2xl font-bold text-gray-900">8.5m</p>
              <p className="text-sm text-red-600 flex items-center gap-1">
                <TrendingUp size={14} className="rotate-180" /> -2% from last week
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Clock className="text-purple-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Retention Rate</p>
              <p className="text-2xl font-bold text-gray-900">91%</p>
              <p className="text-sm text-green-600 flex items-center gap-1">
                <TrendingUp size={14} /> +3% from last week
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Activity Chart */}
        <div className="bg-white rounded-xl p-6 shadow border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Weekly Activity</h3>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="px-3 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              <option value="users">Active Users</option>
              <option value="breaks">Break Sessions</option>
              <option value="duration">Total Duration</option>
            </select>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey={selectedMetric} stroke="#2DD4BF" fill="#2DD4BF" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Break Types Distribution */}
        <div className="bg-white rounded-xl p-6 shadow border">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Break Types Distribution</h3>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={breakTypeData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {breakTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Growth Trend */}
        <div className="bg-white rounded-xl p-6 shadow border lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Monthly Growth & Retention</h3>

          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={monthlyGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="users" fill="#34D399" name="New Users" />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="retention"
                stroke="#F59E0B"
                strokeWidth={3}
                name="Retention %"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Analytics Table */}
      <div className="bg-white rounded-xl shadow border">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Detailed Metrics</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Break Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sessions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Completion Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User Rating
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Breathwork</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">438</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">6.2 min</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">94%</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">4.8/5</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Movement</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">312</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">8.1 min</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">89%</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">4.6/5</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Stillness</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">251</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">12.3 min</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">92%</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">4.7/5</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Focus</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">253</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">5.8 min</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">96%</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">4.9/5</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
