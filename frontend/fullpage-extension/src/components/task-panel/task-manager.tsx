import type React from "react"
import { useState, useRef, useEffect } from "react"
import {
  ChevronDown,
  ChevronRight,
  Flag,
  Calendar,
  CalendarDays,
  ClipboardList,
  Circle,
  X,
  Plus,
  List,
  CheckCircle,
} from "lucide-react"
import { TasksService, Task as ServiceTask, Subtask as ServiceSubtask } from '../../services/TasksService'

// Type definitions
interface Subtask {
  id: number
  title: string
  completed: boolean
  priority: number | null
  category: string | null
  status: string
  date: string | null
}

interface Task {
  id: number
  title: string
  status: string
  priority: number | null
  date: string | null
  category: string | null
  note: string
  showNote: boolean
  subtasks: Subtask[]
  expanded: boolean
  completed: boolean
}

// Constants
const priorities = [
  { value: 1, label: "High", color: "text-red-500" },
  { value: 2, label: "Medium", color: "text-yellow-500" },
  { value: 3, label: "Low", color: "text-green-500" },
  { value: null, label: "None", color: "text-gray-400" },
]

const getStatusColor = (status: string): string => {
  switch (status) {
    case "in-progress":
      return "text-yellow-500" // Yellow for Progress
    case "done":
      return "text-green-500" // Green for Done
    case "todo":
    default:
      return "text-blue-500" // Blue for To Do
  }
}

const dateOptions = [
  { value: "today", label: "Today", emoji: "📅" },
  { value: "tomorrow", label: "Tomorrow", emoji: "📆" },
  { value: "later", label: "Later", emoji: "📋" },
]

// Helper function to save and restore caret position
const saveCaretPosition = (element: HTMLElement): number | null => {
  const selection = window.getSelection()
  if (selection && selection.rangeCount > 0) {
    const range = selection.getRangeAt(0)
    if (range.commonAncestorContainer.parentNode === element || range.commonAncestorContainer === element) {
      return range.startOffset
    }
  }
  return null
}

const restoreCaretPosition = (element: HTMLElement, position: number | null) => {
  if (position === null) return
  const selection = window.getSelection()
  const range = document.createRange()
  if (element.childNodes.length > 0) {
    // Ensure the node exists and position is within bounds
    const textNode = element.childNodes[0]
    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      const length = textNode.textContent?.length ?? 0
      range.setStart(textNode, Math.min(position, length))
      range.collapse(true)
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
      }
    }
  } else {
    // Handle empty elements
    range.setStart(element, 0)
    range.collapse(true)
    if (selection) {
      selection.removeAllRanges()
      selection.addRange(range)
    }
  }
}

interface TaskManagerProps {
  isOpen: boolean
  onClose: () => void
}

const TaskManager: React.FC<TaskManagerProps> = ({ isOpen, onClose }) => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentView, setCurrentView] = useState<string | null>("today") // Default to 'today'
  const tasksService = TasksService.getInstance()

  // Load tasks when component opens
  useEffect(() => {
    if (isOpen) {
      loadTasks()
    }
  }, [isOpen, currentView])

  const loadTasks = async () => {
    try {
      setLoading(true)
      setError(null)
      
      let result
      if (currentView === 'today') {
        result = await tasksService.getTasksForToday()
      } else if (currentView === 'all') {
        result = await tasksService.getTasks({ limit: 100 })
      } else {
        // Map date values to actual dates
        const dateMap: Record<string, string> = {
          'today': new Date().toISOString().split('T')[0],
          'tomorrow': new Date(Date.now() + 86400000).toISOString().split('T')[0],
          'later': '' // Handle later separately
        }
        
        if (currentView && dateMap[currentView]) {
          result = await tasksService.getTasks({ date: dateMap[currentView], limit: 100 })
        } else {
          result = await tasksService.getTasks({ limit: 100 })
        }
      }
      
      // Convert service tasks to local task format
      const convertedTasks: Task[] = result.tasks.map((serviceTask, index) => ({
        id: parseInt(serviceTask.taskId) || index + 1,
        title: serviceTask.text,
        status: serviceTask.completed ? 'done' : 'todo',
        priority: serviceTask.priority === 'high' ? 1 : serviceTask.priority === 'medium' ? 2 : serviceTask.priority === 'low' ? 3 : null,
        date: mapDateFromService(serviceTask.date),
        category: serviceTask.category || null,
        note: '',
        showNote: false,
        subtasks: (serviceTask.subtasks || []).map((sub, subIndex) => ({
          id: parseInt(sub.id) || subIndex + 1,
          title: sub.text,
          completed: sub.completed,
          priority: null,
          category: null,
          status: sub.completed ? 'done' : 'todo',
          date: null
        })),
        expanded: false,
        completed: serviceTask.completed
      }))
      
      setTasks(convertedTasks)
    } catch (err) {
      console.error('Error loading tasks:', err)
      setError('Failed to load tasks')
      // Start with empty tasks if backend fails
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  const mapDateFromService = (serviceDate: string): string => {
    const today = new Date().toISOString().split('T')[0]
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
    
    if (serviceDate === today) return 'today'
    if (serviceDate === tomorrow) return 'tomorrow'
    return 'later'
  }

  const mapDateToService = (localDate: string | null): string => {
    if (!localDate) return new Date().toISOString().split('T')[0]
    
    const dateMap: Record<string, string> = {
      'today': new Date().toISOString().split('T')[0],
      'tomorrow': new Date(Date.now() + 86400000).toISOString().split('T')[0],
      'later': new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0] // 1 week from now
    }
    
    return dateMap[localDate] || new Date().toISOString().split('T')[0]
  }

  const [addingNewTask, setAddingNewTask] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskPriority, setNewTaskPriority] = useState<number | null>(null)
  const [newTaskDate, setNewTaskDate] = useState<string | null>(null)
  const [addingSubtaskTo, setAddingSubtaskTo] = useState<number | null>(null)
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("")
  const [newSubtaskPriority, setNewSubtaskPriority] = useState<number | null>(null)
  const [newSubtaskDate, setNewSubtaskDate] = useState<string | null>(null)
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState("")
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [reorderMode, setReorderMode] = useState(false) // Not used in this version, but kept for potential future use
  const [draggedTask, setDraggedTask] = useState<Task | null>(null) // Not used
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null) // Not used

  const newTaskRef = useRef<HTMLInputElement>(null)
  const subtaskInputRef = useRef<HTMLInputElement>(null)
  const editInputRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const caretPositionRef = useRef<number | null>(null)

  // Filter tasks
  const activeTasks = tasks.filter(
    (t) => !t.completed && (currentView && currentView !== "all" ? t.date === currentView : true),
  )
  const completedTasks = tasks.filter(
    (t) => t.completed && (currentView && currentView !== "all" ? t.date === currentView : true),
  )

  // Effects
  useEffect(() => {
    if (addingNewTask && newTaskRef.current) {
      newTaskRef.current.focus()
    }
  }, [addingNewTask])

  useEffect(() => {
    if (addingSubtaskTo && subtaskInputRef.current) {
      subtaskInputRef.current.focus()
    }
  }, [addingSubtaskTo])

  useEffect(() => {
    if ((editingTaskId || editingSubtaskId) && editInputRef.current) {
      editInputRef.current.focus()
      // Set cursor to the end of the text
      const range = document.createRange()
      const sel = window.getSelection()
      if (editInputRef.current.childNodes.length > 0) {
        range.selectNodeContents(editInputRef.current.childNodes[0])
      } else {
        range.selectNodeContents(editInputRef.current)
      }
      range.collapse(false) // false to collapse to end
      if (sel) {
        sel.removeAllRanges()
        sel.addRange(range)
      }
    }
  }, [editingTaskId, editingSubtaskId, editValue]) // Added editValue to re-run effect if content changes externally

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        if (!(event.target as Element).closest(".dropdown-container")) {
          setActiveDropdown(null)
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  if (!isOpen) return null

  const getPriorityIcon = (priority: number | null) => {
    const p = priorities.find((p) => p.value === priority)
    return (
      <Flag
        className={`w-3.5 h-3.5 ${p?.color || "text-gray-400"}`}
        fill={priority !== null ? "currentColor" : "none"}
      />
    )
  }

  const getDateIcon = (value: string | null, colored = false) => {
    const activeColor = (val: string) => {
      if (val === "today") return "text-red-500"
      if (val === "tomorrow") return "text-orange-500"
      if (val === "later") return "text-purple-500"
      return "text-gray-600" // Default for non-colored
    }
    const iconColor = colored ? activeColor(value || "") : "text-gray-400"

    switch (value) {
      case "today":
        return <Calendar className={`w-3.5 h-3.5 ${iconColor}`} />
      case "tomorrow":
        return <CalendarDays className={`w-3.5 h-3.5 ${iconColor}`} />
      case "later":
        return <ClipboardList className={`w-3.5 h-3.5 ${iconColor}`} />
      default:
        return <Calendar className="w-3.5 h-3.5 text-gray-300" /> // Default for no date
    }
  }

  // Task management functions
  const handleNewTask = async () => {
    if (newTaskTitle.trim()) {
      try {
        setLoading(true)
        
        // Create task in backend
        const taskData = {
          text: newTaskTitle,
          priority: (newTaskPriority === 1 ? 'high' : newTaskPriority === 2 ? 'medium' : newTaskPriority === 3 ? 'low' : 'medium') as 'low' | 'medium' | 'high',
          completed: false,
          date: mapDateToService(newTaskDate || (currentView && currentView !== "all" ? currentView : null))
        }
        
        const createdTask = await tasksService.createTask(taskData)
        
        // Convert to local format and add to state
        const newTask: Task = {
          id: parseInt(createdTask.taskId) || Date.now(),
          title: createdTask.text,
          priority: newTaskPriority,
          status: "todo",
          date: newTaskDate || (currentView && currentView !== "all" ? currentView : null),
          category: null,
          note: "",
          showNote: false,
          subtasks: [],
          expanded: false,
          completed: false,
        }

        setTasks([...tasks, newTask])
        setNewTaskTitle("")
        setNewTaskPriority(null)
        setNewTaskDate(null)
        setAddingNewTask(false)
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur()
        }
      } catch (err) {
        console.error('Error creating task:', err)
        setError('Failed to create task')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleNewSubtask = (parentId: number) => {
    if (newSubtaskTitle.trim()) {
      const newSubtask: Subtask = {
        id: Date.now(),
        title: newSubtaskTitle,
        status: "todo",
        priority: newSubtaskPriority,
        completed: false,
        date: newSubtaskDate,
        category: null,
      }

      setTasks(
        tasks.map((task) => {
          if (task.id === parentId) {
            return {
              ...task,
              subtasks: [...task.subtasks, newSubtask],
              expanded: true,
            }
          }
          return task
        }),
      )

      setNewSubtaskTitle("")
      setNewSubtaskPriority(null)
      setNewSubtaskDate(null)
      setAddingSubtaskTo(null)
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }
  }

  const startEditingTask = (taskId: number, currentTitle: string) => {
    setEditingTaskId(taskId)
    setEditValue(currentTitle)
  }

  const startEditingSubtask = (parentId: number, subtaskId: number, currentTitle: string) => {
    setEditingSubtaskId(`${parentId}-${subtaskId}`)
    setEditValue(currentTitle)
  }

  const saveTaskEdit = () => {
    if (editingTaskId) {
      // Allow saving empty title
      setTasks(tasks.map((task) => (task.id === editingTaskId ? { ...task, title: editValue } : task)))
    }
    setEditingTaskId(null)
    setEditValue("")
    setTimeout(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }, 0)
  }

  const saveSubtaskEdit = () => {
    if (editingSubtaskId) {
      // Allow saving empty title
      const [parentId, subtaskId] = editingSubtaskId.split("-").map(Number)
      setTasks(
        tasks.map((task) => {
          if (task.id === parentId) {
            return {
              ...task,
              subtasks: task.subtasks.map((subtask) =>
                subtask.id === subtaskId ? { ...subtask, title: editValue } : subtask,
              ),
            }
          }
          return task
        }),
      )
    }
    setEditingSubtaskId(null)
    setEditValue("")
    setTimeout(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }, 0)
  }

  const cancelEdit = () => {
    setEditingTaskId(null)
    setEditingSubtaskId(null)
    setEditValue("")
    setTimeout(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }, 0)
  }

  const toggleTaskStatus = (id: number) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === id) {
          let newStatus = "todo"
          if (task.status === "todo") newStatus = "in-progress"
          else if (task.status === "in-progress") newStatus = "done"

          const isCompleting = newStatus === "done"
          return {
            ...task,
            completed: isCompleting,
            status: newStatus,
            subtasks: task.subtasks.map((sub) => ({
              ...sub,
              completed: isCompleting,
              status: isCompleting ? "done" : sub.status,
            })),
          }
        }
        return task
      }),
    )
  }

  const updateTaskProperty = (taskId: number, property: keyof Task, value: any) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === taskId) {
          const updatedTask = { ...task, [property]: value }
          if (property === "status") {
            if (value === "done") {
              updatedTask.completed = true
              updatedTask.subtasks = task.subtasks.map((sub) => ({
                ...sub,
                completed: true,
                status: "done",
              }))
            } else {
              updatedTask.completed = false
            }
          }
          if (property === "date" && value) {
            // setCurrentView(value); // Don't change currentView automatically
          }
          return updatedTask
        }
        return task
      }),
    )
    setActiveDropdown(null)
  }

  const updateSubtaskProperty = (parentId: number, subtaskId: number, property: keyof Subtask, value: any) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === parentId) {
          const updatedSubtasks = task.subtasks.map((subtask) => {
            if (subtask.id === subtaskId) {
              const updated = { ...subtask, [property]: value }
              if (property === "status") {
                if (value === "done") {
                  updated.completed = true
                } else {
                  updated.completed = false
                }
              }
              return updated
            }
            return subtask
          })

          const allSubtasksCompleted = updatedSubtasks.length > 0 && updatedSubtasks.every((sub) => sub.completed)

          if (property === "date" && value) {
            // setCurrentView(value); // Don't change currentView automatically
          }

          return {
            ...task,
            subtasks: updatedSubtasks,
            completed: allSubtasksCompleted,
            status: allSubtasksCompleted ? "done" : task.completed ? "todo" : task.status,
          }
        }
        return task
      }),
    )
    setActiveDropdown(null)
  }

  const deleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  const deleteSubtask = (parentId: number, subtaskId: number) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === parentId) {
          return {
            ...task,
            subtasks: task.subtasks.filter((subtask) => subtask.id !== subtaskId),
          }
        }
        return task
      }),
    )
  }

  const renderTask = (task: Task, isCompleted = false, index: number, totalTasks: number) => (
    <div key={task.id} className="bg-white rounded-lg shadow-sm p-3 mb-2">
      <div className={`flex items-center gap-2 py-1 px-0.5 group`}>
        {/* Status Toggle */}
        <div className="dropdown-container relative">
          <button
            onClick={() =>
              setActiveDropdown(activeDropdown === `task-status-${task.id}` ? null : `task-status-${task.id}`)
            }
            className="flex-shrink-0"
          >
            <Circle className={`w-4 h-4 ${getStatusColor(task.status)}`} fill="currentColor" strokeWidth={0} />
          </button>
          {activeDropdown === `task-status-${task.id}` && (
            <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 min-w-[140px]">
              <div className="py-2">
                <button
                  onClick={() => updateTaskProperty(task.id, "status", "todo")}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-100 text-sm w-full text-left text-slate-700"
                >
                  <Circle className="w-3.5 h-3.5 text-blue-500" fill="currentColor" strokeWidth={0} />
                  <span>To Do</span>
                </button>
                <button
                  onClick={() => updateTaskProperty(task.id, "status", "in-progress")}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-100 text-sm w-full text-left text-slate-700"
                >
                  <Circle className="w-3.5 h-3.5 text-yellow-500" fill="currentColor" strokeWidth={0} />
                  <span>Progress</span>
                </button>
                <button
                  onClick={() => updateTaskProperty(task.id, "status", "done")}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-100 text-sm w-full text-left text-slate-700"
                >
                  <Circle className="w-3.5 h-3.5 text-green-500" fill="currentColor" strokeWidth={0} />
                  <span>Completed</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Task Content */}
        <div className="min-w-0">
          <div className="flex items-center gap-1 flex-wrap">
            {/* Title */}
            {editingTaskId === task.id ? (
              <div
                ref={editInputRef}
                contentEditable
                suppressContentEditableWarning={true}
                onInput={(e) => {
                  const element = e.currentTarget
                  const caretPos = saveCaretPosition(element)
                  caretPositionRef.current = caretPos
                  const text = element.textContent || ""
                  setEditValue(text)
                  setTimeout(() => {
                    restoreCaretPosition(element, caretPositionRef.current)
                  }, 0)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    saveTaskEdit()
                  }
                  if (e.key === "Escape") {
                    e.preventDefault()
                    cancelEdit()
                  }
                }}
                onBlur={saveTaskEdit}
                className={`text-sm rounded focus:outline-none focus:ring-1 focus:ring-teal-400 min-w-0 text-slate-800 font-medium`}
                style={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}
              >
                {editValue}
              </div>
            ) : (
              <span
                onDoubleClick={() => startEditingTask(task.id, task.title)}
                className={`text-sm cursor-text rounded select-none min-w-0 ${
                  task.completed ? "text-slate-500 line-through" : "text-slate-800"
                } font-medium`}
                style={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}
              >
                {task.title}
              </span>
            )}

            {/* Priority */}
            <div className="dropdown-container relative">
              <button
                onClick={() =>
                  setActiveDropdown(activeDropdown === `priority-${task.id}` ? null : `priority-${task.id}`)
                }
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
              >
                {task.priority ? getPriorityIcon(task.priority) : <Flag className="w-3.5 h-3.5 text-gray-300" />}
              </button>
              {activeDropdown === `priority-${task.id}` && (
                <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 min-w-[120px]">
                  {task.priority && (
                    <button
                      onClick={() => updateTaskProperty(task.id, "priority", null)}
                      className="absolute top-1 right-1 p-0.5 hover:bg-slate-100 rounded"
                    >
                      <X className="w-3 h-3 text-gray-400" />
                    </button>
                  )}
                  <div className={task.priority ? "pt-4" : ""}>
                    {priorities.map((priority) => (
                      <button
                        key={priority.value || "none"}
                        onClick={() => updateTaskProperty(task.id, "priority", priority.value)}
                        className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-100 text-sm w-full text-left text-slate-700"
                      >
                        <Flag
                          className={`w-3.5 h-3.5 ${priority.color}`}
                          fill={priority.value !== null ? "currentColor" : "none"}
                        />
                        <span>{priority.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Date */}
            <div className="dropdown-container relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === `date-${task.id}` ? null : `date-${task.id}`)}
                className="flex items-center gap-1 text-xs text-slate-500 hover:bg-slate-100 px-1.5 py-0.5 rounded-md"
              >
                {task.date ? (
                  <>
                    {getDateIcon(task.date, !!task.date)}
                    <span className="text-slate-600">{dateOptions.find((d) => d.value === task.date)?.label}</span>
                  </>
                ) : (
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                )}
              </button>
              {activeDropdown === `date-${task.id}` && (
                <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 min-w-[120px]">
                  {task.date && (
                    <button
                      onClick={() => updateTaskProperty(task.id, "date", null)}
                      className="absolute top-1 right-1 p-0.5 hover:bg-slate-100 rounded"
                    >
                      <X className="w-3 h-3 text-gray-400" />
                    </button>
                  )}
                  <div className={task.date ? "pt-4" : ""}>
                    <button
                      onClick={() => updateTaskProperty(task.id, "date", "today")}
                      className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 text-xs w-full text-left text-slate-700"
                    >
                      <Calendar className="w-3.5 h-3.5 text-red-500" />
                      <span>Today</span>
                    </button>
                    <button
                      onClick={() => updateTaskProperty(task.id, "date", "tomorrow")}
                      className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 text-xs w-full text-left text-slate-700"
                    >
                      <CalendarDays className="w-3.5 h-3.5 text-orange-500" />
                      <span>Tomorrow</span>
                    </button>
                    <button
                      onClick={() => updateTaskProperty(task.id, "date", "later")}
                      className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 text-xs w-full text-left text-slate-700"
                    >
                      <ClipboardList className="w-3.5 h-3.5 text-purple-500" />
                      <span>Later</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expand/Collapse */}
        <button
          onClick={() => setTasks(tasks.map((t) => (t.id === task.id ? { ...t, expanded: !t.expanded } : t)))}
          className={`flex-shrink-0 w-4 h-4 ${task.subtasks.length > 0 ? "visible" : "invisible"} p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100`}
        >
          {task.expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>

        {/* Task Actions */}
        <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
          <button
            onClick={() => setAddingSubtaskTo(task.id)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
            title="Add subtask"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => deleteTask(task.id)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
            title="Delete task"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Subtasks */}
      {task.expanded && task.subtasks.length > 0 && (
        <div className="ml-6 relative">
          <div className="absolute left-2 top-0 bottom-0 w-px bg-gray-200"></div>
          <div className="absolute left-2 top-4 w-3 h-px bg-gray-200"></div>
          {task.subtasks.map((subtask, subIndex) => (
            <div key={subtask.id} className={`relative`}>
              <div className="absolute left-2 top-4 w-3 h-px bg-gray-200"></div>
              <div className="flex items-center gap-2 py-1 px-0.5 pl-6 hover:bg-slate-50 rounded-md group">
                <div className="dropdown-container relative">
                  <button
                    onClick={() =>
                      setActiveDropdown(
                        activeDropdown === `subtask-status-${task.id}-${subtask.id}`
                          ? null
                          : `subtask-status-${task.id}-${subtask.id}`,
                      )
                    }
                    className="flex-shrink-0"
                  >
                    <Circle
                      className={`w-3.5 h-3.5 ${getStatusColor(subtask.status)}`}
                      fill="currentColor"
                      strokeWidth={0}
                    />
                  </button>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1 flex-wrap">
                    {editingSubtaskId === `${task.id}-${subtask.id}` ? (
                      <div
                        ref={editInputRef}
                        contentEditable
                        suppressContentEditableWarning={true}
                        onInput={(e) => {
                          const element = e.currentTarget
                          const caretPos = saveCaretPosition(element)
                          caretPositionRef.current = caretPos
                          const text = element.textContent || ""
                          setEditValue(text)
                          setTimeout(() => {
                            restoreCaretPosition(element, caretPositionRef.current)
                          }, 0)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            saveSubtaskEdit()
                          }
                          if (e.key === "Escape") {
                            e.preventDefault()
                            cancelEdit()
                          }
                        }}
                        onBlur={saveSubtaskEdit}
                        className={`text-sm rounded focus:outline-none focus:ring-1 focus:ring-blue-400 min-w-0 text-slate-800 font-medium`}
                        style={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}
                      >
                        {editValue}
                      </div>
                    ) : (
                      <span
                        onDoubleClick={() => startEditingSubtask(task.id, subtask.id, subtask.title)}
                        className={`text-sm cursor-text rounded select-none min-w-0 ${
                          subtask.completed ? "text-slate-500 line-through" : "text-slate-700"
                        } font-medium`}
                        style={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}
                      >
                        {subtask.title}
                      </span>
                    )}
                    {/* Subtask Priority */}
                    {subtask.priority && (
                      <div className="dropdown-container relative">
                        <button
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === `priority-sub-${task.id}-${subtask.id}`
                                ? null
                                : `priority-sub-${task.id}-${subtask.id}`,
                            )
                          }
                          className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
                        >
                          {getPriorityIcon(subtask.priority)}
                        </button>
                        {activeDropdown === `priority-sub-${task.id}-${subtask.id}` && (
                          <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 min-w-[120px]">
                            <button
                              onClick={() => updateSubtaskProperty(task.id, subtask.id, "priority", null)}
                              className="absolute top-1 right-1 p-0.5 hover:bg-slate-100 rounded"
                            >
                              <X className="w-3 h-3 text-gray-400" />
                            </button>
                            <div className="pt-4">
                              {priorities.map((priority) => (
                                <button
                                  key={priority.value || "none"}
                                  onClick={() => updateSubtaskProperty(task.id, subtask.id, "priority", priority.value)}
                                  className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 text-xs w-full text-left text-slate-700"
                                >
                                  <Flag
                                    className={`w-3.5 h-3.5 ${priority.color}`}
                                    fill={priority.value !== null ? "currentColor" : "none"}
                                  />
                                  <span>{priority.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    {/* Subtask Date */}
                    {subtask.date && (
                      <div className="dropdown-container relative">
                        <button
                          onClick={() =>
                            setActiveDropdown(
                              activeDropdown === `date-sub-${task.id}-${subtask.id}`
                                ? null
                                : `date-sub-${task.id}-${subtask.id}`,
                            )
                          }
                          className="flex items-center gap-1 text-xs text-slate-500 hover:bg-slate-100 px-1.5 py-0.5 rounded-md"
                        >
                          {getDateIcon(subtask.date, !!subtask.date)}
                          <span className="text-slate-600">
                            {dateOptions.find((d) => d.value === subtask.date)?.label}
                          </span>
                        </button>
                        {activeDropdown === `date-sub-${task.id}-${subtask.id}` && (
                          <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 min-w-[120px]">
                            <button
                              onClick={() => updateSubtaskProperty(task.id, subtask.id, "date", null)}
                              className="absolute top-1 right-1 p-0.5 hover:bg-slate-100 rounded"
                            >
                              <X className="w-3 h-3 text-gray-400" />
                            </button>
                            <div className="pt-4">
                              <button
                                onClick={() => updateSubtaskProperty(task.id, subtask.id, "date", "today")}
                                className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 text-xs w-full text-left text-slate-700"
                              >
                                <Calendar className="w-3.5 h-3.5 text-red-500" />
                                <span>Today</span>
                              </button>
                              <button
                                onClick={() => updateSubtaskProperty(task.id, subtask.id, "date", "tomorrow")}
                                className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 text-xs w-full text-left text-slate-700"
                              >
                                <CalendarDays className="w-3.5 h-3.5 text-orange-500" />
                                <span>Tomorrow</span>
                              </button>
                              <button
                                onClick={() => updateSubtaskProperty(task.id, subtask.id, "date", "later")}
                                className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 text-xs w-full text-left text-slate-700"
                              >
                                <ClipboardList className="w-3.5 h-3.5 text-purple-500" />
                                <span>Later</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
                  <button
                    onClick={() => deleteSubtask(task.id, subtask.id)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
                    title="Delete subtask"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Subtask Input */}
      {addingSubtaskTo === task.id && (
        <div className="ml-6 relative">
          <div className="absolute left-2 top-0 w-px bg-gray-200" style={{ height: "calc(100% - 1.5rem)" }}></div>
          <div className="absolute left-2 top-4 w-3 h-px bg-gray-200"></div>
          <div>
            <div className="flex items-center gap-2 py-1 px-0.5 pl-6">
              <Circle
                className={`w-3.5 h-3.5 ${getStatusColor("todo")} flex-shrink-0`}
                fill="currentColor"
                strokeWidth={0}
              />
              <input
                ref={subtaskInputRef}
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleNewSubtask(task.id)
                  if (e.key === "Escape") {
                    setAddingSubtaskTo(null)
                    setNewSubtaskTitle("")
                    setNewSubtaskPriority(null)
                    setNewSubtaskDate(null)
                  }
                }}
                onBlur={(e) => {
                  // Only clear if input is empty and not submitting
                  if (
                    !e.relatedTarget ||
                    (e.relatedTarget && !(e.relatedTarget as HTMLElement).closest(".add-task-controls"))
                  ) {
                    if (!newSubtaskTitle.trim()) {
                      setAddingSubtaskTo(null)
                      setNewSubtaskTitle("")
                      setNewSubtaskPriority(null)
                      setNewSubtaskDate(null)
                    }
                  }
                }}
                placeholder="Add subtask"
                className="text-sm text-slate-700 placeholder-slate-400 bg-transparent focus:outline-none"
                style={{ width: `${Math.max(newSubtaskTitle.length, 10) + 2}ch`, minWidth: "100px", maxWidth: "250px" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const getHeaderTitle = () => {
    switch (currentView) {
      case null:
        return "All Tasks"
      case "today":
        return "Today Tasks"
      case "tomorrow":
        return "Tomorrow Tasks"
      case "later":
        return "Later Tasks"
      default:
        return "Tasks"
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[480px] h-[500px] bg-white rounded-2xl shadow-lg overflow-hidden flex">
      {/* Left Vertical Navigation */}
      <div className={`w-14 bg-gray-50 flex flex-col items-center py-6 gap-3 transition-all duration-300`}>
        <button
          onClick={() => setCurrentView(null)} // "All Tasks"
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            currentView === null ? "bg-teal-600 text-white" : "text-teal-600"
          }`}
          title="All Tasks"
        >
          <List className="w-5 h-5" />
        </button>

        <button
          onClick={() => setCurrentView("today")}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            currentView === "today" ? "bg-teal-600 text-white" : "text-teal-600"
          }`}
          title="Today Tasks"
        >
          <Calendar className="w-5 h-5" />
        </button>

        <button
          onClick={() => setCurrentView("tomorrow")}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            currentView === "tomorrow" ? "bg-teal-600 text-white" : "text-teal-600"
          }`}
          title="Tomorrow Tasks"
        >
          <CalendarDays className="w-5 h-5" />
        </button>

        <button
          onClick={() => setCurrentView("later")}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            currentView === "later" ? "bg-teal-600 text-white" : "text-teal-600"
          }`}
          title="Later Tasks"
        >
          <ClipboardList className="w-5 h-5" />
        </button>

        <div className="flex-1" />

        {/* Daily Log / Coming Soon Placeholder */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400"
          title="Daily Log (Coming Soon)"
        >
          <CheckCircle className="w-5 h-5" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-gray-900">{getHeaderTitle()}</h2>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 overflow-y-auto min-h-[300px]">
          {/* Active Tasks */}
          <div className="space-y-2 mb-4">
            {activeTasks.length === 0 && currentView === "today" && (
              <div className="text-center py-8 text-gray-400">
                <div className="mb-2">{getDateIcon(currentView, true)}</div>
                <p className="text-sm">
                  No tasks for {dateOptions.find((d) => d.value === currentView)?.label.toLowerCase()}
                </p>
              </div>
            )}
            {activeTasks.length === 0 && currentView !== "today" && (
              <div className="text-center py-8 text-gray-400">
                <div className="mb-2">{getDateIcon(currentView, true)}</div>
                <p className="text-sm">
                  No tasks for {dateOptions.find((d) => d.value === currentView)?.label.toLowerCase()} yet.
                </p>
              </div>
            )}
            {activeTasks.map((task, index) => renderTask(task, false, index, activeTasks.length))}

            {/* New Task Input */}
            {addingNewTask ? (
              <div className="mt-2 bg-white rounded-lg shadow-sm p-3">
                <div className="flex items-center gap-2 py-1 px-0.5">
                  <Circle
                    className={`w-4 h-4 ${getStatusColor("todo")} flex-shrink-0`}
                    fill="currentColor"
                    strokeWidth={0}
                  />
                  <input
                    ref={newTaskRef}
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleNewTask()
                      if (e.key === "Escape") {
                        setAddingNewTask(false)
                        setNewTaskTitle("")
                        setNewTaskPriority(null)
                        setNewTaskDate(null)
                      }
                    }}
                    onBlur={(e) => {
                      // Only clear if input is empty and not submitting
                      if (
                        !e.relatedTarget ||
                        (e.relatedTarget && !(e.relatedTarget as HTMLElement).closest(".add-task-controls"))
                      ) {
                        if (!newTaskTitle.trim()) {
                          setAddingNewTask(false)
                          setNewTaskTitle("")
                          setNewTaskPriority(null)
                          setNewTaskDate(null)
                        }
                      }
                    }}
                    placeholder="Add task"
                    className="text-sm text-slate-700 placeholder-slate-400 bg-transparent focus:outline-none flex-1 py-0"
                  />
                </div>
              </div>
            ) : (
              <button
                onClick={() => setAddingNewTask(true)}
                className="flex items-center gap-2 w-full text-left px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">Add Task</span>
              </button>
            )}
          </div>

          {/* Completed Section */}
          {completedTasks.length > 0 && (
            <>
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs text-slate-500 font-medium">Completed</span>
                </div>
              </div>

              <div className="space-y-2 bg-gray-50 rounded-lg p-2">
                {completedTasks.map((task, index) => renderTask(task, true, index, completedTasks.length))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default TaskManager
