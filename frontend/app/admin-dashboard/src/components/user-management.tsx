"use client"

import { useState } from "react"
import { Search, BarChart2, Timer, XCircle } from "lucide-react"

const dummyUsers = [
  {
    id: 1,
    name: "Alice Walker",
    email: "alice@example.com",
    status: "Active",
    hasActiveBreak: true,
    activeBreak: "Box Breathing - 5 min",
  },
  {
    id: 2,
    name: "Bob Stone",
    email: "bob@example.com",
    status: "Banned",
    hasActiveBreak: false,
    activeBreak: null,
  },
  {
    id: 3,
    name: "Carla Diaz",
    email: "carla@example.com",
    status: "Active",
    hasActiveBreak: false,
    activeBreak: null,
  },
]

export default function UserManagement() {
  const [search, setSearch] = useState("")

  const filteredUsers = dummyUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) || user.email.toLowerCase().includes(search.toLowerCase()),
  )

  const handleResetBreak = (userId: number) => {
    console.log(`Resetting break for user ${userId}`)
  }

  const handleToggleUserStatus = (userId: number, currentStatus: string) => {
    console.log(`Toggling status for user ${userId} from ${currentStatus}`)
  }

  return (
    <div className="px-12 py-10 bg-gray-50 min-h-screen space-y-10">
      <h1 className="text-3xl font-bold text-gray-800">User Management</h1>

      <div className="relative w-full max-w-lg">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-teal-50 text-gray-700 text-left">
            <tr>
              <th className="px-8 py-4">#</th>
              <th className="px-8 py-4">Name</th>
              <th className="px-8 py-4">Email</th>
              <th className="px-8 py-4">Status</th>
              <th className="px-8 py-4">Active Break</th>
              <th className="px-8 py-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user, index) => (
              <tr key={user.id} className="border-t text-sm hover:bg-gray-50 transition">
                <td className="px-8 py-4 whitespace-nowrap">{index + 1}</td>
                <td className="px-8 py-4 whitespace-nowrap">{user.name}</td>
                <td className="px-8 py-4 whitespace-nowrap">{user.email}</td>
                <td className="px-8 py-4">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      user.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {user.status}
                  </span>
                </td>
                <td className="px-8 py-4">
                  {user.hasActiveBreak ? (
                    <div className="space-y-1">
                      <div className="text-green-600 inline-flex items-center gap-1">
                        <Timer size={16} /> {user.activeBreak}
                      </div>
                      <button
                        onClick={() => handleResetBreak(user.id)}
                        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                      >
                        <XCircle size={14} /> Reset Break
                      </button>
                    </div>
                  ) : (
                    <div className="text-gray-400">No</div>
                  )}
                </td>
                <td className="px-8 py-4 space-x-2">
                  <button className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
                    <BarChart2 size={16} /> Analytics
                  </button>
                  <button
                    onClick={() => handleToggleUserStatus(user.id, user.status)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    {user.status === "Active" ? "Ban" : "Unban"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
