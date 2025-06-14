import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

interface Task {
  id: string;
  time: string;
  title: string;
  description?: string;
  link?: string;
  location?: string;
  guests?: string[];
  meetingLink?: string;
  type: 'Event' | 'Task' | 'Appointment schedule';
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
  date: string;
  startTime: string;
  endTime: string;
}

interface TaskData {
  [key: string]: Task[];
}

interface CalendarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Calendar = ({ isOpen, onClose }: CalendarProps) => {
  const [currentDate, setCurrentDate] = useState(new Date(2024, 3, 18));
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskStartTime, setNewTaskStartTime] = useState('3:00 PM');
  const [newTaskEndTime, setNewTaskEndTime] = useState('4:00 PM');
  
  const [taskData, setTaskData] = useState<TaskData>({
    '2024-04-19': [
      { 
        id: '1', 
        time: '9:00 AM–9:30 AM', 
        title: 'Write project report', 
        description: '', 
        link: '', 
        location: '',
        guests: [],
        meetingLink: '',
        type: 'Event',
        color: 'blue',
        date: '2024-04-19',
        startTime: '9:00 AM',
        endTime: '9:30 AM'
      },
      { 
        id: '2', 
        time: '11:00 AM–12:00 PM', 
        title: 'Team meeting', 
        description: '', 
        link: '', 
        location: '',
        guests: [],
        meetingLink: '',
        type: 'Event',
        color: 'green',
        date: '2024-04-19',
        startTime: '11:00 AM',
        endTime: '12:00 PM'
      }
    ],
    '2024-04-18': [
      { 
        id: '4', 
        time: '10:00 AM–11:00 AM', 
        title: 'Client presentation', 
        description: '', 
        link: '', 
        location: '',
        guests: [],
        meetingLink: '',
        type: 'Event',
        color: 'blue',
        date: '2024-04-18',
        startTime: '10:00 AM',
        endTime: '11:00 AM'
      }
    ]
  });
  
  const today = new Date(2024, 3, 18);
  
  const timeOptions = [
    '12:00 AM', '12:30 AM', '1:00 AM', '1:30 AM', '2:00 AM', '2:30 AM',
    '3:00 AM', '3:30 AM', '4:00 AM', '4:30 AM', '5:00 AM', '5:30 AM',
    '6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM',
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
    '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
    '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
    '9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM', '11:00 PM', '11:30 PM'
  ];
  
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  
  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
      red: 'bg-red-500',
      purple: 'bg-purple-500'
    };
    return colorMap[color as keyof typeof colorMap] || 'bg-gray-500';
  };
  
  const getCalendarDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const firstDayWeekday = firstDayOfMonth.getDay();
    const daysInMonth = lastDayOfMonth.getDate();
    
    const calendarDays = [];
    
    for (let i = 0; i < firstDayWeekday; i++) {
      calendarDays.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      calendarDays.push(day);
    }
    
    return calendarDays;
  };
  
  const navigateMonth = (direction: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
    setSelectedDate(null);
  };
  
  const isToday = (day: number | null) => {
    if (!day) return false;
    const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return checkDate.toDateString() === today.toDateString();
  };
  
  const handleDateClick = (day: number | null) => {
    if (day) {
      setSelectedDate(selectedDate === day ? null : day);
      setIsAddingTask(false);
      setNewTaskTitle('');
    }
  };
  
  const handleAddTask = () => {
    setIsAddingTask(true);
  };
  
  const handleSaveTask = () => {
    if (newTaskTitle.trim() && selectedDate) {
      const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`;
      const newTask: Task = {
        id: Date.now().toString(),
        time: `${newTaskStartTime}–${newTaskEndTime}`,
        title: newTaskTitle.trim(),
        description: '',
        link: '',
        location: '',
        guests: [],
        meetingLink: '',
        type: 'Event',
        color: 'green',
        date: dateKey,
        startTime: newTaskStartTime,
        endTime: newTaskEndTime
      };
      
      setTaskData(prev => ({
        ...prev,
        [dateKey]: [...(prev[dateKey] || []), newTask]
      }));
      
      setIsAddingTask(false);
      setNewTaskTitle('');
    }
  };
  
  const handleDeleteTask = (taskId: string) => {
    if (selectedDate) {
      const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`;
      setTaskData(prev => ({
        ...prev,
        [dateKey]: (prev[dateKey] || []).filter(task => task.id !== taskId)
      }));
    }
  };
  
  const handleCancelTask = () => {
    setIsAddingTask(false);
    setNewTaskTitle('');
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveTask();
    }
  };
  
  const getTasksForSelectedDate = () => {
    if (!selectedDate) return [];
    const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`;
    return taskData[dateKey] || [];
  };
  
  const calendarDays = getCalendarDays(currentDate);
  const selectedTasks = getTasksForSelectedDate();

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-white rounded-3xl shadow-lg p-5 font-sans select-none transition-all duration-300">
      {selectedDate ? (
        // Date Panel View
        <div className="transition-all duration-300 ease-in-out">
          {/* Header with Back Button */}
          <div className="flex items-center justify-start mb-4">
            <button 
              onClick={() => setSelectedDate(null)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          
          {/* Selected Date Header */}
          <div className="text-center mb-6 pb-4 border-b border-gray-100">
            <div className="text-4xl font-bold text-gray-900 mb-1">
              {selectedDate}
            </div>
            <div className="text-base text-gray-600 font-medium">
              {months[currentDate.getMonth()]} {currentDate.getFullYear()}
            </div>
          </div>
          
          {/* Tasks List Container with Scroll */}
          <div className="h-32 overflow-y-auto mb-6" style={{scrollbarWidth: 'none', msOverflowStyle: 'none'}}>
            <div className="space-y-4">
              {selectedTasks.length > 0 ? (
                selectedTasks.map((task) => (
                  <div key={task.id} className="flex items-start gap-3 group">
                    <div className={`w-3 h-3 rounded-full mt-1.5 ${getColorClasses(task.color)}`}></div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-500 font-medium mb-1">
                        {task.time}
                      </div>
                      <div className="text-base font-semibold text-gray-900">
                        {task.title}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-all duration-200"
                    >
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No tasks for this day
                </div>
              )}
              
              {/* Quick Add Task Form */}
              {isAddingTask && (
                <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-lg">
                  <div className="w-3 h-3 rounded-full bg-green-500 mt-1.5"></div>
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2">
                      <select
                        value={newTaskStartTime}
                        onChange={(e) => setNewTaskStartTime(e.target.value)}
                        className="text-sm text-gray-500 font-medium bg-transparent border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        {timeOptions.map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                      <span className="text-sm text-gray-500 font-medium py-1">–</span>
                      <select
                        value={newTaskEndTime}
                        onChange={(e) => setNewTaskEndTime(e.target.value)}
                        className="text-sm text-gray-500 font-medium bg-transparent border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        {timeOptions.map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Enter task title"
                        className="w-full bg-transparent border-none outline-none text-base font-semibold text-gray-900 placeholder-gray-400"
                        autoFocus
                      />
                      <button
                        onClick={handleCancelTask}
                        className="absolute right-0 top-0 p-1 hover:bg-gray-200 rounded transition-colors"
                      >
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Add Task Button */}
          {!isAddingTask && (
            <button 
              onClick={handleAddTask}
              className="w-full flex items-center justify-center gap-2 py-3 text-blue-600 font-semibold hover:bg-blue-50 rounded-lg transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              Add task
            </button>
          )}
        </div>
      ) : (
        // Calendar View
        <div className="transition-all duration-300 ease-in-out">
          {/* Header */}
          <div className="flex items-center justify-center mb-4 relative">
            <h1 className="text-xl font-bold text-gray-900">Calendar</h1>
            <div className="flex items-center gap-1.5 absolute right-0">
              {/* Google Calendar Icon */}
              <div className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors duration-200 cursor-pointer group">
                <svg viewBox="0 0 24 24" className="w-5 h-5 group-hover:scale-110 transition-transform duration-200">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              </div>
              
              {/* Outlook Calendar Icon */}
              <div className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors duration-200 cursor-pointer group">
                <svg viewBox="0 0 48 48" className="w-5 h-5 group-hover:scale-110 transition-transform duration-200">
                  <path fill="#0078d4" d="M6 8h36c1.1 0 2 .9 2 2v28c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V10c0-1.1.9-2 2-2z"/>
                  <path fill="#106ebe" d="M6 8h18v32H6c-1.1 0-2-.9-2-2V10c0-1.1.9-2 2-2z"/>
                  <path fill="#1490df" d="M24 8h18c1.1 0 2 .9 2 2v12H24V8z"/>
                  <path fill="#28a8ea" d="M24 22h20v8H24v-8z"/>
                  <path fill="#5dc9f4" d="M24 30h20v8c0 1.1-.9 2-2 2H24v-10z"/>
                  <rect fill="#0078d4" x="4" y="18" width="20" height="20" rx="2"/>
                  <circle fill="#ffffff" cx="14" cy="28" r="6"/>
                  <circle fill="#0078d4" cx="14" cy="28" r="3"/>
                  <path fill="#ffffff" opacity="0.8" d="M28 14h12v2H28v-2z"/>
                  <path fill="#ffffff" opacity="0.6" d="M28 18h8v1H28v-1z"/>
                  <path fill="#ffffff" opacity="0.6" d="M28 26h10v1H28v-1z"/>
                  <path fill="#ffffff" opacity="0.6" d="M28 30h8v1H28v-1z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={() => navigateMonth(-1)}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <h2 className="text-lg font-semibold text-gray-900">
              {months[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button 
              onClick={() => navigateMonth(1)}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {daysOfWeek.map((day, index) => (
              <div
                key={index}
                className="h-6 flex items-center justify-center text-xs font-medium text-gray-500"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => (
              <div
                key={index}
                className="h-8 flex items-center justify-center relative"
              >
                {day && (
                  <div
                    onClick={() => handleDateClick(day)}
                    className={`
                      w-7 h-7 flex items-center justify-center text-sm font-medium rounded-full
                      transition-all duration-200 cursor-pointer
                      ${
                        isToday(day)
                          ? 'bg-gray-200 text-gray-900 shadow-inner border border-gray-300 font-semibold hover:bg-gray-300'
                          : 'text-gray-700 hover:bg-gray-100 hover:scale-110 active:scale-95'
                      }
                    `}
                    style={
                      isToday(day)
                        ? {
                            boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.1), inset 0 1px 2px rgba(0, 0, 0, 0.1)',
                          }
                        : {}
                    }
                  >
                    {day}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar; 