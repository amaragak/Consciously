import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, BarChart3, CheckCircle, Timer, Shield, ArrowRight, Check } from 'lucide-react';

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

  if (!isOpen) return null;

  const rangeOptions = [
    'Last 7 days',
    'Last 14 days', 
    'Last 30 days',
    'This week',
    'This month'
  ];

  // Generate data based on selected range
  const generateChartData = (range: string) => {
    const today = new Date();
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const fullDayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    switch (range) {
      case 'Last 7 days':
        return Array.from({ length: 7 }, (_, i) => {
          const date = new Date(today);
          date.setDate(today.getDate() - (6 - i));
          const dayIndex = date.getDay();
          return {
            day: dayNames[dayIndex],
            hours: Math.random() * 4,
            completed: Math.random() > 0.4
          };
        });
        
      case 'Last 14 days':
        return Array.from({ length: 14 }, (_, i) => {
          const date = new Date(today);
          date.setDate(today.getDate() - (13 - i));
          return {
            day: `${date.getDate()}`,
            hours: Math.random() * 4,
            completed: Math.random() > 0.4
          };
        });
        
      case 'Last 30 days':
        // Show 14 bars representing 30 days (grouped)
        return Array.from({ length: 14 }, (_, i) => {
          const startDate = new Date(today);
          startDate.setDate(today.getDate() - 29 + (i * 2));
          const endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + 1);
          return {
            day: `${startDate.getDate()}-${endDate.getDate()}`,
            hours: Math.random() * 6,
            completed: Math.random() > 0.3
          };
        });
        
      case 'This week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
        return Array.from({ length: 7 }, (_, i) => {
          const date = new Date(startOfWeek);
          date.setDate(startOfWeek.getDate() + i);
          return {
            day: fullDayNames[(i + 1) % 7].slice(0, 3), // Mon, Tue, etc
            hours: Math.random() * 4,
            completed: Math.random() > 0.4
          };
        });
        
      case 'This month':
        return Array.from({ length: 7 }, (_, i) => {
          const date = new Date(today);
          date.setDate(today.getDate() - (6 - i));
          const dayIndex = date.getDay();
          return {
            day: dayNames[dayIndex],
            hours: Math.random() * 4,
            completed: Math.random() > 0.4
          };
        });
        
      default:
        return [];
    }
  };

  const weekData = generateChartData(selectedRange);

  const historyDataByMonth = {
    'Jun 2025': [
      { date: 'Fri Jun 6', time: '4m', completed: false, tasks: 0 },
      { date: 'Thu Jun 5', time: '25m', completed: false, tasks: 0 },
      { date: 'Wed Jun 4', time: '—', completed: false, tasks: 0 },
      { date: 'Tue Jun 3', time: '3h 19m', completed: true, tasks: 0 },
      { date: 'Mon Jun 2', time: '4h 19m', completed: true, tasks: 3 },
      { date: 'Sun Jun 1', time: '1h 47m', completed: false, tasks: 5 }
    ],
    'May 2025': [
      { date: 'Sat May 31', time: '45m', completed: false, tasks: 0 },
      { date: 'Fri May 30', time: '31m', completed: false, tasks: 0 },
      { date: 'Thu May 29', time: '—', completed: false, tasks: 0 },
      { date: 'Wed May 28', time: '—', completed: false, tasks: 0 },
      { date: 'Tue May 27', time: '—', completed: false, tasks: 0 },
      { date: 'Mon May 26', time: '—', completed: false, tasks: 0 },
      { date: 'Sun May 25', time: '—', completed: false, tasks: 0 },
      { date: 'Sat May 24', time: '—', completed: false, tasks: 0 },
      { date: 'Fri May 23', time: '—', completed: false, tasks: 0 },
      { date: 'Thu May 22', time: '—', completed: false, tasks: 0 },
      { date: 'Wed May 21', time: '—', completed: false, tasks: 0 }
    ]
  };

  const currentMonthKey = `${currentMonth.month} ${currentMonth.year}`;
  const historyData = historyDataByMonth[currentMonthKey] || historyDataByMonth['Jun 2025'];

  const monthlyTotals = {
    'Jun 2025': { focused: '9h 54m focused', tasks: 8, timers: 26, resisted: 4 },
    'May 2025': { focused: '1h 16m focused', tasks: 0, timers: 3, resisted: 5 }
  };

  const currentMonthData = monthlyTotals[currentMonthKey] || monthlyTotals['Jun 2025'];
  const totalFocused = currentView === 'stats' ? '9h 55m focused' : currentMonthData.focused;
  const monthYear = currentMonthKey;

  // Calculate dynamic chart parameters based on goal
  const goalHours = focusGoal.minutes / 60;
  const maxHours = Math.max(4, Math.ceil(goalHours * 1.3));
  const chartHeight = Math.min(maxHours * 14, 112);
  const yAxisLabels = Array.from({ length: maxHours + 1 }, (_, i) => maxHours - i);

  const formatTime = (hours: number) => {
    if (hours === 0) return '0m';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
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

  const handleSaveGoal = () => {
    setShowGoalEditor(false);
    console.log('Saving goal:', focusGoal);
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

      <div className="mb-4">
        <div className="flex items-end justify-between relative px-2" style={{ height: `140px` }}>
          {/* Y-axis labels positioned inside */}
          <div className="absolute left-0 top-0 bottom-4 w-4 flex flex-col justify-between text-right py-1">
            {yAxisLabels.map((hour) => (
              <span key={hour} className="text-[7px] text-gray-400 leading-none">
                {hour}h
              </span>
            ))}
          </div>
          
          {/* Grid lines start after y-axis */}
          <div className="absolute left-4 right-0 top-0 bottom-4 flex flex-col justify-between py-1">
            {yAxisLabels.map((hour) => (
              <div key={hour} className="h-px bg-gray-200"></div>
            ))}
          </div>
          
          {/* Goal line - positioned accurately based on goalHours relative to maxHours */}
          <div 
            className="absolute left-4 right-0 h-px bg-emerald-500 z-10"
            style={{ 
              bottom: `${4 + ((maxHours - goalHours) / maxHours) * 120}px` 
            }}
          >
          </div>
          
          {/* Goal label positioned close to the goal line */}
          <div 
            className="absolute text-right z-10"
            style={{ 
              bottom: `${4 + ((maxHours - goalHours) / maxHours) * 120 - 4}px`,
              left: '-12px',
              width: '10px'
            }}
          >
            <span className="text-[7px] text-emerald-600 font-bold leading-none">
              Goal
            </span>
          </div>

          {/* Chart bars - positioned to start exactly at the 0h grid line */}
          <div className="absolute left-4 right-0 bottom-4" style={{ height: `120px` }}>
            <div className="flex items-end justify-between h-full">
              {weekData.map((data, index) => (
                <div key={index} className="flex flex-col items-center group relative flex-1">
                  {/* Completion indicator positioned above the bar */}
                  {data.completed && data.hours > 0 && (
                    <div 
                      className="absolute left-1/2 transform -translate-x-1/2 z-20"
                      style={{ bottom: `${(data.hours / maxHours) * 120 + 2}px` }}
                    >
                      <div className="w-1.5 h-1.5 bg-white rounded-full flex items-center justify-center border border-emerald-600">
                        <Check className="w-1 h-1 text-emerald-600" />
                      </div>
                    </div>
                  )}
                  
                  {/* Bar that grows upward from 0h baseline */}
                  <div
                    className={`w-2.5 rounded-t-sm transition-all duration-300 relative ${
                      data.hours > 0 
                        ? data.completed 
                          ? 'bg-emerald-600' 
                          : 'bg-emerald-500'
                        : 'bg-gray-200'
                    }`}
                    style={{ 
                      height: `${Math.max((data.hours / maxHours) * 120, data.hours > 0 ? 2 : 1)}px`
                    }}
                  >
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-[7px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                      {formatTime(data.hours)}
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

      <div className="grid grid-cols-3 gap-1.5 mb-3">
        <div className="bg-slate-50 rounded-lg p-1.5 text-center border border-gray-100 hover:bg-gray-100 transition-colors" style={{ backgroundColor: '#f9feff' }}>
          <div className="text-sm font-bold text-gray-900 font-['Poppins']">9</div>
          <div className="flex items-center justify-center gap-0.5 text-gray-500 text-[10px] font-['Poppins']">
            <CheckCircle className="w-2 h-2" />
            Tasks
          </div>
        </div>
        
        <div className="bg-slate-50 rounded-lg p-1.5 text-center border border-gray-100 hover:bg-gray-100 transition-colors" style={{ backgroundColor: '#f9feff' }}>
          <div className="text-sm font-bold text-gray-900 font-['Poppins']">30</div>
          <div className="flex items-center justify-center gap-0.5 text-gray-500 text-[10px] font-['Poppins']">
            <Timer className="w-2 h-2" />
            Timers
          </div>
        </div>
        
        <div className="bg-slate-50 rounded-lg p-1.5 text-center border border-gray-100 hover:bg-gray-100 transition-colors" style={{ backgroundColor: '#f9feff' }}>
          <div className="text-sm font-bold text-gray-900 font-['Poppins']">6</div>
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
