import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Settings, ArrowLeft } from 'lucide-react';

interface TabStashMenuProps {
  isOpen: boolean
  onClose: () => void
}

const mockHistoryData = [
  {
    date: '2025-06-09',
    sessions: 4,
    tabs: 14,
    actions: [
      { time: '10:00 AM', action: 'Manual stash created', tabs: 5 },
      { time: '09:00 AM', action: 'Passive stash triggered', tabs: 2 },
      { time: '08:30 AM', action: 'Manual stash created', tabs: 4 }
    ]
  },
  {
    date: '2025-06-08',
    sessions: 3,
    tabs: 9,
    actions: [
      { time: '11:30 AM', action: 'Session restored', tabs: 3 },
      { time: '10:15 AM', action: 'Manual stash created', tabs: 6 }
    ]
  },
  {
    date: '2025-06-07',
    sessions: 2,
    tabs: 7,
    actions: [
      { time: '02:45 PM', action: 'Passive stash triggered', tabs: 4 },
      { time: '09:20 AM', action: 'Manual stash created', tabs: 3 }
    ]
  }
];

const mockStashSessions = [
  {
    id: 'session-1',
    mode: 'manual',
    created_at: '2025-06-09 10:00 AM',
    tabs: [
      { title: 'Notion – Dashboard', url: 'https://notion.so/workspace' },
      { title: 'Conciously App – Builder', url: 'https://conciously.app/builder' },
      { title: 'ChatGPT', url: 'https://chat.openai.com' },
      { title: 'GitHub – Repository', url: 'https://github.com/user/repo' },
      { title: 'Stack Overflow', url: 'https://stackoverflow.com' }
    ]
  },
  {
    id: 'session-2',
    mode: 'passive',
    created_at: '2025-06-09 09:00 AM',
    tabs: [
      { title: 'Twitter', url: 'https://twitter.com' },
      { title: 'YouTube', url: 'https://youtube.com' },
      { title: 'Reddit', url: 'https://reddit.com' }
    ]
  },
  {
    id: 'session-3',
    mode: 'manual',
    created_at: '2025-06-09 08:30 AM',
    tabs: [
      { title: 'Gmail', url: 'https://gmail.com' },
      { title: 'Google Calendar', url: 'https://calendar.google.com' },
      { title: 'Slack', url: 'https://slack.com' },
      { title: 'Figma', url: 'https://figma.com' }
    ]
  },
  {
    id: 'session-4',
    mode: 'passive',
    created_at: '2025-06-09 07:45 AM',
    tabs: [
      { title: 'Spotify', url: 'https://spotify.com' },
      { title: 'Netflix', url: 'https://netflix.com' }
    ]
  }
];

export default function TabStashMenu({ isOpen, onClose }: TabStashMenuProps) {
  const [passiveEnabled, setPassiveEnabled] = useState(false);
  const [sessions] = useState(mockStashSessions);
  const [currentSessionIndex, setCurrentSessionIndex] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  if (!isOpen) return null;

  const togglePassive = () => setPassiveEnabled(prev => !prev);

  const nextSession = () => {
    setCurrentSessionIndex(prev => (prev + 1) % sessions.length);
  };

  const prevSession = () => {
    setCurrentSessionIndex(prev => (prev - 1 + sessions.length) % sessions.length);
  };

  // Function to get favicon URL from website URL
  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=16`;
    } catch {
      return `https://www.google.com/s2/favicons?domain=example.com&sz=16`;
    }
  };

  const currentSession = sessions[currentSessionIndex];

  // History Component
  if (showHistory) {
    return (
      <div className="fixed top-20 left-6 w-80 bg-white rounded-3xl shadow-2xl p-5 z-40 mx-auto font-sans">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowHistory(false)}
              className="p-1 rounded-md hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">History</h1>
          </div>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
          </button>
        </div>

        <div className="mb-4">
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-blue-50 p-3 rounded-xl text-center">
              <div className="text-lg font-bold text-blue-600">
                {mockHistoryData.reduce((acc, day) => acc + day.sessions, 0)}
              </div>
              <div className="text-xs text-blue-500">Total Sessions</div>
            </div>
            <div className="bg-green-50 p-3 rounded-xl text-center">
              <div className="text-lg font-bold text-green-600">
                {mockHistoryData.reduce((acc, day) => acc + day.tabs, 0)}
              </div>
              <div className="text-xs text-green-500">Total Tabs</div>
            </div>
            <div className="bg-purple-50 p-3 rounded-xl text-center">
              <div className="text-lg font-bold text-purple-600">3</div>
              <div className="text-xs text-purple-500">Days Active</div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">Recent Activity</h3>
          <div className="max-h-64 overflow-y-auto pr-2" style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#cbd5e1 #f1f5f9'
          }}>
            <div className="space-y-4">
              {mockHistoryData.map((day, dayIndex) => (
                <div key={dayIndex} className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">{day.date}</span>
                    <div className="flex gap-2">
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                        {day.sessions} sessions
                      </span>
                      <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                        {day.tabs} tabs
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {day.actions.map((action, actionIndex) => (
                      <div key={actionIndex} className="flex items-center justify-between text-xs text-gray-600">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">{action.time}</span>
                          <span>{action.action}</span>
                        </div>
                        <span className="text-orange-600 font-medium">{action.tabs} tabs</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-20 left-6 w-80 bg-white rounded-3xl shadow-2xl p-5 z-40 mx-auto font-sans">
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-gray-900">Tab Stash</h1>
          <button 
            onClick={() => setShowHistory(true)}
            className="p-1 rounded-md hover:bg-gray-100 transition-colors ml-1"
            title="View History"
          >
            <Settings className="w-4 h-4 text-gray-500 hover:text-gray-700" />
          </button>
        </div>
        <button type="button" onClick={onClose}>
          <X className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
        </button>
      </div>

      <div className="flex justify-between items-center mb-3">
        <p className="text-sm text-gray-700">Passive Stashing</p>
        <label className="inline-flex relative items-center cursor-pointer">
          <input 
            type="checkbox" 
            className="sr-only peer" 
            checked={passiveEnabled} 
            onChange={togglePassive} 
          />
          <div className="w-10 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:bg-green-500"></div>
          <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
        </label>
      </div>

      <button
        type="button"
        className="w-full mt-3 mb-5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold py-2 rounded-xl transition-colors"
      >
        Stash all tabs
      </button>

      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase">Stash Sessions</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">
              {currentSessionIndex + 1} of {sessions.length}
            </span>
            <div className="flex gap-1">
              <button
                onClick={prevSession}
                disabled={sessions.length <= 1}
                className="p-1 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3 h-3 text-gray-600" />
              </button>
              <button
                onClick={nextSession}
                disabled={sessions.length <= 1}
                className="p-1 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-3 h-3 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-medium text-gray-700">{currentSession.created_at}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              currentSession.mode === 'manual' 
                ? 'bg-blue-100 text-blue-600' 
                : 'bg-green-100 text-green-600'
            }`}>
              {currentSession.mode}
            </span>
          </div>
          
          <div className="max-h-48 overflow-y-auto pr-2" style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#cbd5e1 #f1f5f9'
          }}>
            <ul className="space-y-2 text-xs text-gray-700">
              {currentSession.tabs.map((tab, i) => (
                <li key={i} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white transition-colors">
                                     <img 
                     src={getFaviconUrl(tab.url)} 
                     alt=""
                     className="w-4 h-4 flex-shrink-0"
                     onError={(e) => {
                       (e.target as HTMLImageElement).style.display = 'none';
                     }}
                   />
                  <a 
                    href={tab.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex-1 truncate hover:underline hover:text-blue-600 transition-colors"
                    title={tab.title}
                  >
                    {tab.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex justify-center mt-3 gap-1">
          {sessions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSessionIndex(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentSessionIndex 
                  ? 'bg-orange-500' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
