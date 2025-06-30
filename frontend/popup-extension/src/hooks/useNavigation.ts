import { useState } from 'react';

type ActivePanel = 'timer' | 'sounds' | 'breaks' | 'tabstash' | 'blocker' | 'settings';
type BreakFilter = 'all' | 'Mindfulness' | 'Creative' | 'Reset' | 'Physical';

export const useNavigation = () => {
  const [activePanel, setActivePanel] = useState<ActivePanel>('timer');
  const [breakFilter, setBreakFilter] = useState<BreakFilter>('all');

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

  return {
    // State
    activePanel,
    breakFilter,
    
    // Actions
    setActivePanel,
    setBreakFilter,
    
    // Utilities
    getCategoryColor,
    getFilterButtonColor
  };
}; 