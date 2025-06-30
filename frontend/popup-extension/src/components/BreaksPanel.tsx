import React from 'react';
import { BreakActivity } from '../services/BreaksService';

type BreakFilter = 'all' | 'Mindfulness' | 'Creative' | 'Reset' | 'Physical';

interface BreaksPanelProps {
  breakLibrary: BreakActivity[];
  breakFilter: BreakFilter;
  selectedBreak: BreakActivity | null;
  onFilterChange: (filter: BreakFilter) => void;
  onBreakSelect: (breakItem: BreakActivity) => void;
}

const BreaksPanel: React.FC<BreaksPanelProps> = ({
  breakLibrary,
  breakFilter,
  selectedBreak,
  onFilterChange,
  onBreakSelect
}) => {
  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      Mindfulness: 'from-blue-500 to-indigo-600',
      Creative: 'from-purple-500 to-pink-600',
      Reset: 'from-green-500 to-emerald-600',
      Physical: 'from-red-500 to-orange-600'
    };
    return colors[category] || 'from-gray-500 to-slate-600';
  };

  const getFilterButtonColor = (filter: BreakFilter): string => {
    if (breakFilter === filter) {
      const colors: Record<string, string> = {
        all: 'bg-slate-600',
        Mindfulness: 'bg-blue-600',
        Creative: 'bg-purple-600',
        Reset: 'bg-green-600',
        Physical: 'bg-red-600'
      };
      return `${colors[filter]} text-white`;
    }
    return 'bg-slate-100 text-slate-600 hover:bg-slate-200';
  };

  const getFilteredBreaks = (): BreakActivity[] => {
    return breakFilter === 'all' ? breakLibrary : breakLibrary.filter(item => item.breakType === breakFilter);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-700">Break Activities</h2>
        <span className="text-xs text-slate-500">{getFilteredBreaks().length} activities</span>
      </div>
      
      {/* Filter Buttons - Updated with rounded edges */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onFilterChange('all')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('all')}`}
        >
          All
        </button>
        <button
          onClick={() => onFilterChange('Mindfulness')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Mindfulness')}`}
        >
          Mindfulness
        </button>
        <button
          onClick={() => onFilterChange('Creative')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Creative')}`}
        >
          Creative
        </button>
        <button
          onClick={() => onFilterChange('Reset')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Reset')}`}
        >
          Reset
        </button>
        <button
          onClick={() => onFilterChange('Physical')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getFilterButtonColor('Physical')}`}
        >
          Physical
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto custom-scrollbar">
        {getFilteredBreaks().map((breakItem: BreakActivity, index: number) => (
          <div 
            key={`${breakItem.title}-${index}`}
            className={`bg-white p-2.5 border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer h-40 flex flex-col ${
              selectedBreak?.title === breakItem.title ? 'ring-2 ring-purple-500 bg-purple-50' : ''
            }`}
            onClick={() => onBreakSelect(breakItem)}
          >
            <div className="flex items-start justify-between mb-1.5">
              <h3 className="font-semibold text-slate-800 text-sm pr-2 line-clamp-1">{breakItem.title}</h3>
              <span className="text-sm font-medium text-purple-600 flex-shrink-0">{breakItem.duration}:00</span>
            </div>
            
            <div className="flex-1 mb-2">
              <p className="text-slate-600 text-xs leading-relaxed line-clamp-4 h-16">{breakItem.description}</p>
            </div>
            
            <div className="flex items-center justify-between mt-auto">
              <div className="flex items-center space-x-1">
                {/* Show audio and video icons for all breaks */}
                <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  audio
                </span>
                <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                  video
                </span>
              </div>
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(breakItem.breakType)}`}>
                {breakItem.breakType.toLowerCase()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BreaksPanel; 