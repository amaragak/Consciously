import { createContext, useContext, useState, type ReactNode } from "react"

interface Subtask {
  id: string
  text: string
  completed: boolean
  label?: string
  status?: string
  priority?: string
  duration?: string
}

interface Task {
  id: string
  text: string
  completed: boolean
  priority?: string
  labels?: string[]
  status?: string
  createdAt: Date
  completedAt?: Date
  subtasks?: Subtask[]
  duration?: number
  date?: string // Add this line
}

interface LogEntry {
  id: string
  text: string
  timestamp: Date
  taskId?: string
  label?: string
  labelColor?: string
}

interface Label {
  id: string
  name: string
  color: string
}

interface Status {
  id: string
  name: string
}

interface TaskContextType {
  // Tasks
  tasks: Task[]
  addTask: (
    text: string,
    priority?: string | null,
    labels?: string[],
    status?: string | null,
    subtasks?: string[],
    duration?: number,
  ) => void
  toggleTask: (id: string) => void
  removeTask: (id: string) => void
  updateTaskPriority: (id: string, priority: string | null) => void
  updateTaskStatus: (id: string, status: string | null) => void
  reorderTasks: (startIndex: number, endIndex: number) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  addSubtask: (taskId: string, subtask: Subtask) => void
  deleteSubtask: (taskId: string, subtaskId: string) => void
  getCurrentTask: () => Task | null
  updateTaskLabels: (id: string, labels: string[]) => void
  updateTaskDate: (id: string, date: string | null) => void
  updateTaskText: (id: string, text: string) => void

  // Log entries
  logEntries: LogEntry[]
  addLogEntry: (text: string, taskId?: string) => void
  removeLogEntry: (id: string) => void

  // Labels and Status
  labels: Label[]
  addLabel: (name: string, color: string) => void
  removeLabel: (id: string) => void
  statusFields: Status[]
  addStatus: (name: string) => void
  removeStatus: (id: string) => void

  // UI state
  activeView: "tasks" | "log" | "settings"
  setActiveView: (view: "tasks" | "log" | "settings") => void

  // Completion animation
  showCompletionAnimation: boolean
  setShowCompletionAnimation: (show: boolean) => void
}

const TaskContext = createContext<TaskContextType | undefined>(undefined)

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])
  const [activeView, setActiveView] = useState<"tasks" | "log" | "settings">("tasks")
  const [showCompletionAnimation, setShowCompletionAnimation] = useState(false)

  // Default labels and status
  const [labels, setLabels] = useState<Label[]>([
    { id: "1", name: "creative", color: "bg-gray-100 text-gray-700" },
    { id: "2", name: "admin", color: "bg-green-100 text-green-700" },
    { id: "3", name: "waiting", color: "bg-orange-100 text-orange-700" },
  ])

  const [statusFields, setStatusFields] = useState<Status[]>([
    { id: "1", name: "To do" },
    { id: "2", name: "In Progress" },
    { id: "3", name: "Waiting" },
  ])

  const addTask = (
    text: string,
    priority?: string | null,
    labels?: string[],
    status?: string | null,
    subtasks?: string[],
    duration?: number,
  ) => {
    const taskSubtasks: Subtask[] =
      subtasks
        ?.filter((s) => s.trim())
        .map((subtaskText) => ({
          id: Date.now().toString() + Math.random(),
          text: subtaskText.trim(),
          completed: false,
        })) || []

    const newTask: Task = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      priority: priority || undefined,
      labels: labels || undefined,
      status: status || undefined,
      createdAt: new Date(),
      subtasks: taskSubtasks.length > 0 ? taskSubtasks : [],
      duration: duration || undefined,
    }
    setTasks([...tasks, newTask])
  }

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === id && !task.completed) {
          // Task is being completed
          const completedTask = { ...task, completed: true, completedAt: new Date() }

          // Add to log entries
          addLogEntry(`Completed: ${task.text}`, task.id)

          // Show completion animation
          setShowCompletionAnimation(true)
          setTimeout(() => setShowCompletionAnimation(false), 2000)

          return completedTask
        }
        return task.id === id ? { ...task, completed: !task.completed } : task
      }),
    )
  }

  const removeTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  const updateTaskPriority = (id: string, priority: string | null) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, priority: priority || undefined } : task)))
  }

  const updateTaskStatus = (id: string, status: string | null) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, status: status || undefined } : task)))
  }

  const reorderTasks = (startIndex: number, endIndex: number) => {
    const incompleteTasks = tasks.filter((task) => !task.completed)
    const completedTasks = tasks.filter((task) => task.completed)

    const result = Array.from(incompleteTasks)
    const [removed] = result.splice(startIndex, 1)
    result.splice(endIndex, 0, removed)

    setTasks([...result, ...completedTasks])
  }

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === taskId && task.subtasks) {
          return {
            ...task,
            subtasks: task.subtasks.map((subtask) =>
              subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask,
            ),
          }
        }
        return task
      }),
    )
  }

  const addSubtask = (taskId: string, subtask: Subtask) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            subtasks: [...(task.subtasks || []), subtask],
          }
        }
        return task
      }),
    )
  }

  const deleteSubtask = (taskId: string, subtaskId: string) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === taskId && task.subtasks) {
          return {
            ...task,
            subtasks: task.subtasks.filter((subtask) => subtask.id !== subtaskId),
          }
        }
        return task
      }),
    )
  }

  const getCurrentTask = () => {
    const incompleteTasks = tasks.filter((task) => !task.completed)
    return incompleteTasks.length > 0 ? incompleteTasks[0] : null
  }

  const addLogEntry = (text: string, taskId?: string) => {
    const newEntry: LogEntry = {
      id: Date.now().toString(),
      text: text.trim(),
      timestamp: new Date(),
      taskId,
    }
    setLogEntries([newEntry, ...logEntries])
  }

  const removeLogEntry = (id: string) => {
    setLogEntries(logEntries.filter((entry) => entry.id !== id))
  }

  const addLabel = (name: string, color: string) => {
    const newLabel: Label = {
      id: Date.now().toString(),
      name: name.trim().toLowerCase(),
      color,
    }
    setLabels([...labels, newLabel])
  }

  const removeLabel = (id: string) => {
    setLabels(labels.filter((label) => label.id !== id))
  }

  const addStatus = (name: string) => {
    const newStatus: Status = {
      id: Date.now().toString(),
      name: name.trim(),
    }
    setStatusFields([...statusFields, newStatus])
  }

  const removeStatus = (id: string) => {
    setStatusFields(statusFields.filter((status) => status.id !== id))
  }

  const updateTaskLabels = (id: string, labels: string[]) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, labels } : task)))
  }

  const updateTaskDate = (id: string, date: string | null) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, date: date || undefined } : task)))
  }

  const updateTaskText = (id: string, text: string) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, text: text.trim() } : task)))
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        toggleTask,
        removeTask,
        updateTaskPriority,
        updateTaskStatus,
        reorderTasks,
        toggleSubtask,
        addSubtask,
        deleteSubtask,
        getCurrentTask,
        logEntries,
        addLogEntry,
        removeLogEntry,
        labels,
        addLabel,
        removeLabel,
        statusFields,
        addStatus,
        removeStatus,
        activeView,
        setActiveView,
        showCompletionAnimation,
        setShowCompletionAnimation,
        updateTaskLabels,
        updateTaskDate,
        updateTaskText,
      }}
    >
      {children}
    </TaskContext.Provider>
  )
}

export function useTaskContext() {
  const context = useContext(TaskContext)
  if (context === undefined) {
    throw new Error("useTaskContext must be used within a TaskProvider")
  }
  return context
}
