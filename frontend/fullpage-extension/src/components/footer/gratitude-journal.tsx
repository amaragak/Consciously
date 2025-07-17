import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, X, Heart } from 'lucide-react';

export default function GratitudeJournal() {
  const [activeTab, setActiveTab] = useState('today');
  const [todayGratitudes, setTodayGratitudes] = useState(['', '', '']);
  const [pastEntries, setPastEntries] = useState({
    'Mon Jul 14 2025': [
      'My morning coffee and quiet moments',
      'A phone call with my best friend',
      'The beautiful sunset I saw today'
    ],
    'Sun Jul 13 2025': [
      'My family\'s health and happiness',
      'Getting to work on projects I love'
    ],
    'Sat Jul 12 2025': [
      'A good book that inspired me',
      'The kindness of strangers',
      'Having a roof over my head'
    ],
    'Fri Jul 11 2025': [
      'My pet\'s unconditional love',
      'Learning something new today'
    ],
    'Thu Jul 10 2025': [
      'The warm sunshine on my face',
      'A delicious meal shared with loved ones',
      'The sound of rain on the window'
    ],
    'Wed Jul 09 2025': [
      'My comfortable bed after a long day',
      'The smell of fresh flowers'
    ]
  });

  const today = new Date().toDateString();

  // Load today's gratitudes if they exist
  useEffect(() => {
    if (pastEntries[today]) {
      setTodayGratitudes([...pastEntries[today], ...Array(3 - pastEntries[today].length).fill('')]);
    }
  }, [pastEntries, today]);

  const handleGratitudeChange = (index, value) => {
    const newGratitudes = [...todayGratitudes];
    newGratitudes[index] = value;
    setTodayGratitudes(newGratitudes);
  };

  const handleAddGratitude = () => {
    const filledGratitudes = todayGratitudes.filter(g => g.trim() !== '');
    if (filledGratitudes.length > 0) {
      setPastEntries(prev => ({
        ...prev,
        [today]: filledGratitudes
      }));
      // Clear the text boxes after saving
      setTodayGratitudes(['', '', '']);
    }
  };

  const handleDeleteGratitude = (index) => {
    const newGratitudes = [...todayGratitudes];
    newGratitudes[index] = '';
    setTodayGratitudes(newGratitudes);
    
    // Update past entries if any gratitudes remain
    const filledGratitudes = newGratitudes.filter(g => g.trim() !== '');
    if (filledGratitudes.length > 0) {
      setPastEntries(prev => ({
        ...prev,
        [today]: filledGratitudes
      }));
    } else {
      setPastEntries(prev => {
        const updated = { ...prev };
        delete updated[today];
        return updated;
      });
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'long' });
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const renderTodayView = () => {
    const hasFilledGratitudes = todayGratitudes.some(g => g.trim() !== '');
    const isSaved = pastEntries[today] && pastEntries[today].length > 0;
    
    return (
      <div className="h-80 space-y-4 overflow-y-auto">
        <div className="text-center">
          <p className="text-slate-300 text-sm mb-4">Today I am grateful for...</p>
        </div>
        
        {isSaved ? (
          // Show saved gratitudes as big cards
          <div className="space-y-3">
            {pastEntries[today].map((gratitude, index) => (
              <div key={index} className="bg-slate-600/30 rounded-lg p-4 border border-slate-500/30">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center mr-3">
                    <Heart size={16} className="text-blue-400" />
                  </div>
                  <p className="text-slate-200 text-sm leading-relaxed flex-1">{gratitude}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Show input form
          <>
            <div className="space-y-3">
              {todayGratitudes.map((gratitude, index) => (
                <div key={index} className="relative">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-medium text-slate-400 w-3">{index + 1}.</span>
                    <textarea
                      value={gratitude}
                      onChange={(e) => handleGratitudeChange(index, e.target.value)}
                      placeholder="Write what you're grateful for..."
                      className="flex-1 p-2 bg-slate-600/50 border border-slate-500/50 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none text-slate-200 placeholder-slate-400 text-sm"
                      rows="1"
                    />
                    {gratitude.trim() && (
                      <button
                        onClick={() => handleDeleteGratitude(index)}
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {hasFilledGratitudes && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={handleAddGratitude}
                  className="bg-blue-500 hover:bg-blue-400 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors text-sm"
                >
                  <Plus size={14} />
                  <span>Save Today's Gratitude</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const renderPastView = () => (
    <div className="h-80 overflow-y-scroll space-y-3">
      {Object.keys(pastEntries).length === 0 ? (
        <div className="text-center text-slate-400 py-6">
          <Calendar size={32} className="mx-auto mb-3 text-slate-500" />
          <p className="text-sm">No past gratitude entries yet.</p>
          <p className="text-xs text-slate-500">Start writing in the "Today" section!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(pastEntries)
            .sort(([a], [b]) => new Date(b) - new Date(a))
            .map(([date, gratitudes]) => (
              <div key={date} className="bg-slate-600/30 rounded-lg p-3">
                <h4 className="font-medium text-slate-300 mb-2 flex items-center text-sm">
                  <Calendar size={14} className="mr-2" />
                  {formatDate(date)}
                </h4>
                <div className="space-y-1">
                  {gratitudes.map((gratitude, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <span className="text-xs text-slate-400 mt-1">{index + 1}.</span>
                      <p className="text-slate-300 flex-1 text-sm">{gratitude}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-sm mx-auto">
      {/* Expanded Component */}
      <div className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-700 to-slate-800 p-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
              <Heart size={14} className="text-white" />
            </div>
            <h1 className="text-slate-200 font-semibold text-base">Gratitude Journal</h1>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex">
          {/* Sidebar */}
          <div className="w-12 bg-slate-700/50 border-r border-slate-600 flex flex-col items-center py-3 space-y-3">
            <button
              onClick={() => setActiveTab('today')}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                activeTab === 'today'
                  ? 'bg-blue-500 text-white'
                  : 'text-slate-400 hover:text-slate-300 hover:bg-slate-600'
              }`}
            >
              <Clock size={15} />
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                activeTab === 'past'
                  ? 'bg-blue-500 text-white'
                  : 'text-slate-400 hover:text-slate-300 hover:bg-slate-600'
              }`}
            >
              <Calendar size={15} />
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-4">
            {activeTab === 'today' ? renderTodayView() : renderPastView()}
          </div>
        </div>
      </div>
    </div>
  );
}