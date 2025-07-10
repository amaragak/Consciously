import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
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
  Target,
} from "lucide-react"
import { TasksService, Task as ServiceTask, Subtask as ServiceSubtask } from '../../../services/TasksService'
import { FocusStatsService } from '../../../services/FocusStatsService'
import { BreakStatsService } from '../../../services/BreakStatsService'
import { useLightDarkMode } from '../../../context/light-dark-context'
import { useAppSelector, useAppDispatch } from '../../../store/hooks'
import { setActiveMenu } from '../../../store/slices/pageSlice'
import ReactDOM from 'react-dom'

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
  serviceTaskId: string
  completedAt?: string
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

// Mapping functions
const mapStatusFromService = (serviceStatus: string, completed: boolean): string => {
  if (completed || serviceStatus === 'completed') return 'done'
  if (serviceStatus === 'in-progress') return 'in-progress'
  return 'todo'
}

const mapPriorityFromService = (servicePriority: string): number | null => {
  switch (servicePriority) {
    case 'high': return 1
    case 'medium': return 2
    case 'low': return 3
    default: return null
  }
}

const mapPriorityToService = (localPriority: number | null): string => {
  switch (localPriority) {
    case 1: return 'high'
    case 2: return 'medium'
    case 3: return 'low'
    default: return 'none'
  }
}

const mapDateFromService = (serviceDate: string): string => {
  if (!serviceDate) return 'today' // Default to today if no date
  
  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
  
  console.log(`Mapping date: serviceDate="${serviceDate}", today="${today}", tomorrow="${tomorrow}"`)
  
  // Handle different date formats
  let normalizedDate = serviceDate
  
  // If it's already in YYYY-MM-DD format, use it directly
  if (serviceDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
    normalizedDate = serviceDate
  }
  // If it's an ISO string, extract the date part
  else if (serviceDate.includes('T')) {
    normalizedDate = serviceDate.split('T')[0]
  }
  // If it's one of our keywords, handle it
  else if (['today', 'tomorrow', 'later'].includes(serviceDate)) {
    return serviceDate
  }
  
  console.log(`Normalized date: "${normalizedDate}"`)
  
  if (normalizedDate === today) return 'today'
  if (normalizedDate === tomorrow) return 'tomorrow'
  
  // Check if it's a future date beyond tomorrow
  const serviceTimestamp = new Date(normalizedDate).getTime()
  const tomorrowTimestamp = new Date(tomorrow).getTime()
  const todayTimestamp = new Date(today).getTime()
  
  if (serviceTimestamp > tomorrowTimestamp) {
    return 'later'
  }
  
  // If it's a past date, default to today
  if (serviceTimestamp < todayTimestamp) {
    return 'today'
  }
  
  // Default fallback
  return 'today'
}

const mapDateToService = (localDate: string | null): string => {
  if (!localDate) return new Date().toISOString().split('T')[0]
  
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  const later = new Date(today)
  later.setDate(today.getDate() + 7) // 1 week from now
  
  const dateMap: Record<string, string> = {
    'today': today.toISOString().split('T')[0],
    'tomorrow': tomorrow.toISOString().split('T')[0],
    'later': later.toISOString().split('T')[0]
  }
  
  const mappedDate = dateMap[localDate] || today.toISOString().split('T')[0]
  console.log(`Mapping to service: localDate="${localDate}" -> serviceDate="${mappedDate}"`)
  
  return mappedDate
}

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
  buttonRef?: React.RefObject<HTMLElement>
}

const TaskManager: React.FC<TaskManagerProps> = ({ buttonRef }) => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(state => state.page.activeMenu === 'task-manager');
  const { light, textColor, cardColor, borderColor, textSecondaryColor, sideBarColor, subCardColor } = useLightDarkMode()
  const [allTasks, setAllTasks] = useState<Task[]>([])
  const menuRef = useRef<HTMLDivElement>(null)
  const mouseDownTargetRef = useRef<EventTarget | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentView, setCurrentView] = useState<string | null>("today")
  const tasksService = TasksService.getInstance()
  const focusStatsService = FocusStatsService.getInstance()
  const breakStatsService = BreakStatsService.getInstance()
  const [showMilestoneMenu, setShowMilestoneMenu] = useState(false)

  // Milestone data state
  const [focusAnalytics, setFocusAnalytics] = useState<any>(null)
  const [breakAnalytics, setBreakAnalytics] = useState<any>(null)
  const [milestoneLoading, setMilestoneLoading] = useState(false)

  // Load tasks from local storage when panel opens (instant)
  useEffect(() => {
    if (isOpen) {
      loadTasksFromLocal();
    }
  }, [isOpen])

  // Load milestone data when milestone view is selected
  useEffect(() => {
    if (isOpen && currentView === 'milestone') {
      loadMilestoneData();
    }
  }, [isOpen, currentView])

  // Load milestone data from analytics services
  const loadMilestoneData = async () => {
    try {
      setMilestoneLoading(true);
      
      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split('T')[0];
      
      // Fetch focus analytics for today
      const focusData = await focusStatsService.getSessions({
        startDate: today,
        endDate: today
      });
      
      // Fetch break analytics for today
      const breakData = await breakStatsService.getSessions({
        startDate: today,
        endDate: today
      });
      
      // Calculate focus progress
      const focusSessions = focusData.sessions || [];
      const totalFocusMinutes = focusSessions.reduce((sum: number, session: any) => {
        return sum + (session.duration || 0);
      }, 0) / 60; // Convert seconds to minutes
      
      // Get focus goal from the most recent session or default to 90 minutes
      const focusGoal = focusSessions.length > 0 
        ? (focusSessions[0].focusGoal || 90)
        : 90;
      
      // Calculate break progress
      const breakSessions = breakData.sessions || [];
      const totalBreakMinutes = breakSessions.reduce((sum: number, session: any) => {
        return sum + (session.duration || 0);
      }, 0) / 60; // Convert seconds to minutes
      
      // Get break goal from the most recent session or default to 300 minutes
      const breakGoal = breakSessions.length > 0 
        ? (breakSessions[0].breakGoal || 300)
        : 300;
      
      setFocusAnalytics({
        totalMinutes: totalFocusMinutes,
        goal: focusGoal,
        progress: Math.min((totalFocusMinutes / focusGoal) * 100, 100)
      });
      
      setBreakAnalytics({
        totalMinutes: totalBreakMinutes,
        goal: breakGoal,
        progress: Math.min((totalBreakMinutes / breakGoal) * 100, 100)
      });
      
    } catch (error) {
      console.error('Error loading milestone data:', error);
      // Set default values if loading fails
      setFocusAnalytics({
        totalMinutes: 0,
        goal: 90,
        progress: 0
      });
      setBreakAnalytics({
        totalMinutes: 0,
        goal: 300,
        progress: 0
      });
    } finally {
      setMilestoneLoading(false);
    }
  };

  // Load tasks from local storage (instant)
  const loadTasksFromLocal = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log('Loading tasks from local storage (instant)...');
      const localTasks = await tasksService.getLocalTasks();
      
      if (localTasks.length === 0) {
        // Check if tasks have been initialized
        const isInitialized = await tasksService.isInitialized();
        
        if (!isInitialized) {
          console.log('Tasks not initialized yet, initializing from backend...');
          await initializeTasksFromBackend();
          return;
        } else {
          console.log('Tasks initialized but empty, showing empty state');
          setAllTasks([]);
        }
      } else {
        const convertedTasks: Task[] = localTasks.map(convertServiceTask);
        setAllTasks(convertedTasks);
        console.log('Tasks loaded from local storage:', convertedTasks.length);
      }
    } catch (err) {
      console.error('Error loading tasks from local:', err)
      setError('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  // Initialize tasks from backend (called on first sign-in)
  const initializeTasksFromBackend = async () => {
    try {
      console.log('Initializing tasks from backend...');
      const backendTasks = await tasksService.initializeFromBackend();
      const convertedTasks: Task[] = backendTasks.map(convertServiceTask);
      setAllTasks(convertedTasks);
      console.log('Tasks initialized from backend:', convertedTasks.length);
    } catch (err) {
      console.error('Error initializing tasks:', err)
      setError('Failed to initialize tasks')
    }
  }

  // Legacy method for backward compatibility
  const loadAllTasksOnce = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Check if already initialized
      const isInitialized = await tasksService.isInitialized();
      
      if (!isInitialized) {
        // First time: initialize from backend
        await initializeTasksFromBackend();
      } else {
        // Subsequent loads: use local storage only
        await loadTasksFromLocal();
      }
    } catch (err) {
      console.error('Error loading tasks:', err)
      setError('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  // Debug function to refresh tasks
  const refreshTasks = async () => {
    console.log('Manually refreshing tasks...')
    setAllTasks([])
  }

  // Memoize filtered tasks to prevent infinite re-renders
  const filteredTasks = useMemo(() => {
    let filtered: Task[] = []
    
    switch (currentView) {
      case 'today':
        filtered = allTasks.filter(task => task.date === 'today' && !task.completed)
        break
      case 'tomorrow':
        filtered = allTasks.filter(task => task.date === 'tomorrow' && !task.completed)
        break
      case 'later':
        filtered = allTasks.filter(task => task.date === 'later' && !task.completed)
        break
      case null: // All tasks
        filtered = allTasks.filter(task => !task.completed).sort((a, b) => {
          const priorityOrder = { 1: 1, 2: 2, 3: 3, null: 4 }
          const priorityA = priorityOrder[a.priority as keyof typeof priorityOrder] || 4
          const priorityB = priorityOrder[b.priority as keyof typeof priorityOrder] || 4
          return priorityA - priorityB
        })
        break
      default:
        filtered = []
    }
    
    return filtered
  }, [allTasks, currentView])

  const activeTasks = useMemo(() => filteredTasks.filter(t => !t.completed), [filteredTasks])
  const completedTasks = useMemo(() => filteredTasks.filter(t => t.completed), [filteredTasks])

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
      const selection = window.getSelection()
      if (editInputRef.current.childNodes.length > 0) {
        range.selectNodeContents(editInputRef.current.childNodes[0])
      } else {
        range.selectNodeContents(editInputRef.current)
      }
      range.collapse(false) // false to collapse to end
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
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

  // Click-outside behavior for the entire menu (like Menu component)
  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      // Store the target where mouse down occurred
      mouseDownTargetRef.current = event.target
    }

    function handleMouseUp(event: MouseEvent) {
      // Only close if mouse down and mouse up both happened outside the menu AND outside the button
      if (
        mouseDownTargetRef.current && 
        menuRef.current && 
        !menuRef.current.contains(mouseDownTargetRef.current as Node) &&
        !menuRef.current.contains(event.target as Node) &&
        !buttonRef?.current?.contains(mouseDownTargetRef.current as Node) &&
        !buttonRef?.current?.contains(event.target as Node)
      ) {
        dispatch(setActiveMenu(null));
      }
      mouseDownTargetRef.current = null
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleMouseDown)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousedown", handleMouseDown)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isOpen, dispatch, buttonRef])

  if (!isOpen) return null

  // Calculate position relative to button (like Menu component)
  const getPositionStyle = () => {
    if (!buttonRef?.current) {
      // Fallback to fixed positioning if no button ref
      return {
        position: 'fixed' as const,
        bottom: '5rem',
        right: '1.5rem'
      }
    }

    const buttonRect = buttonRef.current.getBoundingClientRect()
    const menuWidth = 480 // TaskManager width
    const menuHeight = 500 // TaskManager height
    const offset = 8 // Gap between button and menu

    return {
      position: 'fixed' as const,
      bottom: window.innerHeight - buttonRect.top + offset,
      right: window.innerWidth - buttonRect.right
    }
  }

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
    if (!newTaskTitle.trim()) return

    const tempId = Date.now()
    // Use the current view as the default date if no date is explicitly set
    const taskDate = newTaskDate || currentView || 'today'
    const serviceDate = mapDateToService(taskDate)
    
    console.log(`Creating new task: "${newTaskTitle.trim()}"`)
    console.log(`Task date: newTaskDate="${newTaskDate}", currentView="${currentView}", resolved="${taskDate}"`)
    console.log(`Service date: "${serviceDate}"`)
    
    const taskData: Partial<ServiceTask> = {
      text: newTaskTitle.trim(),
      priority: mapPriorityToService(newTaskPriority) as 'high' | 'medium' | 'low' | 'none',
      date: serviceDate,
      status: 'todo' as const,
      completed: false,
    }

    // Create optimistic local task
    const optimisticTask: Task = {
      id: tempId,
      title: newTaskTitle.trim(),
      status: 'todo',
      priority: newTaskPriority,
      date: taskDate,
      category: null,
      note: '',
      showNote: false,
      subtasks: [],
      expanded: false,
      completed: false,
      serviceTaskId: '', // Will be updated after backend response
    }

    console.log('Optimistic task:', optimisticTask)

    // Add to local state immediately (optimistic update)
    setAllTasks(prevTasks => [...prevTasks, optimisticTask])

    // Reset form
    setAddingNewTask(false)
    setNewTaskTitle("")
    setNewTaskPriority(null)
    setNewTaskDate(null)

    // Sync with backend
    try {
      const createdTask = await tasksService.createTask(taskData)
      console.log('Created task from backend:', createdTask)
      
      // Update the optimistic task with the real backend ID
      setAllTasks(prevTasks => 
        prevTasks.map(t => 
          t.id === tempId 
            ? { ...t, serviceTaskId: createdTask.taskId, id: parseInt(createdTask.taskId) || tempId }
            : t
        )
      )
    } catch (error) {
      console.error('Failed to create task:', error)
      // Remove optimistic task on error
      setAllTasks(prevTasks => prevTasks.filter(t => t.id !== tempId))
      setError('Failed to create task')
    }
  }

  const handleNewSubtask = async (parentId: number) => {
    if (!newSubtaskTitle.trim()) return

    const parentTask = allTasks.find(t => t.id === parentId)
    if (!parentTask) return

    const newSubtask: Subtask = {
      id: Date.now(),
      title: newSubtaskTitle.trim(),
      completed: false,
      priority: newSubtaskPriority,
      category: null,
      status: 'todo',
      date: newSubtaskDate,
    }

    // Update local state immediately
    setAllTasks(
      allTasks.map((task) => {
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

    // Reset form
    setAddingSubtaskTo(null)
    setNewSubtaskTitle("")
    setNewSubtaskPriority(null)
    setNewSubtaskDate(null)

    // Sync with backend
    try {
      const updatedSubtasks = [...parentTask.subtasks, newSubtask]
      await tasksService.updateTask(parentTask.serviceTaskId, {
        subtasks: updatedSubtasks.map(sub => ({
          id: sub.id.toString(),
          text: sub.title,
          completed: sub.completed,
          createdAt: new Date().toISOString()
        }))
      })
    } catch (error) {
      console.error('Failed to add subtask:', error)
      // Revert local state on error
      setAllTasks(
        allTasks.map((task) => {
          if (task.id === parentId) {
            return {
              ...task,
              subtasks: parentTask.subtasks, // Restore original subtasks
            }
          }
          return task
        }),
      )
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

  const saveTaskEdit = async () => {
    if (editingTaskId) {
      const task = allTasks.find(t => t.id === editingTaskId)
      if (!task) return

      const oldTitle = task.title
      
      // Update local state immediately
      setAllTasks(allTasks.map((t) => (t.id === editingTaskId ? { ...t, title: editValue } : t)))
      
      // Sync with backend
      try {
        await tasksService.updateTask(task.serviceTaskId, { text: editValue })
      } catch (error) {
        console.error('Failed to update task title:', error)
        // Revert local state on error
        setAllTasks(allTasks.map((t) => (t.id === editingTaskId ? { ...t, title: oldTitle } : t)))
      }
    }
    
    setEditingTaskId(null)
    setEditValue("")
    setTimeout(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }, 0)
  }

  const saveSubtaskEdit = async () => {
    if (editingSubtaskId) {
      const [parentId, subtaskId] = editingSubtaskId.split("-").map(Number)
      const parentTask = allTasks.find(t => t.id === parentId)
      if (!parentTask) return

      const originalSubtasks = parentTask.subtasks
      const updatedSubtasks = parentTask.subtasks.map((subtask) =>
        subtask.id === subtaskId ? { ...subtask, title: editValue } : subtask
      )

      // Update local state immediately
      setAllTasks(
        allTasks.map((task) => {
          if (task.id === parentId) {
            return {
              ...task,
              subtasks: updatedSubtasks,
            }
          }
          return task
        }),
      )

      // Sync with backend
      try {
        await tasksService.updateTask(parentTask.serviceTaskId, {
          subtasks: updatedSubtasks.map(sub => ({
            id: sub.id.toString(),
            text: sub.title,
            completed: sub.completed,
            createdAt: new Date().toISOString()
          }))
        })
      } catch (error) {
        console.error('Failed to update subtask title:', error)
        // Revert local state on error
        setAllTasks(
          allTasks.map((task) => {
            if (task.id === parentId) {
              return {
                ...task,
                subtasks: originalSubtasks,
              }
            }
            return task
          }),
        )
      }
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

  const toggleTaskStatus = async (id: number) => {
    const task = allTasks.find(t => t.id === id)
    if (!task) return

    let newStatus = "todo"
    if (task.status === "todo") newStatus = "in-progress"
    else if (task.status === "in-progress") newStatus = "done"

    const isCompleting = newStatus === "done"
    
    // Update local state immediately
    setAllTasks(
      allTasks.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            completed: isCompleting,
            status: newStatus,
            subtasks: t.subtasks.map((sub) => ({
              ...sub,
              completed: isCompleting,
              status: isCompleting ? "done" : sub.status,
            })),
          }
        }
        return t
      }),
    )

    // Sync with backend
    try {
      await tasksService.updateTaskStatus(
        task.serviceTaskId, 
        newStatus as 'todo' | 'in-progress' | 'completed'
      )
    } catch (error) {
      console.error('Failed to update task status:', error)
      // Revert local state on error
      setAllTasks(
        allTasks.map((t) => {
          if (t.id === id) {
            return {
              ...t,
              completed: task.completed,
              status: task.status,
              subtasks: task.subtasks,
            }
          }
          return t
        }),
      )
    }
  }

  const updateTaskProperty = async (taskId: number, property: keyof Task, value: any) => {
    const task = allTasks.find(t => t.id === taskId)
    if (!task) return

    // Update local state immediately
    setAllTasks(
      allTasks.map((t) => {
        if (t.id === taskId) {
          const updatedTask = { ...t, [property]: value }
          if (property === "status") {
            if (value === "done") {
              updatedTask.completed = true
              updatedTask.completedAt = new Date().toISOString()
              updatedTask.subtasks = t.subtasks.map((sub) => ({
                ...sub,
                completed: true,
                status: "done",
              }))
            } else {
              updatedTask.completed = false
              updatedTask.completedAt = undefined
            }
          }
          return updatedTask
        }
        return t
      }),
    )

    // Sync with backend
    try {
      const updateData: any = {}
      
      if (property === 'status') {
        updateData.status = value
        updateData.completed = value === 'done'
        if (value === 'done') {
          updateData.completedAt = new Date().toISOString()
        }
      } else if (property === 'priority') {
        updateData.priority = mapPriorityToService(value)
      } else if (property === 'date') {
        updateData.date = mapDateToService(value)
      } else if (property === 'title') {
        updateData.text = value
      }
      
      await tasksService.updateTask(task.serviceTaskId, updateData)
    } catch (error) {
      console.error('Failed to update task:', error)
      // Revert local state on error
      setAllTasks(allTasks)
    }

    setActiveDropdown(null)
  }

  const deleteTask = async (id: number) => {
    const task = allTasks.find(t => t.id === id)
    if (!task) return

    console.log(`Deleting task: ${task.title} (ID: ${id}, Service ID: ${task.serviceTaskId})`)
    
    // Remove from local state immediately (optimistic update)
    const updatedTasks = allTasks.filter((t) => t.serviceTaskId !== task.serviceTaskId)
    setAllTasks(updatedTasks)

    // Remove from backend
    try {
      await tasksService.deleteTask(task.serviceTaskId)
      console.log(`Successfully deleted task from backend: ${task.serviceTaskId}`)
    } catch (error) {
      console.error('Failed to delete task from backend:', error)
      // Revert local state on error - add the task back
      setAllTasks(prevTasks => [...prevTasks, task])
    }
  }

  const updateSubtaskProperty = async (parentId: number, subtaskId: number, property: keyof Subtask, value: any) => {
    const task = allTasks.find(t => t.id === parentId)
    if (!task) return

    // Update local state immediately
    const updatedTasks = allTasks.map((t) => {
      if (t.id === parentId) {
        const updatedSubtasks = t.subtasks.map((subtask) => {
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

        return {
          ...t,
          subtasks: updatedSubtasks,
          completed: allSubtasksCompleted,
          status: allSubtasksCompleted ? "done" : t.completed ? "todo" : t.status,
        }
      }
      return t
    })

    setAllTasks(updatedTasks)

    // Sync with backend
    try {
      const updatedTask = updatedTasks.find(t => t.id === parentId)
      if (updatedTask) {
        await tasksService.updateTask(task.serviceTaskId, {
          subtasks: updatedTask.subtasks.map(sub => ({
            id: sub.id.toString(),
            text: sub.title,
            completed: sub.completed,
            createdAt: new Date().toISOString()
          }))
        })
      }
    } catch (error) {
      console.error('Failed to update subtask:', error)
      // Revert local state on error
      setAllTasks(allTasks)
    }

    setActiveDropdown(null)
  }

  const deleteSubtask = async (parentId: number, subtaskId: number) => {
    const parentTask = allTasks.find(t => t.id === parentId)
    if (!parentTask) return

    const originalSubtasks = parentTask.subtasks
    const updatedSubtasks = parentTask.subtasks.filter((subtask) => subtask.id !== subtaskId)

    // Update local state immediately
    setAllTasks(
      allTasks.map((task) => {
        if (task.id === parentId) {
          return {
            ...task,
            subtasks: updatedSubtasks,
          }
        }
        return task
      }),
    )

    // Sync with backend
    try {
      await tasksService.updateTask(parentTask.serviceTaskId, {
        subtasks: updatedSubtasks.map(sub => ({
          id: sub.id.toString(),
          text: sub.title,
          completed: sub.completed,
          createdAt: new Date().toISOString()
        }))
      })
    } catch (error) {
      console.error('Failed to delete subtask:', error)
      // Revert local state on error
      setAllTasks(
        allTasks.map((task) => {
          if (task.id === parentId) {
            return {
              ...task,
              subtasks: originalSubtasks, // Restore original subtasks
            }
          }
          return task
        }),
      )
    }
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
            
            {/* Completion Date for History View */}
            {currentView === "history" && task.completed && task.completedAt && (
              <span className="text-xs text-slate-400 ml-2">
                Completed {new Date(task.completedAt).toLocaleDateString()}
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
          onClick={() => setAllTasks(allTasks.map((t) => (t.id === task.id ? { ...t, expanded: !t.expanded } : t)))}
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
      case "milestone":
        return "Milestone"
      default:
        return "Tasks"
    }
  }

  // Convert DynamoDB task object to local Task shape
  const convertServiceTask = (serviceTask: any, index: number = 0): Task => {
    const mappedDate = mapDateFromService(serviceTask.schedule || serviceTask.date);
    return {
      id: parseInt(serviceTask.taskId) || index + 1,
      title: serviceTask.text,
      status: mapStatusFromService(serviceTask.status, serviceTask.completed),
      priority: mapPriorityFromService(serviceTask.priority),
      date: mappedDate,
      category: serviceTask.category || null,
      note: '',
      showNote: false,
      subtasks: (serviceTask.subtasks || []).map((sub: any, subIndex: number) => ({
        id: parseInt(sub.id) || subIndex + 1,
        title: sub.text,
        completed: sub.completed,
        priority: null,
        category: null,
        status: sub.completed ? 'done' : 'todo',
        date: null
      })),
      expanded: (serviceTask.subtasks || []).length > 0,
      completed: serviceTask.completed,
      serviceTaskId: serviceTask.taskId,
      completedAt: serviceTask.completedAt
    }
  }

  return (
    <div 
      ref={menuRef}
      style={{
        backgroundColor: light ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.8)',
        color: textColor,
        borderColor: borderColor,
        backdropFilter: 'blur(8px)',
        ...getPositionStyle()
      }}
      className="z-50 w-[480px] h-[500px] rounded-2xl shadow-lg overflow-hidden flex"
    >
      {/* Left Vertical Navigation */}
      <div 
        style={{
          backgroundColor: sideBarColor
        }}
        className="w-14 flex flex-col items-center py-6 gap-3 transition-all duration-300"
      >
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

        {/* Milestone Menu */}
        <button
          onClick={() => setCurrentView(currentView === 'milestone' ? 'today' : 'milestone')}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            currentView === 'milestone' ? "bg-purple-600 text-white" : "text-purple-600 hover:bg-purple-100"
          }`}
          title="Milestone Progress"
        >
          <Target className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div 
          style={{
            borderColor: borderColor
          }}
          className="p-4 border-b"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 
              style={{ color: textColor }}
              className="text-xl font-bold"
            >
              {getHeaderTitle()}
            </h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => dispatch(setActiveMenu(null))} 
                style={{ color: textSecondaryColor }}
                className="p-1 hover:opacity-80 rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {currentView === 'milestone' ? (
          <div className="flex flex-col items-start flex-1 p-4">
            <div className="w-full max-w-md mx-auto">
              {milestoneLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-sm" style={{ color: textSecondaryColor }}>Loading milestone data...</p>
                </div>
              ) : (
                <>
                  {/* Focus Goal Progress */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-base font-medium" style={{ color: textColor }}>Focus Goal</span>
                      <span className="text-xs" style={{ color: textSecondaryColor }}>
                        {focusAnalytics ? `${Math.round(focusAnalytics.totalMinutes)}/${focusAnalytics.goal} mins` : '0/90 mins'}
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700">
                      <div 
                        className="h-full bg-blue-500 transition-all duration-300" 
                        style={{ 
                          width: `${focusAnalytics ? focusAnalytics.progress : 0}%`,
                          backgroundColor: focusAnalytics && focusAnalytics.progress >= 100 ? '#10b981' : '#3b82f6'
                        }} 
                      />
                    </div>
                  </div>
                  
                  {/* Break Goal Progress */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-base font-medium" style={{ color: textColor }}>Break Goal</span>
                      <span className="text-xs" style={{ color: textSecondaryColor }}>
                        {breakAnalytics ? `${Math.round(breakAnalytics.totalMinutes)}/${breakAnalytics.goal} mins` : '0/300 mins'}
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700">
                      <div 
                        className="h-full bg-green-500 transition-all duration-300" 
                        style={{ 
                          width: `${breakAnalytics ? breakAnalytics.progress : 0}%`,
                          backgroundColor: breakAnalytics && breakAnalytics.progress >= 100 ? '#10b981' : '#22c55e'
                        }} 
                      />
                    </div>
                  </div>
                  
                  {/* Tasks Completed */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-base font-medium" style={{ color: textColor }}>Tasks Completed</span>
                      <span className="text-xs" style={{ color: textSecondaryColor }}>{completedTasks.length} tasks</span>
                    </div>
                    <div className="space-y-1">
                      {completedTasks.slice(0, 3).map((task, index) => (
                        <div key={task.id} className="flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                          <span className="text-xs truncate" style={{ color: textColor }}>{task.title}</span>
                        </div>
                      ))}
                      {completedTasks.length > 3 && (
                        <div className="text-xs text-center pt-1" style={{ color: textSecondaryColor }}>+{completedTasks.length - 3} more</div>
                      )}
                      {completedTasks.length === 0 && (
                        <div className="text-xs text-center py-2" style={{ color: textSecondaryColor }}>No tasks completed yet</div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 flex-1 overflow-y-auto min-h-[300px]">
            {/* Active Tasks */}
            <div className="space-y-2 mb-4">
              {activeTasks.length === 0 && currentView === "today" && (
                <div 
                  style={{ color: textSecondaryColor }}
                  className="text-center py-8"
                >
                  <div className="mb-2">{getDateIcon(currentView, true)}</div>
                  <p className="text-sm">
                    No tasks for {dateOptions.find((d) => d.value === currentView)?.label.toLowerCase()}
                  </p>
                </div>
              )}
              {activeTasks.length === 0 && currentView !== "today" && (
                <div 
                  style={{ color: textSecondaryColor }}
                  className="text-center py-8"
                >
                  <div className="mb-2">{getDateIcon(currentView, true)}</div>
                  <p className="text-sm">
                    No tasks for {dateOptions.find((d) => d.value === currentView)?.label.toLowerCase()} yet.
                  </p>
                </div>
              )}
              {activeTasks.map((task, index) => renderTask(task, false, index, activeTasks.length))}

              {/* New Task Input */}
              {addingNewTask ? (
                <div 
                  style={{
                    backgroundColor: subCardColor
                  }}
                  className="mt-2 rounded-lg shadow-sm p-3"
                >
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
                      style={{
                        color: textColor
                      }}
                      className="text-sm placeholder-slate-400 bg-transparent focus:outline-none flex-1 py-0"
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setAddingNewTask(true)}
                  style={{
                    backgroundColor: sideBarColor,
                    color: textColor
                  }}
                  className="flex items-center gap-2 w-full text-left px-4 py-2 rounded-lg transition-colors hover:opacity-80"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">Add Task</span>
                </button>
              )}
            </div>

            {/* Completed Section */}
            {completedTasks.length > 0 && (
              <>
                <div className="relative my-4">
                  <div 
                    style={{ borderColor: borderColor }}
                    className="absolute inset-0 flex items-center"
                  >
                    <div className="w-full border-t"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span 
                      style={{
                        backgroundColor: cardColor,
                        color: textSecondaryColor
                      }}
                      className="px-3 text-xs font-medium"
                    >
                      Completed
                    </span>
                  </div>
                </div>

                <div 
                  style={{
                    backgroundColor: sideBarColor
                  }}
                  className="space-y-2 rounded-lg p-2"
                >
                  {completedTasks.map((task, index) => renderTask(task, true, index, completedTasks.length))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default TaskManager
