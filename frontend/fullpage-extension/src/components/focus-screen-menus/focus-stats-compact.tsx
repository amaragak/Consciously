import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, BarChart3, CheckCircle, Timer, Shield, ArrowRight, Check } from 'lucide-react';
import { FocusStatsService, FocusAnalytics, DailyFocusStats } from '../../services/FocusStatsService';

interface FocusStatsCompactProps {
  isOpen: boolean
  onClose: () => void
}

const FocusStatsCompact = ({ isOpen, onClose }: FocusStatsCompactProps) => {
  const [currentView, setCurrentView] = useState('stats');
  const [selectedRange, setSelectedRange] = useState('Last 7 days');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [currentMonth, setCurrentMonth] = useState({ month: 'Jun', year: 2025 });
  const [focusGoal, setFocusGoal] = useState({ 
    enabled: true, 
    minutes: 60, 
    days: ['S', 'M', 'T', 'W', 'T', 'F', 'S'] 
  });

  // Real analytics data state
  const [analytics, setAnalytics] = useState<FocusAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const focusStatsService = FocusStatsService.getInstance();

  // Load analytics data when component opens or range changes
  useEffect(() => {
    if (isOpen) {
      loadAnalytics();
    }
  }, [isOpen, selectedRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Map UI range to API timeRange
      const timeRangeMap: Record<string, 'last7days' | 'last14days' | 'last30days'> = {
        'Last 7 days': 'last7days',
        'Last 14 days': 'last14days',
        'Last 30 days': 'last30days',
        'This week': 'last7days',
        'This month': 'last30days'
      };
      
      const timeRange = timeRangeMap[selectedRange] || 'last7days';
      const data = await focusStatsService.getAnalytics(timeRange);
      setAnalytics(data);
      
      // Update focus goal from analytics if available
      if (data.summary.dailyFocusGoal) {
        setFocusGoal(prev => ({ ...prev, minutes: data.summary.dailyFocusGoal }));
      }
    } catch (err) {
      console.error('Error loading focus analytics:', err);
      setError('Failed to load focus stats');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const rangeOptions = [
    'Last 7 days',
    'Last 14 days', 
    'Last 30 days',
    'This week',
    'This month'
  ];

  // Generate chart data from real analytics
  const generateChartData = () => {
    if (!analytics) return [];
    
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const fullDayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
         return analytics.dailyStats.map((stat: DailyFocusStats) => {
       const date = new Date(stat.date);
       const dayIndex = date.getDay();
       const minutes = stat.totalDuration; // Keep as minutes
       const goalMet = focusGoal.enabled ? stat.totalDuration >= focusGoal.minutes : false;
      
      let dayLabel = '';
      switch (selectedRange) {
        case 'Last 7 days':
        case 'This week':
        case 'This month':
          dayLabel = dayNames[dayIndex];
          break;
        case 'Last 14 days':
          dayLabel = `${date.getDate()}`;
          break;
        case 'Last 30 days':
          dayLabel = `${date.getDate()}`;
          break;
        default:
          dayLabel = dayNames[dayIndex];
      }
      
      return {
        day: dayLabel,
        minutes: minutes,
        completed: goalMet
      };
    });
  };

  const weekData = generateChartData();

  // Generate history data from real analytics
  const generateHistoryData = () => {
    if (!analytics) return [];
    
    return analytics.dailyStats.map((stat: DailyFocusStats) => {
      const date = new Date(stat.date);
      const formattedDate = date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
      
      const formatTime = (minutes: number) => {
        if (minutes === 0) return '—';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours === 0) return `${mins}m`;
        if (mins === 0) return `${hours}h`;
        return `${hours}h ${mins}m`;
      };
      
      return {
        date: formattedDate,
        time: formatTime(stat.totalDuration),
        completed: stat.goalMet,
        tasks: 0 // TODO: Link with task data when available
      };
    }).reverse(); // Show most recent first
  };

  const historyData = generateHistoryData();

  // Generate summary stats from real analytics
  const generateSummaryStats = () => {
    if (!analytics) {
      return {
        focused: '0m focused',
        tasks: 0,
        timers: 0,
        resisted: 0
      };
    }

    const formatTime = (minutes: number) => {
      if (minutes === 0) return '0m';
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      if (hours === 0) return `${mins}m`;
      if (mins === 0) return `${hours}h`;
      return `${hours}h ${mins}m`;
    };

    return {
      focused: `${formatTime(analytics.summary.totalFocusTime)} focused`,
      tasks: 0, // TODO: Link with task data when available
      timers: analytics.summary.totalTimerSessions,
      resisted: analytics.summary.totalSessionsResisted
    };
  };

  const currentMonthData = generateSummaryStats();
  const totalFocused = currentMonthData.focused;
  const monthYear = selectedRange;

  // Fixed chart parameters - always use 240 minutes as the reference scale
  const fixedMaxMinutes = 240;
  const chartHeight = 112; // Fixed chart height
  const yAxisLabels = Array.from({ length: 5 }, (_, i) => (4 - i) * 60); // 240, 180, 120, 60, 0 minutes (top to bottom)
  const goalMinutes = focusGoal.minutes;
  
  // Fixed scale for all positioning - bars, goals, and indicators
  // This converts minutes to pixels from the bottom of the chart (0 minutes = 0px from bottom)
  const toPxFixed = (minutes: number) => (minutes / fixedMaxMinutes) * chartHeight;

  const formatTime = (minutes: number) => {
    if (minutes === 0) return '0m';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const handleStartFocusing = () => {
    console.log('Starting focus session...');
  };

  const handleFocusHistory = () => {
    setCurrentView('history');
  };

  const handleBackToStats = () => {
    setCurrentView('stats');
  };

  const handlePreviousMonth = () => {
    if (currentMonth.month === 'Jun') {
      setCurrentMonth({ month: 'May', year: 2025 });
    } else if (currentMonth.month === 'May') {
      setCurrentMonth({ month: 'Apr', year: 2025 });
    }
  };

  const handleNextMonth = () => {
    if (currentMonth.month === 'May') {
      setCurrentMonth({ month: 'Jun', year: 2025 });
    } else if (currentMonth.month === 'Apr') {
      setCurrentMonth({ month: 'May', year: 2025 });
    }
  };

  const handleEditGoal = () => {
    setShowGoalEditor(true);
    setShowMenu(false);
  };

  const handleSaveGoal = async () => {
    try {
      setLoading(true);
      
      // Save goal by creating a special session with goal data
      const goalData = {
        duration: 1, // Minimum required duration
        status: 'completed' as const,
        timerSessionsStarted: 0,
        sessionsResisted: 0,
        focusGoal: focusGoal.minutes,
        notes: `Daily focus goal updated to ${focusGoal.minutes} minutes. Days: ${focusGoal.days.join(', ')}. Enabled: ${focusGoal.enabled}`
      };
      
      await focusStatsService.createSession(goalData);
      setShowGoalEditor(false);
      
      // Optimistically update chart immediately
      setFocusGoal(prev => ({ ...prev, minutes: focusGoal.minutes }));

      // Wait a moment for the new session to appear in the GSI (eventual consistency)
      await new Promise(res => setTimeout(res, 1000));

      // Reload analytics to reflect new goal once Dynamo has caught up
      await loadAnalytics();
    } catch (err) {
      console.error('Error saving focus goal:', err);
      setError('Failed to save focus goal');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (dayIndex: number) => {
    const newDays = [...focusGoal.days];
    const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const day = dayLabels[dayIndex];
    
    if (newDays.includes(day)) {
      newDays.splice(newDays.indexOf(day), 1);
    } else {
      newDays.push(day);
    }
    
    setFocusGoal({ ...focusGoal, days: newDays });
  };

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(1, Math.min(480, parseInt(e.target.value) || 1));
    setFocusGoal({ ...focusGoal, minutes: value });
  };

  // Goal Editor Modal
  if (showGoalEditor) {
    return (
      <div className="w-[320px] h-[400px] bg-white rounded-2xl p-4 shadow-xl border border-gray-200 font-['Poppins']">
        <div className="flex items-center gap-3 mb-6">
          <button 
            onClick={() => setShowGoalEditor(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h2 className="text-lg font-semibold text-gray-900">Edit Daily Focus Goal</h2>
        </div>

        <div className="flex items-center justify-between mb-6">
          <span className="text-gray-700 font-medium">DAILY FOCUS GOAL</span>
          <button
            onClick={() => setFocusGoal({ ...focusGoal, enabled: !focusGoal.enabled })}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              focusGoal.enabled ? 'bg-emerald-600' : 'bg-gray-300'
            }`}
          >
            <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
              focusGoal.enabled ? 'translate-x-6' : 'translate-x-0.5'
            }`} />
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-gray-500 text-sm font-medium mb-2">MINUTES</label>
          <input
            type="number"
            value={focusGoal.minutes}
            onChange={handleMinutesChange}
            min="1"
            max="480"
            className="w-full bg-transparent border-b-2 border-gray-300 text-gray-900 text-2xl font-bold pb-2 focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div className="mb-8">
          <label className="block text-gray-500 text-sm font-medium mb-4">DAYS</label>
          <div className="flex gap-2 justify-between">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
              <button
                key={index}
                onClick={() => toggleDay(index)}
                className={`w-10 h-10 rounded-full font-medium transition-colors ${
                  focusGoal.days.includes(day)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSaveGoal}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-6 rounded-xl font-medium transition-colors"
        >
          Save
        </button>
      </div>
    );
  }

  if (currentView === 'history') {
    return (
      <div className="w-[320px] h-[400px] bg-white rounded-2xl p-4 shadow-xl border border-gray-200 font-['Poppins']">
        <div className="flex items-center gap-3 mb-5">
          <button 
            onClick={handleBackToStats}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h2 className="text-lg font-semibold text-gray-900">Focus History</h2>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 mb-4 border border-blue-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <button 
              onClick={handlePreviousMonth}
              className="p-1 hover:bg-white/50 rounded transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <div className="text-center">
              <div className="text-gray-600 text-xs font-medium font-['Poppins']">{monthYear}</div>
              <div className="text-lg font-bold text-gray-900 font-['Poppins']">{totalFocused}</div>
            </div>
            <button 
              onClick={handleNextMonth}
              className="p-1 hover:bg-white/50 rounded transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-2 text-center border border-emerald-200 shadow-sm">
            <div className="text-lg font-bold text-emerald-800 font-['Poppins']">{currentMonthData.tasks}</div>
            <div className="flex items-center justify-center gap-1 text-emerald-600 text-[10px] font-medium font-['Poppins']">
              <CheckCircle className="w-3 h-3" />
              Tasks
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-2 text-center border border-blue-200 shadow-sm">
            <div className="text-lg font-bold text-blue-800 font-['Poppins']">{currentMonthData.timers}</div>
            <div className="flex items-center justify-center gap-1 text-blue-600 text-[10px] font-medium font-['Poppins']">
              <Timer className="w-3 h-3" />
              Timers
            </div>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-2 text-center border border-orange-200 shadow-sm">
            <div className="text-lg font-bold text-orange-800 font-['Poppins']">{currentMonthData.resisted}</div>
            <div className="flex items-center justify-center gap-1 text-orange-600 text-[10px] font-medium font-['Poppins']">
              <Shield className="w-3 h-3" />
              Resisted
            </div>
          </div>
        </div>

        <div className="space-y-1 max-h-40 overflow-y-auto">
          {historyData.map((day, index) => (
            <div key={index} className="flex items-center justify-between py-1 px-2 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-2">
                <span className="text-gray-900 text-xs font-medium min-w-[70px] font-['Poppins']">{day.date}</span>
                {day.tasks > 0 && (
                  <div className="flex items-center gap-1 bg-emerald-100 px-1 py-0.5 rounded-full">
                    <CheckCircle className="w-2 h-2 text-emerald-600" />
                    <span className="text-[10px] text-emerald-700 font-medium font-['Poppins']">{day.tasks}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-700 text-xs font-medium min-w-[40px] text-right font-['Poppins']">{day.time}</span>
                <div className="w-4 h-4">
                  {day.completed ? (
                    <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm">
                      <Check className="w-2 h-2 text-white" />
                    </div>
                  ) : (
                    <div className="w-4 h-4 border-2 border-gray-300 rounded-full bg-gray-50"></div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-[320px] h-[400px] bg-white rounded-2xl p-4 shadow-xl border border-gray-200 font-['Poppins']">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-gray-600" />
          <h2 className="text-base font-semibold text-gray-900 font-['Poppins']">Focus Stats</h2>
        </div>
        <button 
          onClick={() => setShowMenu(!showMenu)}
          className="p-1 hover:bg-gray-100 rounded-lg transition-colors relative"
        >
          <div className="flex flex-col gap-0.5">
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
          </div>
          
          {showMenu && (
            <div className="absolute top-full right-0 mt-1 bg-emerald-600 rounded-xl shadow-xl z-20 min-w-[140px] py-1">
              <button
                onClick={handleEditGoal}
                className="w-full px-3 py-2 text-left text-white hover:bg-emerald-700 rounded-xl transition-colors"
              >
                <span className="text-sm font-medium whitespace-nowrap">Edit daily focus goal</span>
              </button>
            </div>
          )}
        </button>
      </div>

      <div className="relative mb-2">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <span className="text-xs font-['Poppins']">{selectedRange}</span>
          <ChevronDown className="w-3 h-3" />
        </button>
        
        {showDropdown && (
          <div className="absolute top-full left-0 mt-1 bg-emerald-600 rounded-xl shadow-xl z-10 min-w-[140px] py-1">
            {rangeOptions.map((option) => (
              <button
                key={option}
                onClick={() => {
                  setSelectedRange(option);
                  setShowDropdown(false);
                }}
                className="w-full px-3 py-2 text-left text-white hover:bg-emerald-700 first:rounded-t-xl last:rounded-b-xl transition-colors flex items-center gap-2"
              >
                <div className={`w-2.5 h-2.5 rounded-full border border-white ${
                  selectedRange === option ? 'bg-white' : 'bg-transparent'
                }`}></div>
                <span className="text-sm font-medium font-['Poppins']">{option}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="text-base font-bold text-gray-900 mb-2 font-['Poppins']">{totalFocused}</div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-2 mb-3">
          <p className="text-red-700 text-xs font-medium">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="mb-4 flex items-center justify-center h-[140px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : (
        <div className="mb-4">
        <div className="flex items-end justify-between relative px-2" style={{ height: `${chartHeight + 20}px` }}>
          {/* Y-axis labels positioned at exact grid positions */}
          <div className="absolute left-0 top-0 bottom-4 w-4 text-right">
            {yAxisLabels.map((minutes) => (
              <span 
                key={minutes} 
                className="text-[7px] text-gray-400 leading-none absolute"
                style={{
                  bottom: `${toPxFixed(minutes)}px`
                }}
              >
                {minutes}m
              </span>
            ))}
          </div>
          
          {/* Grid lines and goal line positioned in same coordinate system */}
          <div className="absolute left-4 right-0 top-0 bottom-4">
            {yAxisLabels.map((minutes) => (
              <div 
                key={minutes} 
                className="h-px bg-gray-200 absolute left-0 right-0"
                style={{
                  bottom: `${toPxFixed(minutes)}px`
                }}
              ></div>
            ))}
            
            {/* Goal line positioned in same container as grid lines */}
            {focusGoal.enabled && goalMinutes > 0 && (
              <>
                <div 
                  className="h-px bg-emerald-500 absolute left-0 right-0 z-10"
                  style={{
                    bottom: `${toPxFixed(goalMinutes)}px`
                  }}
                >
                </div>
                
                {/* Goal label positioned relative to goal line */}
                <div 
                  className="absolute text-right z-10"
                  style={{
                    bottom: `${toPxFixed(goalMinutes) - 4}px`,
                    left: '-16px',
                    width: '14px'
                  }}
                >
                  <span className="text-[7px] text-emerald-600 font-bold leading-none">
                    Goal
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Chart bars - positioned to start exactly at the 0m grid line */}
          <div className="absolute left-4 right-0 bottom-4" style={{ height: `${chartHeight}px` }}>
            <div className="flex items-end justify-between h-full">
              {weekData.map((data, index) => (
                <div key={index} className="flex flex-col items-center group relative flex-1">
                  {/* Completion indicator positioned above the bar */}
                  {data.completed && data.minutes > 0 && (
                    <div 
                      className="absolute left-1/2 transform -translate-x-1/2 z-20"
                      style={{ bottom: `${toPxFixed(data.minutes) + 2}px` }}
                    >
                      <div className="w-1.5 h-1.5 bg-white rounded-full flex items-center justify-center border border-emerald-600">
                        <Check className="w-1 h-1 text-emerald-600" />
                      </div>
                    </div>
                  )}
                  
                  {/* Bar that grows upward from 0m baseline */}
                  <div
                    className={`w-2.5 rounded-t-sm transition-all duration-300 relative ${
                      data.minutes > 0 
                        ? data.completed 
                          ? 'bg-emerald-600' 
                          : 'bg-emerald-500'
                        : 'bg-gray-200'
                    }`}
                    style={{ 
                      height: `${Math.max(toPxFixed(data.minutes), data.minutes > 0 ? 2 : 1)}px`
                    }}
                  >
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-[7px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                      {formatTime(data.minutes)}
                    </div>
                  </div>
                  
                  {/* Day label below the chart */}
                  <span className="text-[7px] text-gray-500 mt-1 font-medium absolute font-['Poppins']" style={{ bottom: '-16px' }}>
                    {data.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}

      <div className="grid grid-cols-3 gap-1.5 mb-3">
        <div className="bg-slate-50 rounded-lg p-1.5 text-center border border-gray-100 hover:bg-gray-100 transition-colors" style={{ backgroundColor: '#f9feff' }}>
          <div className="text-sm font-bold text-gray-900 font-['Poppins']">{currentMonthData.tasks}</div>
          <div className="flex items-center justify-center gap-0.5 text-gray-500 text-[10px] font-['Poppins']">
            <CheckCircle className="w-2 h-2" />
            Tasks
          </div>
        </div>
        
        <div className="bg-slate-50 rounded-lg p-1.5 text-center border border-gray-100 hover:bg-gray-100 transition-colors" style={{ backgroundColor: '#f9feff' }}>
          <div className="text-sm font-bold text-gray-900 font-['Poppins']">{currentMonthData.timers}</div>
          <div className="flex items-center justify-center gap-0.5 text-gray-500 text-[10px] font-['Poppins']">
            <Timer className="w-2 h-2" />
            Timers
          </div>
        </div>
        
        <div className="bg-slate-50 rounded-lg p-1.5 text-center border border-gray-100 hover:bg-gray-100 transition-colors" style={{ backgroundColor: '#f9feff' }}>
          <div className="text-sm font-bold text-gray-900 font-['Poppins']">{currentMonthData.resisted}</div>
          <div className="flex items-center justify-center gap-0.5 text-gray-500 text-[10px] font-['Poppins']">
            <Shield className="w-2 h-2" />
            Resisted
          </div>
        </div>
      </div>

      <div className="flex gap-1.5">
        <button 
          onClick={handleStartFocusing}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-lg text-xs font-medium transition-colors font-['Poppins']"
        >
          Start focusing
        </button>
        <button 
          onClick={handleFocusHistory}
          className="flex items-center gap-1 text-gray-600 hover:text-gray-900 py-2 px-3 rounded-lg border border-gray-300 hover:border-gray-400 transition-colors text-xs font-['Poppins']"
        >
          Focus History
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {(showDropdown || showMenu) && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => {
            setShowDropdown(false);
            setShowMenu(false);
          }}
        />
      )}
    </div>
  );
};

export default FocusStatsCompact;
