import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Plus, Clock } from "lucide-react"

interface EnhancedTaskPopupProps {
  isOpen: boolean
  onClose: () => void
  onSave: (task: any) => void
  labels: any[]
  statusFields: any[]
}

export default function EnhancedTaskPopup({ isOpen, onClose, onSave, labels, statusFields }: EnhancedTaskPopupProps) {
  const [taskName, setTaskName] = useState("")
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null)
  const [selectedLabels, setSelectedLabels] = useState<string[]>([])
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const [subtasks, setSubtasks] = useState<string[]>([""])
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [estimatedDuration, setEstimatedDuration] = useState(25)

  const priorities = [
    { id: "high", name: "High", color: "bg-red-100 text-red-700", icon: "⚠" },
    { id: "medium", name: "Medium", color: "bg-yellow-100 text-yellow-700", icon: "●" },
    { id: "low", name: "Low", color: "bg-green-100 text-green-700", icon: "●" },
  ]

  const addSubtaskField = () => {
    if (subtasks.length < 10) {
      setSubtasks([...subtasks, ""])
    }
  }

  const updateSubtaskField = (index: number, value: string) => {
    const updatedSubtasks = [...subtasks]
    updatedSubtasks[index] = value
    setSubtasks(updatedSubtasks)
  }

  const removeSubtaskField = (index: number) => {
    if (subtasks.length > 1) {
      setSubtasks(subtasks.filter((_, i) => i !== index))
    }
  }

  const toggleLabel = (labelId: string) => {
    setSelectedLabels((prev) => (prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId]))
  }

  const handleSave = () => {
    if (taskName.trim()) {
      const newTask = {
        id: Date.now().toString(),
        name: taskName,
        priority: selectedPriority,
        labels: selectedLabels,
        status: selectedStatus,
        subtasks: subtasks.filter((s) => s.trim()),
        startTime,
        endTime,
        estimatedDuration,
        createdAt: new Date(),
      }
      onSave(newTask)

      // Reset form
      setTaskName("")
      setSelectedPriority(null)
      setSelectedLabels([])
      setSelectedStatus(null)
      setSubtasks([""])
      setStartTime("")
      setEndTime("")
      setEstimatedDuration(25)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-6 w-[500px] max-h-[80vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Create New Task</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Task Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Task Name</label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="Enter task description"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
              autoFocus
            />
          </div>

          {/* Priority Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <div className="flex gap-2">
              {priorities.map((priority) => (
                <button
                  key={priority.id}
                  onClick={() => setSelectedPriority(selectedPriority === priority.id ? null : priority.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedPriority === priority.id
                      ? `${priority.color} ring-2 ring-blue-500`
                      : `${priority.color} hover:opacity-80`
                  }`}
                >
                  {priority.icon} {priority.name}
                </button>
              ))}
            </div>
          </div>

          {/* Labels Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Labels</label>
            <div className="flex flex-wrap gap-2">
              {labels.map((label) => (
                <button
                  key={label.id}
                  onClick={() => toggleLabel(label.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedLabels.includes(label.id)
                      ? `${label.color} ring-2 ring-blue-500`
                      : `${label.color} hover:opacity-80`
                  }`}
                >
                  {label.name}
                </button>
              ))}
            </div>
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="flex flex-wrap gap-2">
              {statusFields.map((status) => (
                <button
                  key={status.id}
                  onClick={() => setSelectedStatus(selectedStatus === status.id ? null : status.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedStatus === status.id
                      ? "bg-gray-200 text-gray-800 ring-2 ring-blue-500"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {status.name}
                </button>
              ))}
            </div>
          </div>

          {/* Time Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Time (Optional)</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Time (Optional)</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Estimated Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Duration</label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(Number(e.target.value))}
                min="5"
                max="240"
                className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <span className="text-sm text-gray-700">minutes</span>
              <Clock className="w-4 h-4 text-gray-400" />
            </div>
          </div>

          {/* Subtasks Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subtasks (Optional)</label>
            <div className="space-y-2">
              {subtasks.map((subtask, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={subtask}
                    onChange={(e) => updateSubtaskField(index, e.target.value)}
                    placeholder={`Subtask ${index + 1}`}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  {subtasks.length > 1 && (
                    <button onClick={() => removeSubtaskField(index)} className="text-red-500 hover:text-red-700 p-2">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {subtasks.length < 10 && (
                <button
                  onClick={addSubtaskField}
                  className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add Subtask
                </button>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button onClick={handleSave} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white">
              Save Task
            </Button>
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
