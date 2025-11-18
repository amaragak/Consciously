import React, { useState, useEffect } from 'react';
import { BreaksService } from '../../services/BreaksService';
import { Break } from './types';
import DrawerBreakCard from './DrawerBreakCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSelectedBreak, setPlayerType } from '@/store/slices/breakSlice';
import { setCurrentPage, setShowBreakLibrary, setSelectedAudioBreak, setIsAudioPlaying } from '@/store/slices/pageSlice';
import { setElapsedTime, setLastUpdatedAt, setStatus, setTotalDuration } from '@/store/slices/timerSlice';
import { useLightDarkMode } from '../../context/light-dark-context';

interface BreakLibraryDrawerContentProps {
  onToggle: () => void;
  showBreakLibrary: boolean;
}

const BreakLibraryDrawerContent: React.FC<BreakLibraryDrawerContentProps> = ({ onToggle, showBreakLibrary }) => {
  const [allBreaks, setAllBreaks] = useState<Break[]>([]);
  const [filteredBreaks, setFilteredBreaks] = useState<Break[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const dispatch = useAppDispatch();
  const selectedAudioBreak = useAppSelector((state) => state.page.selectedAudioBreak);
  const isAudioPlaying = useAppSelector((state) => state.page.isAudioPlaying);
  const { cardColor, borderColor, textColor } = useLightDarkMode();

  const filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Mindfulness', value: 'Mindfulness' },
    { label: 'Creative', value: 'Creative' },
    { label: 'Reset', value: 'Reset' },
    { label: 'Physical', value: 'Physical' },
  ];

  // Fetch breaks from backend
  useEffect(() => {
    const fetchBreaks = async () => {
      try {
        setLoading(true);
        const result = await BreaksService.getAllBreaks();
        if (result.success && result.data) {
          setAllBreaks(result.data);
          setFilteredBreaks(result.data);
        }
      } catch (error) {
        console.error('Error fetching breaks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBreaks();
  }, []);

  // Filter breaks when filter changes
  useEffect(() => {
    if (selectedFilter === 'all') {
      setFilteredBreaks(allBreaks);
    } else {
      setFilteredBreaks(allBreaks.filter(b => b.breakType === selectedFilter));
    }
  }, [selectedFilter, allBreaks]);

  const handleVideoClick = (card: Break) => {
    dispatch(setPlayerType('video'));
    dispatch(setSelectedBreak(card));
  };

  const handleAudioClick = (card: Break) => {
    if (selectedAudioBreak && selectedAudioBreak.breakId === card.breakId) {
      dispatch(setSelectedAudioBreak(null));
      dispatch(setIsAudioPlaying(false));
    } else {
      dispatch(setSelectedAudioBreak(card));
      dispatch(setIsAudioPlaying(true));
    }
  };

  const handleBreakSelect = (breakItem: Break) => {
    dispatch(setSelectedBreak(breakItem));
    dispatch(setShowBreakLibrary(false));
    dispatch(setCurrentPage('break'));
    dispatch(setTotalDuration(breakItem.duration * 60));
    dispatch(setElapsedTime(0));
    dispatch(setStatus('stopped'));
    dispatch(setLastUpdatedAt(Date.now()));
  };

  return (
    <div className="h-full flex flex-col py-6 px-4 overflow-y-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold" style={{ color: textColor }}>Break Library</h2>
        
        {/* Category Select */}
        <select
          value={selectedFilter}
          onChange={(e) => setSelectedFilter(e.target.value)}
          className="px-4 py-2 rounded-lg text-sm font-semibold transition-all border backdrop-blur-md"
          style={{
            backgroundColor: cardColor,
            borderColor: borderColor,
            color: textColor,
            borderWidth: '1px',
          }}
        >
          {filterOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Carousel with smaller cards */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div style={{ color: textColor }}>Loading breaks...</div>
        </div>
      ) : filteredBreaks.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div style={{ color: textColor }}>No breaks available</div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="grid grid-cols-2 gap-2 pb-4">
            {filteredBreaks.map((card) => (
              <div key={card.breakId} className="flex justify-center">
                <DrawerBreakCard
                  card={card}
                  width="14rem"
                  onVideoClick={handleVideoClick}
                  onAudioClick={handleAudioClick}
                  expanded={selectedAudioBreak?.breakId === card.breakId}
                  audioActive={selectedAudioBreak?.breakId === card.breakId}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BreakLibraryDrawerContent;

