import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, BarChart3, CheckCircle, Timer, Shield, ArrowRight, Check } from 'lucide-react';
import { FocusStatsService, FocusAnalytics, DailyFocusStats } from '../../services/FocusStatsService';
import { Menu } from '../ui/menu';
import { useLightDarkMode } from '../../context/light-dark-context';
import { useAppSelector } from '@/store/hooks';

interface FocusStatsCompactProps {
  buttonRef?: React.RefObject<HTMLElement>
}

const FocusStatsCompact = ({ buttonRef }: FocusStatsCompactProps) => {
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
  const { textColor, subCardColor } = useLightDarkMode();
  const isOpen = useAppSelector(state => state.page.activeMenu === 'focus-stats');

  // Real analytics data state
  const [analytics, setAnalytics] = useState<FocusAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const focusStatsService = FocusStatsService.getInstance();

  // Load analytics data when component opens or range changes
  useEffect(() => {
    if (isOpen) {
      // Force fresh data load every time the component opens
      const loadFreshData = async () => {
        await loadAnalytics();
      };
      loadFreshData();
    }
  }, [isOpen, selectedRange]);

  const loadAnalytics = async () => {
    // Map UI range to API timeRange
    const timeRangeMap: Record<string, 'last7days' | 'last14days' | 'last30days'> = {
      'Last 7 days': 'last7days',
      'Last 14 days': 'last14days',
      'Last 30 days': 'last30days',
      'This week': 'last7days',
      'This month': 'last30days'
    };
    
    const timeRange = timeRangeMap[selectedRange] || 'last7days';
    
    try {
      setLoading(true);
      setError(null);
      
      // Add cache-busting parameter to ensure fresh data
      const cacheBuster = Date.now();
      const data = await focusStatsService.getAnalytics(timeRange);
      setAnalytics(data);
      
      // Update focus goal from analytics if available
      if (data.summary.dailyFocusGoal) {
        setFocusGoal(prev => ({ ...prev, minutes: data.summary.dailyFocusGoal }));
      }
    } catch (err: any) {
      console.error('Error loading focus analytics:', err);
      // Only set error for actual failures, not for empty data
      // Empty data should be handled by the component render logic
      if (err?.message?.includes('Authentication required') || err?.message?.includes('401') || err?.message?.includes('Unauthorized')) {
        setError('Authentication required');
      } else {
        // For other errors, show error but also try to set empty analytics
        setError('Failed to load focus stats');
        // Set empty analytics so UI can still render
        setAnalytics({
          timeRange,
          dailyStats: [],
          summary: {
            totalFocusTime: 0,
            totalTimerSessions: 0,
            totalSessionsResisted: 0,
            dailyFocusGoal: 0,
            daysGoalMet: 0,
            totalDays: 0,
            averageDailyFocus: 0
          }
        });
      }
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
    setCurrentView('goalEditor');
    setShowMenu(false);
  };

  const handleSaveGoal = async () => {
    try {
      setLoading(true);
      
      // Save goal by creating a special session with goal data
      const goalData = {
        duration: 1, // Minimum required duration
        status: 'completed' as const,
        type: 'focus',
        goal: focusGoal.minutes,
        date: new Date().toISOString()
      };
      
      await focusStatsService.createSession(goalData);
      
      // Reload analytics to reflect the new goal
      await loadAnalytics();
      
      setCurrentView('stats');
      setShowGoalEditor(false);
    } catch (err) {
      console.error('Error saving goal:', err);
      setError('Failed to save goal');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (dayIndex: number) => {
    const newDays = [...focusGoal.days];
    newDays[dayIndex] = newDays[dayIndex] === 'S' ? '' : 'S';
    setFocusGoal(prev => ({ ...prev, days: newDays }));
  };

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0;
    setFocusGoal(prev => ({ ...prev, minutes: value }));
  };

  const HeaderControls = () => (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center space-x-2">
        <button
          onClick={handlePreviousMonth}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-medium" style={{ color: textColor }}>
          {currentMonth.month} {currentMonth.year}
        </span>
        <button
          onClick={handleNextMonth}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center space-x-1 px-3 py-1 text-sm rounded-lg border hover:bg-gray-50 transition-colors"
          style={{ color: textColor }}
        >
          <span>{selectedRange}</span>
          <ChevronDown size={14} />
        </button>
        {showDropdown && (
          <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg z-10 min-w-32">
            {rangeOptions.map((option) => (
              <button
                key={option}
                onClick={() => {
                  setSelectedRange(option);
                  setShowDropdown(false);
                }}
                className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const HistoryContent = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold" style={{ color: textColor }}>Focus History</h3>
        <button
          onClick={handleBackToStats}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Back to Stats
        </button>
      </div>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-500">Loading history...</p>
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <p className="text-sm text-red-500">{error}</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {historyData.length === 0 ? (
            <p className="text-center py-4" style={{ color: textColor, opacity: 0.7 }}>No focus sessions found</p>
          ) : (
            historyData.map((day, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg"
                style={{ backgroundColor: subCardColor }}
              >
                <div className="flex items-center space-x-3">
                  <div className="text-sm font-medium" style={{ color: textColor }}>
                    {day.date}
                  </div>
                  <div className="text-sm text-gray-500">
                    {day.time}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {day.completed && (
                    <CheckCircle size={16} className="text-green-500" />
                  )}
                  <span className="text-xs text-gray-500">
                    {day.tasks} tasks
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  const GoalEditorContent = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold" style={{ color: textColor }}>Daily Focus Goal</h3>
        <button
          onClick={() => setCurrentView('stats')}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Cancel
        </button>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
            Minutes per day
          </label>
          <input
            type="number"
            value={focusGoal.minutes}
            onChange={handleMinutesChange}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            min="1"
            max="480"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
            Days of the week
          </label>
          <div className="grid grid-cols-7 gap-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
              <button
                key={index}
                onClick={() => toggleDay(index)}
                className={`p-2 text-xs rounded-lg transition-colors ${
                  focusGoal.days[index] === 'S' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
        
        <button
          onClick={handleSaveGoal}
          disabled={loading}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Saving...' : 'Save Goal'}
        </button>
      </div>
    </div>
  );

  const StatsContent = () => (
    <div className="space-y-4">
      <HeaderControls />
      
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-500">Loading stats...</p>
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <p className="text-sm text-red-500">{error}</p>
        </div>
      ) : !analytics || (analytics.dailyStats && analytics.dailyStats.length === 0) ? (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: textColor, opacity: 0.7 }}>No focus sessions found</p>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 rounded-xl text-center" style={{ backgroundColor: subCardColor }}>
              <div className="text-lg font-bold text-blue-600">{totalFocused}</div>
              <div className="text-xs text-gray-500">Total Focused</div>
            </div>
            <div className="p-3 rounded-xl text-center" style={{ backgroundColor: subCardColor }}>
              <div className="text-lg font-bold text-green-600">{currentMonthData.timers}</div>
              <div className="text-xs text-gray-500">Timer Sessions</div>
            </div>
          </div>
          
          {/* Chart */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium" style={{ color: textColor }}>Daily Progress</h4>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-xs text-gray-500">Focus Time</span>
                </div>
                {focusGoal.enabled && (
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-gray-500">Goal</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="relative" style={{ height: `${chartHeight + 40}px` }}>
              {/* Y-axis labels */}
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400">
                {yAxisLabels.map((label, index) => (
                  <div key={index} className="flex items-center">
                    <span>{formatTime(label)}</span>
                  </div>
                ))}
              </div>
              
              {/* Chart area */}
              <div className="ml-8 relative" style={{ height: `${chartHeight}px` }}>
                {/* Goal line */}
                {focusGoal.enabled && (
                  <div
                    className="absolute w-full border-t-2 border-green-500 border-dashed"
                    style={{ bottom: `${toPxFixed(goalMinutes)}px` }}
                  >
                    <div className="absolute -top-2 -right-8 text-xs text-green-600 font-medium">
                      {formatTime(goalMinutes)}
                    </div>
                  </div>
                )}
                
                {/* Bars */}
                <div className="flex items-end justify-between h-full space-x-1">
                  {weekData.map((day, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div className="relative w-full">
                        <div
                          className="w-full bg-blue-500 rounded-t-sm transition-all duration-300"
                          style={{ 
                            height: `${toPxFixed(day.minutes)}px`,
                            minHeight: day.minutes > 0 ? '2px' : '0px'
                          }}
                        >
                          {day.completed && (
                            <div className="absolute -top-1 -right-1">
                              <CheckCircle size={12} className="text-green-500" />
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-xs mt-1" style={{ color: textColor }}>
                        {day.day}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Additional Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl text-center" style={{ backgroundColor: subCardColor }}>
              <div className="text-lg font-bold text-purple-600">{currentMonthData.tasks}</div>
              <div className="text-xs text-gray-500">Tasks</div>
            </div>
            <div className="p-3 rounded-xl text-center" style={{ backgroundColor: subCardColor }}>
              <div className="text-lg font-bold text-orange-600">{currentMonthData.resisted}</div>
              <div className="text-xs text-gray-500">Resisted</div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-2">
            <button
              onClick={handleStartFocusing}
              className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Start Focusing
            </button>
            <button
              onClick={handleFocusHistory}
              className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
            >
              History
            </button>
          </div>
        </>
      )}
    </div>
  );

  const getContent = () => {
    switch (currentView) {
      case 'goalEditor':
        return <GoalEditorContent />;
      case 'history':
        return <HistoryContent />;
      default:
        return <StatsContent />;
    }
  };

  return (
    <Menu
      id="focus-stats"
      title="Focus Stats"
      content={getContent()}
      buttonRef={buttonRef}
      position='top-right'
    />
  );
};

export default FocusStatsCompact; 