import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Calendar, List } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';

interface Task {
  text: string;
  time: string;
  endTime: string;
  color: string;
}

interface WeekDate {
  date: number;
  month: number;
  year: number;
  dateKey: string;
  fullDate: Date;
}

type ViewMode = 'month' | 'week' | 'day';

type TasksDict = Record<string, Task[]>;

export default function TaskCalendar() {
  const { cardColor, borderColor, textColor, subCardColor } = useLightDarkMode();
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [tasks, setTasks] = useState<TasksDict>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showTaskModal, setShowTaskModal] = useState<boolean>(false);
  const [newTaskText, setNewTaskText] = useState<string>('');
  const [newTaskTime, setNewTaskTime] = useState<string>('09:00');
  const [newTaskEndTime, setNewTaskEndTime] = useState<string>('10:00');
  const [newTaskColor, setNewTaskColor] = useState<string>('#3b82f6');
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const weekViewRef = useRef<HTMLDivElement>(null);
  const dayViewRef = useRef<HTMLDivElement>(null);

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to current time position when entering week or day view
  useEffect(() => {
    const ref = viewMode === 'week' ? weekViewRef.current : viewMode === 'day' ? dayViewRef.current : null;
    if (ref) {
      // Get current time as percentage of day (0-100%)
      const hours = currentTime.getHours();
      const minutes = currentTime.getMinutes();
      const totalMinutes = hours * 60 + minutes;
      const dayPercentage = totalMinutes / 1440; // 1440 minutes in a day
      
      // Calculate scroll position to center current time in view
      const scrollHeight = ref.scrollHeight;
      const viewHeight = ref.clientHeight;
      
      // Position current time in center of visible area
      const targetScrollTop = (scrollHeight * dayPercentage) - (viewHeight / 2);
      
      // Clamp to valid scroll range
      const maxScroll = scrollHeight - viewHeight;
      ref.scrollTop = Math.max(0, Math.min(targetScrollTop, maxScroll));
    }
  }, [viewMode, currentTime]);

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];
  
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date: Date): number => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date): number => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const formatDateKey = (year: number, month: number, day: number): string => {
    return `${year}-${month}-${day}`;
  };

  const getWeekDates = (): WeekDate[] => {
    const curr = new Date(currentDate);
    const first = curr.getDate() - curr.getDay();
    const weekDates = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(curr.setDate(first + i));
      weekDates.push({
        date: date.getDate(),
        month: date.getMonth(),
        year: date.getFullYear(),
        dateKey: formatDateKey(date.getFullYear(), date.getMonth(), date.getDate()),
        fullDate: new Date(date)
      });
    }
    return weekDates;
  };

  // Calculate task duration in minutes
  const getTaskDuration = (startTime: string, endTime: string): number => {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    return endMinutes - startMinutes;
  };

  // Calculate position and height for task block (full 24 hours)
  const getTaskPosition = (startTime: string): number => {
    const [hour, min] = startTime.split(':').map(Number);
    const minutes = hour * 60 + min;
    const totalDayMinutes = 1440; // Full 24 hours
    return (minutes / totalDayMinutes) * 100;
  };

  const getTaskHeight = (startTime: string, endTime: string): number => {
    const duration = getTaskDuration(startTime, endTime);
    const totalDayMinutes = 1440; // Full 24 hours
    return (duration / totalDayMinutes) * 100;
  };

  // Get current time position for the indicator line
  const getCurrentTimePosition = (): number => {
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const totalMinutes = hours * 60 + minutes;
    const totalDayMinutes = 1440; // Full 24 hours
    return (totalMinutes / totalDayMinutes) * 100;
  };

  const previousMonth = (): void => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = (): void => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const previousWeek = (): void => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const nextWeek = (): void => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const previousDay = (): void => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const nextDay = (): void => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  const zoomIn = (): void => {
    const ref = viewMode === 'week' ? weekViewRef.current : viewMode === 'day' ? dayViewRef.current : null;
    if (zoomLevel >= 3 || !ref) return;
    
    setZoomLevel(prev => {
      const newZoom = Math.min(prev + 0.5, 3);
      
      // Center on current time after zoom updates
      setTimeout(() => {
        const currentRef = viewMode === 'week' ? weekViewRef.current : viewMode === 'day' ? dayViewRef.current : null;
        if (currentRef) {
          const hours = currentTime.getHours();
          const minutes = currentTime.getMinutes();
          const totalMinutes = hours * 60 + minutes;
          const dayPercentage = totalMinutes / 1440;
          
          const scrollHeight = currentRef.scrollHeight;
          const viewHeight = currentRef.clientHeight;
          const targetScrollTop = (scrollHeight * dayPercentage) - (viewHeight / 2);
          const maxScroll = scrollHeight - viewHeight;
          
          currentRef.scrollTop = Math.max(0, Math.min(targetScrollTop, maxScroll));
        }
      }, 0);
      
      return newZoom;
    });
  };

  const zoomOut = (): void => {
    const ref = viewMode === 'week' ? weekViewRef.current : viewMode === 'day' ? dayViewRef.current : null;
    if (zoomLevel <= 0.5 || !ref) return;
    
    setZoomLevel(prev => {
      const newZoom = Math.max(prev - 0.5, 0.5);
      
      // Center on current time after zoom updates
      setTimeout(() => {
        const currentRef = viewMode === 'week' ? weekViewRef.current : viewMode === 'day' ? dayViewRef.current : null;
        if (currentRef) {
          const hours = currentTime.getHours();
          const minutes = currentTime.getMinutes();
          const totalMinutes = hours * 60 + minutes;
          const dayPercentage = totalMinutes / 1440;
          
          const scrollHeight = currentRef.scrollHeight;
          const viewHeight = currentRef.clientHeight;
          const targetScrollTop = (scrollHeight * dayPercentage) - (viewHeight / 2);
          const maxScroll = scrollHeight - viewHeight;
          
          currentRef.scrollTop = Math.max(0, Math.min(targetScrollTop, maxScroll));
        }
      }, 0);
      
      return newZoom;
    });
  };

  const handleDayClick = (day: number, month: number, year: number, clickTime: string | null = null): void => {
    const dateKey = formatDateKey(year, month, day);
    const today = new Date();
    const isToday = day === today.getDate() && 
                   month === today.getMonth() && 
                   year === today.getFullYear();
    
    let startTime: string, endTime: string;
    
    if (clickTime) {
      // Week view - use clicked time
      startTime = clickTime;
      // Add 30 minutes for end time
      const [hour, min] = clickTime.split(':').map(Number);
      const endMinutes = hour * 60 + min + 30;
      const endHour = Math.floor(endMinutes / 60) % 24;
      const endMin = endMinutes % 60;
      endTime = `${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`;
    } else {
      // Month view
      if (isToday) {
        // Round to next half hour
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const roundedMinutes = Math.ceil(currentMinutes / 30) * 30;
        const startHour = Math.floor(roundedMinutes / 60) % 24;
        const startMin = roundedMinutes % 60;
        startTime = `${String(startHour).padStart(2, '0')}:${String(startMin).padStart(2, '0')}`;
        
        // End time is 30 minutes later
        const endMinutes = roundedMinutes + 30;
        const endHour = Math.floor(endMinutes / 60) % 24;
        const endMin = endMinutes % 60;
        endTime = `${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`;
      } else {
        // Different day - default to 9:00am - 9:30am
        startTime = '09:00';
        endTime = '09:30';
      }
    }
    
    setNewTaskTime(startTime);
    setNewTaskEndTime(endTime);
    setSelectedDate(dateKey);
    setShowTaskModal(true);
  };

  const addTask = (): void => {
    if (!newTaskText.trim() || !selectedDate) return;
    
    const dateKey = selectedDate;
    setTasks(prev => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), { 
        text: newTaskText, 
        time: newTaskTime,
        endTime: newTaskEndTime,
        color: newTaskColor
      }]
    }));
    
    setNewTaskText('');
    setNewTaskTime('09:00');
    setNewTaskEndTime('10:00');
    setShowTaskModal(false);
  };

  const deleteTask = (dateKey: string, taskIndex: number): void => {
    setTasks(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].filter((_, index) => index !== taskIndex)
    }));
  };

  const renderMonthView = (): React.ReactElement[] => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = formatDateKey(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayTasks = tasks[dateKey] || [];
      const today = new Date();
      const isToday = day === today.getDate() && 
                     currentDate.getMonth() === today.getMonth() && 
                     currentDate.getFullYear() === today.getFullYear();

      days.push(
        <div 
          key={day} 
          className={`calendar-day ${isToday ? 'today' : ''}`}
          onClick={() => handleDayClick(day, currentDate.getMonth(), currentDate.getFullYear())}
        >
          <div className="day-number">{day}</div>
          <div className="task-indicators">
            {dayTasks.slice(0, 3).map((task, index) => (
              <div 
                key={index} 
                className="task-dot"
                style={{ backgroundColor: task.color }}
              ></div>
            ))}
            {dayTasks.length > 3 && <div className="task-more">+{dayTasks.length - 3}</div>}
          </div>
        </div>
      );
    }

    return days;
  };

  const renderWeekView = (): React.ReactElement => {
    const weekDates = getWeekDates();
    const today = new Date();
    const currentTimePos = getCurrentTimePosition();
    
    return (
      <div className="week-view-wrapper" ref={weekViewRef}>
        <div className="week-view-grid" style={{ minHeight: `${1200 * zoomLevel}px` }}>
          <div className="time-column">
            <div className="time-header-spacer"></div>
            <div className="time-labels" style={{ height: `${1200 * zoomLevel + 50}px` }}>
              {Array.from({ length: 25 }, (_, i) => {
                const hour24 = i === 24 ? '24:00' : `${String(i).padStart(2, '0')}:00`;
                // Position labels: use same calculation as hour lines for alignment
                const labelHeight = 1200 * zoomLevel;
                const topPx = (i / 24) * labelHeight;
                return (
                  <div key={i} className="time-label" style={{ top: `${topPx}px` }}>
                    {hour24}
                  </div>
                );
              })}
            </div>
          </div>
          {weekDates.map((dateInfo, index) => {
            const dayTasks = (tasks[dateInfo.dateKey] || []).sort((a, b) => a.time.localeCompare(b.time));
            const isToday = dateInfo.date === today.getDate() && 
                           dateInfo.month === today.getMonth() && 
                           dateInfo.year === today.getFullYear();
            
            return (
              <div key={index} className="week-column">
                <div className={`week-header ${isToday ? 'today' : ''}`}>
                  <div className="week-day-name">{daysOfWeek[index]}</div>
                  <div className="week-day-number">{dateInfo.date}</div>
                </div>
                <div 
                  className="week-tasks-container"
                  style={{ minHeight: `${1200 * zoomLevel}px` }}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickY = e.clientY - rect.top;
                    const containerHeight = rect.height;
                    const clickPercentage = clickY / containerHeight;
                    
                    // Calculate clicked time in minutes (0-1439)
                    const clickedMinutes = Math.floor(clickPercentage * 1440);
                    
                    // Round to nearest 30 minutes
                    const roundedMinutes = Math.round(clickedMinutes / 30) * 30;
                    const hour = Math.floor(roundedMinutes / 60) % 24;
                    const min = roundedMinutes % 60;
                    const clickTime = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
                    
                    handleDayClick(dateInfo.date, dateInfo.month, dateInfo.year, clickTime);
                  }}
                >
                  <div className="hour-lines">
                    {Array.from({ length: 25 }, (_, i) => {
                      const containerHeight = 1200 * zoomLevel;
                      const topPx = (i / 24) * containerHeight;
                      return (
                        <div key={i} className="hour-line" style={{ top: `${topPx}px` }}></div>
                      );
                    })}
                  </div>
                  <div className="week-tasks">
                    {dayTasks.map((task, index) => {
                      const topPos = getTaskPosition(task.time);
                      const height = getTaskHeight(task.time, task.endTime);
                      
                      return (
                        <div 
                          key={index} 
                          className="week-task-block"
                          style={{ 
                            backgroundColor: task.color,
                            top: `${topPos}%`,
                            height: `${height}%`,
                            position: 'absolute',
                            left: 0,
                            right: 0
                          }}
                        >
                          <div className="week-task-time">{task.time}</div>
                          <div className="week-task-text">{task.text}</div>
                          <div className="week-task-end">{task.endTime}</div>
                        </div>
                      );
                    })}
                  </div>
                  {isToday && (
                    <div className="current-time-line" style={{ top: `${currentTimePos}%` }}>
                      <div className="time-dot"></div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const selectedDateTasks = selectedDate ? (tasks[selectedDate] || []).sort((a, b) => a.time.localeCompare(b.time)) : [];

  // Parse selectedDate to get month, day, year for display
  const parseSelectedDate = (dateKey: string | null): { year: number; month: number; day: number } | null => {
    if (!dateKey) return null;
    const [year, month, day] = dateKey.split('-').map(Number);
    return { year, month, day };
  };

  const parsedSelectedDate = parseSelectedDate(selectedDate);

  // Render day view (single day strip similar to week view)
  const renderDayView = (): React.ReactElement => {
    const today = new Date();
    const dateKey = formatDateKey(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
    const dayTasks = (tasks[dateKey] || []).sort((a, b) => a.time.localeCompare(b.time));
    const isToday = currentDate.getDate() === today.getDate() && 
                   currentDate.getMonth() === today.getMonth() && 
                   currentDate.getFullYear() === today.getFullYear();
    const currentTimePos = getCurrentTimePosition();
    
    return (
      <div className="week-view-wrapper" ref={dayViewRef}>
        <div className="week-view-grid day-view-grid" style={{ minHeight: `${1200 * zoomLevel}px` }}>
          <div className="time-column">
            <div className="time-labels" style={{ height: `${1200 * zoomLevel + 50}px` }}>
              {Array.from({ length: 25 }, (_, i) => {
                const hour24 = i === 24 ? '24:00' : `${String(i).padStart(2, '0')}:00`;
                // Position labels: use same calculation as hour lines for alignment
                const labelHeight = 1200 * zoomLevel;
                const topPx = (i / 24) * labelHeight;
                return (
                  <div key={i} className="time-label" style={{ top: `${topPx}px` }}>
                    {hour24}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="week-column">
            <div 
              className="week-tasks-container"
              style={{ minHeight: `${1200 * zoomLevel}px` }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickY = e.clientY - rect.top;
                const containerHeight = rect.height;
                const clickPercentage = clickY / containerHeight;
                
                // Calculate clicked time in minutes (0-1439)
                const clickedMinutes = Math.floor(clickPercentage * 1440);
                
                // Round to nearest 30 minutes
                const roundedMinutes = Math.round(clickedMinutes / 30) * 30;
                const hour = Math.floor(roundedMinutes / 60) % 24;
                const min = roundedMinutes % 60;
                const clickTime = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
                
                handleDayClick(currentDate.getDate(), currentDate.getMonth(), currentDate.getFullYear(), clickTime);
              }}
            >
              <div className="hour-lines">
                {Array.from({ length: 25 }, (_, i) => {
                  const containerHeight = 1200 * zoomLevel;
                  const topPx = (i / 24) * containerHeight;
                  return (
                    <div key={i} className="hour-line" style={{ top: `${topPx}px` }}></div>
                  );
                })}
              </div>
              <div className="week-tasks">
                {dayTasks.map((task, index) => {
                  const topPos = getTaskPosition(task.time);
                  const height = getTaskHeight(task.time, task.endTime);
                  
                  return (
                    <div 
                      key={index} 
                      className="week-task-block"
                      style={{ 
                        backgroundColor: task.color,
                        top: `${topPos}%`,
                        height: `${height}%`,
                        position: 'absolute',
                        left: 0,
                        right: 0
                      }}
                    >
                      <div className="week-task-time">{task.time}</div>
                      <div className="week-task-text">{task.text}</div>
                      <div className="week-task-end">{task.endTime}</div>
                    </div>
                  );
                })}
              </div>
              {isToday && (
                <div className="current-time-line" style={{ top: `${currentTimePos}%` }}>
                  <div className="time-dot"></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{`
        .calendar-wrapper {
          width: 550px;
          max-height: 550px;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          overflow: hidden;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
        }

        .calendar-header h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
          letter-spacing: -0.025em;
        }

        .header-controls {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .zoom-controls {
          display: flex;
          gap: 4px;
          align-items: center;
        }

        .zoom-btn {
          background: transparent;
          border: 1px solid;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          font-size: 16px;
          font-weight: 600;
        }

        .zoom-btn:hover:not(:disabled) {
          opacity: 0.7;
        }

        .zoom-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .zoom-icon {
          line-height: 1;
        }

        .view-select {
          background: transparent;
          border: 1px solid;
          padding: 6px 10px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 12px;
          transition: all 0.2s;
          outline: none;
        }

        .view-select:hover {
          opacity: 0.7;
        }

        .view-select option {
          background: inherit;
        }

        .nav-buttons {
          display: flex;
          gap: 6px;
        }

        .nav-btn {
          background: transparent;
          border: 1px solid;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .nav-btn:hover {
          opacity: 0.7;
        }

        .weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          padding: 8px 12px;
          background: white;
          border-bottom: 2px solid #e9ecef;
        }

        .weekday {
          text-align: center;
          font-weight: 600;
          color: #495057;
          font-size: 11px;
        }

        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          padding: 12px;
          gap: 4px;
          background: white;
        }

        .calendar-day {
          aspect-ratio: 1;
          border: 1px solid #e9ecef;
          border-radius: 6px;
          padding: 4px;
          cursor: pointer;
          transition: all 0.2s;
          background: white;
          display: flex;
          flex-direction: column;
          position: relative;
        }

        .calendar-day:hover {
          border-color: #667eea;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
        }

        .calendar-day.empty {
          border: none;
          cursor: default;
        }

        .calendar-day.empty:hover {
          transform: none;
          box-shadow: none;
        }

        .calendar-day.today {
          border-color: #667eea;
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
        }

        .day-number {
          font-weight: 600;
          color: #212529;
          font-size: 11px;
        }

        .task-indicators {
          display: flex;
          flex-wrap: wrap;
          gap: 2px;
          margin-top: auto;
        }

        .task-dot {
          width: 4px;
          height: 4px;
          border-radius: 50%;
        }

        .task-more {
          font-size: 8px;
          color: #6c757d;
          font-weight: 500;
        }

        /* Week View Styles */
        .week-view-wrapper {
          height: 550px;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 12px;
          background: white;
        }

        .week-view-grid {
          display: grid;
          grid-template-columns: 40px repeat(7, 1fr);
          gap: 4px;
        }
        
        .day-view-grid {
          grid-template-columns: 40px 1fr;
        }

        .time-column {
          display: flex;
          flex-direction: column;
          position: sticky;
          left: 12px;
          background: white;
          z-index: 10;
          min-height: 100%;
        }

        .time-header-spacer {
          height: 50px;
          border-bottom: 2px solid #e9ecef;
          background: white;
          position: sticky;
          top: 0;
          z-index: 20;
        }

        .time-labels {
          position: relative;
          padding-bottom: 50px;
        }

        .time-label {
          position: absolute;
          font-size: 13px;
          font-weight: 500;
          color: #6c757d;
          transform: translateY(-50%);
          white-space: nowrap;
        }

        .week-column {
          display: flex;
          flex-direction: column;
        }

        .week-header {
          background: #f8f9fa;
          padding: 8px 4px;
          text-align: center;
          border-bottom: 2px solid #e9ecef;
          height: 50px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: sticky;
          top: 0;
          z-index: 15;
        }

        .week-header.today {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%);
        }

        .week-day-name {
          font-size: 10px;
          font-weight: 600;
          color: #495057;
          margin-bottom: 2px;
        }

        .week-day-number {
          font-size: 14px;
          font-weight: 700;
          color: #212529;
        }

        .week-tasks-container {
          flex: 1;
          position: relative;
          border: 1px solid #e9ecef;
          border-radius: 0 0 8px 8px;
          background: white;
          cursor: pointer;
        }

        .week-tasks {
          position: relative;
          height: 100%;
          width: 100%;
        }

        .hour-lines {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 100%;
          pointer-events: none;
          z-index: 1;
        }

        .hour-line {
          position: absolute;
          left: 0;
          right: 0;
          height: 0;
          border-top: 1px dashed #dee2e6;
        }

        .week-task-block {
          padding: 4px 6px;
          border-radius: 4px;
          color: white;
          font-size: 10px;
          cursor: pointer;
          transition: transform 0.2s;
          overflow: hidden;
          border: 1px solid rgba(0, 0, 0, 0.1);
          margin: 0 2px;
          z-index: 5;
        }

        .week-task-block:hover {
          transform: scale(1.02);
          z-index: 10;
        }

        .week-task-time {
          font-weight: 700;
          margin-bottom: 2px;
          font-size: 9px;
        }

        .week-task-text {
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          margin-bottom: 2px;
        }

        .week-task-end {
          font-size: 8px;
          opacity: 0.8;
        }

        .current-time-line {
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: #dc3545;
          z-index: 100;
          pointer-events: none;
        }

        .current-time-line::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #dc3545;
        }

        .time-dot {
          position: absolute;
          left: -4px;
          top: -3px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #dc3545;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal {
          background: white;
          border-radius: 16px;
          padding: 24px;
          max-width: 400px;
          width: 100%;
          max-height: 80vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 18px;
          color: #212529;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #6c757d;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          transition: background 0.2s;
        }

        .close-btn:hover {
          background: #f8f9fa;
        }

        .task-input-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 20px;
        }

        .task-input {
          padding: 10px;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          font-size: 14px;
          color: #000;
          background: white;
          transition: border-color 0.2s;
        }
        
        .task-input::placeholder {
          color: #6c757d;
        }

        .task-input:focus {
          outline: none;
          border-color: #667eea;
        }

        .time-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .time-input {
          flex: 1;
          padding: 10px;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          font-size: 14px;
          color: #000;
          background: white;
          transition: border-color 0.2s;
        }

        .time-input:focus {
          outline: none;
          border-color: #667eea;
        }

        .time-separator {
          color: #6c757d;
          font-weight: 600;
        }

        .color-picker {
          width: 50px;
          height: 42px;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          cursor: pointer;
        }

        .add-task-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          justify-content: center;
          transition: transform 0.2s;
        }

        .add-task-btn:hover {
          transform: translateY(-2px);
        }

        .tasks-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .task-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid;
        }

        .task-time-range {
          font-weight: 700;
          color: #495057;
          font-size: 11px;
          min-width: 80px;
        }

        .task-text {
          flex: 1;
          color: #212529;
          font-size: 14px;
        }

        .delete-task-btn {
          background: none;
          border: none;
          color: #dc3545;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          transition: background 0.2s;
        }

        .delete-task-btn:hover {
          background: #fff5f5;
        }

        .no-tasks {
          text-align: center;
          color: #6c757d;
          padding: 20px;
          font-style: italic;
          font-size: 14px;
        }
      `}</style>

      <div className="calendar-wrapper">
        <div 
          className="calendar-header backdrop-blur-md"
          style={{
            backgroundColor: cardColor,
            borderColor: borderColor,
          }}
        >
          <h2 style={{ color: textColor }}>
            {viewMode === 'month' 
              ? `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`
              : viewMode === 'week'
              ? `Week of ${months[getWeekDates()[0].month]} ${getWeekDates()[0].date}, ${getWeekDates()[0].year}`
              : `${months[currentDate.getMonth()]} ${currentDate.getDate()}, ${currentDate.getFullYear()}`
            }
          </h2>
          <div className="header-controls">
            {(viewMode === 'week' || viewMode === 'day') && (
              <div className="zoom-controls">
                <button 
                  className="zoom-btn" 
                  onClick={zoomOut} 
                  disabled={zoomLevel <= 0.5}
                  style={{ 
                    color: textColor, 
                    borderColor: borderColor 
                  }}
                >
                  <span className="zoom-icon">-</span>
                </button>
                <button 
                  className="zoom-btn" 
                  onClick={zoomIn} 
                  disabled={zoomLevel >= 3}
                  style={{ 
                    color: textColor, 
                    borderColor: borderColor 
                  }}
                >
                  <span className="zoom-icon">+</span>
                </button>
              </div>
            )}
            <select 
              className="view-select" 
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as ViewMode)}
              style={{ 
                color: textColor, 
                borderColor: borderColor 
              }}
            >
              <option value="month">Month</option>
              <option value="week">Week</option>
              <option value="day">Day</option>
            </select>
            <div className="nav-buttons">
              <button 
                className="nav-btn" 
                onClick={
                  viewMode === 'month' ? previousMonth : 
                  viewMode === 'week' ? previousWeek : 
                  previousDay
                }
                style={{ 
                  color: textColor, 
                  borderColor: borderColor 
                }}
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                className="nav-btn" 
                onClick={
                  viewMode === 'month' ? nextMonth : 
                  viewMode === 'week' ? nextWeek : 
                  nextDay
                }
                style={{ 
                  color: textColor, 
                  borderColor: borderColor 
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'month' ? (
          <>
            <div className="weekdays">
              {daysOfWeek.map(day => (
                <div key={day} className="weekday">{day}</div>
              ))}
            </div>
            <div className="calendar-grid">
              {renderMonthView()}
            </div>
          </>
        ) : viewMode === 'week' ? (
          renderWeekView()
        ) : (
          renderDayView()
        )}
      </div>

      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {parsedSelectedDate && `${months[parsedSelectedDate.month]} ${parsedSelectedDate.day}, ${parsedSelectedDate.year}`}
              </h3>
              <button className="close-btn" onClick={() => setShowTaskModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="task-input-group">
              <input
                type="text"
                className="task-input"
                placeholder="Enter task description..."
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
              />
              <div className="time-row">
                <input
                  type="time"
                  className="time-input"
                  value={newTaskTime}
                  onChange={(e) => setNewTaskTime(e.target.value)}
                />
                <span className="time-separator">→</span>
                <input
                  type="time"
                  className="time-input"
                  value={newTaskEndTime}
                  onChange={(e) => setNewTaskEndTime(e.target.value)}
                />
                <input
                  type="color"
                  className="color-picker"
                  value={newTaskColor}
                  onChange={(e) => setNewTaskColor(e.target.value)}
                />
              </div>
              <button className="add-task-btn" onClick={addTask}>
                <Plus size={16} />
                Add Task
              </button>
            </div>

            <div className="tasks-list">
              {selectedDateTasks.length === 0 ? (
                <div className="no-tasks">No tasks for this day</div>
              ) : (
                selectedDateTasks.map((task, index) => (
                  <div key={index} className="task-item" style={{ borderLeftColor: task.color }}>
                    <div className="task-time-range">{task.time} - {task.endTime}</div>
                    <div className="task-text">{task.text}</div>
                    <button 
                      className="delete-task-btn"
                      onClick={() => selectedDate && deleteTask(selectedDate, index)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
