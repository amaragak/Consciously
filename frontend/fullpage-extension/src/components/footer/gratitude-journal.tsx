import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Clock, Plus, X, Heart } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';
import { GratitudeService, GratitudeEntryResponse } from '../../services/GratitudeService';

interface GratitudeJournalProps {
  activeTab: 'today' | 'past';
  onTabChange: (tab: 'today' | 'past') => void;
}

export default function GratitudeJournal({ activeTab, onTabChange }: GratitudeJournalProps) {
  const { textColor } = useLightDarkMode();
  const [gratitude1, setGratitude1] = useState('');
  const [gratitude2, setGratitude2] = useState('');
  const [gratitude3, setGratitude3] = useState('');
  const [focusedInput, setFocusedInput] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pastEntries, setPastEntries] = useState<Record<string, string[]>>({});
  
  const textareaRef1 = useRef<HTMLTextAreaElement>(null);
  const textareaRef2 = useRef<HTMLTextAreaElement>(null);
  const textareaRef3 = useRef<HTMLTextAreaElement>(null);
  
  const gratitudeService = GratitudeService.getInstance();

  // Load all gratitude data once on mount (optimistic approach)
  useEffect(() => {
    const loadGratitudeData = async () => {
      try {
        setLoading(true);
        
        // Fetch all entries once
        const result = await gratitudeService.getGratitudeEntries({ limit: 50 });
        const entriesMap: Record<string, string[]> = {};
        
        result.entries.forEach(entry => {
          // Convert YYYY-MM-DD to readable format for display
          const date = new Date(entry.date);
          const formattedDate = date.toDateString(); // e.g., "Mon Jul 14 2025"
          entriesMap[formattedDate] = entry.gratitudes;
        });
        
        setPastEntries(entriesMap);
        
        // Load today's entry from the fetched data
        const today = new Date().toDateString();
        const todayEntry = entriesMap[today];
        if (todayEntry) {
          setGratitude1(todayEntry[0] || '');
          setGratitude2(todayEntry[1] || '');
          setGratitude3(todayEntry[2] || '');
        }
      } catch (error) {
        console.error('Failed to load gratitude data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadGratitudeData();
  }, []);

  // Save gratitude entries optimistically
  const saveGratitudes = async () => {
    const gratitudes = [gratitude1, gratitude2, gratitude3].filter(g => g.trim() !== '');
    if (gratitudes.length === 0) return;

    try {
      setLoading(true);
      setSaved(false);
      
      // Save optimistically - update local state immediately
      const today = new Date().toDateString();
      const updatedEntries = { ...pastEntries };
      updatedEntries[today] = gratitudes;
      setPastEntries(updatedEntries);
      
      // Save to backend in background
      await gratitudeService.saveTodayGratitudeEntry(gratitudes);
      
      // Show saved indicator
      setSaved(true);
      setTimeout(() => setSaved(false), 2000); // Hide after 2 seconds
    } catch (error) {
      console.error('Failed to save gratitude entries:', error);
      // Could add error handling here if needed
    } finally {
      setLoading(false);
    }
  };

  // Debounced save function
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (gratitude1.trim() || gratitude2.trim() || gratitude3.trim()) {
        saveGratitudes();
      }
    }, 1000); // Save after 1 second of no typing

    return () => clearTimeout(timeoutId);
  }, [gratitude1, gratitude2, gratitude3]);

  const handleGratitudeChange = (index: number, value: string) => {
    // Update the appropriate gratitude state
    if (index === 0) {
      setGratitude1(value);
    } else if (index === 1) {
      setGratitude2(value);
    } else if (index === 2) {
      setGratitude3(value);
    }
  };

  const handleGratitudeKeyDown = (index: number, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      
      // Save the current gratitude entry immediately
      const gratitudes = [gratitude1, gratitude2, gratitude3].filter(g => g.trim() !== '');
      if (gratitudes.length > 0) {
        saveGratitudes();
      }
      
      // Move to next input if available
      const nextIndex = index + 1;
      if (nextIndex < 3) {
        const nextRef = nextIndex === 0 ? textareaRef1 : nextIndex === 1 ? textareaRef2 : textareaRef3;
        if (nextRef.current) {
          nextRef.current.focus();
          setFocusedInput(nextIndex);
        }
      }
    }
  };

  const handleDeleteGratitude = (index: number) => {
    // Clear the appropriate gratitude state
    if (index === 0) {
      setGratitude1('');
    } else if (index === 1) {
      setGratitude2('');
    } else if (index === 2) {
      setGratitude3('');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'long' });
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleFocusInput = (inputIndex: number) => {
    // Blur all other inputs
    if (textareaRef1.current && inputIndex !== 0) textareaRef1.current.blur();
    if (textareaRef2.current && inputIndex !== 1) textareaRef2.current.blur();
    if (textareaRef3.current && inputIndex !== 2) textareaRef3.current.blur();
    
    // Focus the target input
    const targetRef = inputIndex === 0 ? textareaRef1 : inputIndex === 1 ? textareaRef2 : textareaRef3;
    if (targetRef.current) {
      targetRef.current.focus();
    }
    
    // Update focused state
    setFocusedInput(inputIndex);
  };

  const renderTodayView = () => {
    return (
      <div className="h-80 space-y-4 overflow-y-auto">
        <div className="flex items-center justify-between">
          <p className="text-base font-semibold mb-4" style={{ color: textColor }}>Today I am grateful for...</p>
          <div className="flex items-center text-xs">
            {loading && (
              <div className="flex items-center text-slate-400">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-slate-400 mr-2"></div>
                Saving...
              </div>
            )}
            {saved && !loading && (
              <div className="flex items-center text-green-400">
                <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                Saved!
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-3">
          {/* Gratitude 1 */}
          <div 
            className={`bg-slate-600/30 rounded-lg p-4 mx-1 border border-slate-500/30 hover:border-slate-400/50 transition-colors cursor-text group ${
              focusedInput === 0 ? 'ring-2 ring-blue-400' : ''
            }`}
            onClick={(e) => {
              // Only focus if not clicking the X button
              if (!(e.target instanceof HTMLButtonElement)) {
                handleFocusInput(0);
              }
            }}
          >
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center mr-3 heart-icon">
                <Heart size={16} className="text-blue-400" />
              </div>
              <div className="relative flex-1 flex items-start">
                <textarea
                  ref={textareaRef1}
                  value={gratitude1}
                  onChange={(e) => handleGratitudeChange(0, e.target.value)}
                  onKeyDown={(e) => handleGratitudeKeyDown(0, e)}
                  placeholder=""
                  className="w-full pr-8 bg-transparent border-none focus:ring-0 focus:border-transparent focus:outline-none resize-none text-slate-200 placeholder-slate-400 text-sm leading-relaxed min-h-[20px] cursor-text"
                  rows={1}
                  style={{ 
                    height: 'auto',
                    minHeight: '20px',
                    overflow: 'hidden'
                  }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = target.scrollHeight + 'px';
                  }}
                  onFocus={() => setFocusedInput(0)}
                  onBlur={() => setFocusedInput(null)}
                />
                {gratitude1.trim() && (
                  <button
                    onClick={() => handleDeleteGratitude(0)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-white hover:text-gray-200 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Gratitude 2 */}
          <div 
            className={`bg-slate-600/30 rounded-lg p-4 mx-1 border border-slate-500/30 hover:border-slate-400/50 transition-colors cursor-text group ${
              focusedInput === 1 ? 'ring-2 ring-blue-400' : ''
            }`}
            onClick={(e) => {
              // Only focus if not clicking the X button
              if (!(e.target instanceof HTMLButtonElement)) {
                handleFocusInput(1);
              }
            }}
          >
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center mr-3 heart-icon">
                <Heart size={16} className="text-blue-400" />
              </div>
              <div className="relative flex-1 flex items-start">
                <textarea
                  ref={textareaRef2}
                  value={gratitude2}
                  onChange={(e) => handleGratitudeChange(1, e.target.value)}
                  onKeyDown={(e) => handleGratitudeKeyDown(1, e)}
                  placeholder=""
                  className="w-full pr-8 bg-transparent border-none focus:ring-0 focus:border-transparent focus:outline-none resize-none text-slate-200 placeholder-slate-400 text-sm leading-relaxed min-h-[20px] cursor-text"
                  rows={1}
                  style={{ 
                    height: 'auto',
                    minHeight: '20px',
                    overflow: 'hidden'
                  }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = target.scrollHeight + 'px';
                  }}
                  onFocus={() => setFocusedInput(1)}
                  onBlur={() => setFocusedInput(null)}
                />
                {gratitude2.trim() && (
                  <button
                    onClick={() => handleDeleteGratitude(1)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-white hover:text-gray-200 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Gratitude 3 */}
          <div 
            className={`bg-slate-600/30 rounded-lg p-4 mx-1 border border-slate-500/30 hover:border-slate-400/50 transition-colors cursor-text group ${
              focusedInput === 2 ? 'ring-2 ring-blue-400' : ''
            }`}
            onClick={(e) => {
              // Only focus if not clicking the X button
              if (!(e.target instanceof HTMLButtonElement)) {
                handleFocusInput(2);
              }
            }}
          >
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center mr-3 heart-icon">
                <Heart size={16} className="text-blue-400" />
              </div>
              <div className="relative flex-1 flex items-start">
                <textarea
                  ref={textareaRef3}
                  value={gratitude3}
                  onChange={(e) => handleGratitudeChange(2, e.target.value)}
                  onKeyDown={(e) => handleGratitudeKeyDown(2, e)}
                  placeholder=""
                  className="w-full pr-8 bg-transparent border-none focus:border-transparent focus:outline-none resize-none text-slate-200 placeholder-slate-400 text-sm leading-relaxed min-h-[20px] cursor-text"
                  rows={1}
                  style={{ 
                    height: 'auto',
                    minHeight: '20px',
                    overflow: 'hidden'
                  }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = target.scrollHeight + 'px';
                  }}
                  onFocus={() => setFocusedInput(2)}
                  onBlur={() => setFocusedInput(null)}
                />
                {gratitude3.trim() && (
                  <button
                    onClick={() => handleDeleteGratitude(2)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-white hover:text-gray-200 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPastView = () => (
    <div className="h-80 overflow-y-scroll space-y-3">
      {loading ? (
        <div className="text-center text-slate-400 py-6">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-400 mx-auto mb-3"></div>
          <p className="text-sm">Loading gratitude entries...</p>
        </div>
      ) : Object.keys(pastEntries).length === 0 ? (
        <div className="text-center text-slate-400 py-6">
          <Calendar size={32} className="mx-auto mb-3 text-slate-500" />
          <p className="text-sm">No past gratitude entries yet.</p>
          <p className="text-xs text-slate-500">Start writing in the "Today" section!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(pastEntries)
            .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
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
    <div className="p-4 pt-0 -mt-2">
      {activeTab === 'today' ? renderTodayView() : renderPastView()}
    </div>
  );
}