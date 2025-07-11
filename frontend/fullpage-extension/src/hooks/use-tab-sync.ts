import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setBreakGoal, setSelectedBreak } from '@/store/slices/breakSlice';
import { setMounted } from '@/store/slices/loadingSlice';
import { PageType, setActiveMenu, setCurrentPage, setShowBreakLibrary } from '@/store/slices/pageSlice';
import { setStatus, setElapsedTime, setLastUpdatedAt, setIntention } from '@/store/slices/timerSlice';
import { useEffect } from 'react';

export function useTabSync() {
  const mounted = useAppSelector(state => state.loading.mounted);
  const currentPage = useAppSelector(state => state.page.currentPage);
  const activeMenu = useAppSelector(state => state.page.activeMenu);
  const elapsedTime = useAppSelector(state => state.timer.timer.elapsedTime);
  const status = useAppSelector(state => state.timer.timer.status);
  const lastUpdatedAt = useAppSelector(state => state.timer.timer.lastUpdatedAt);
  const intention = useAppSelector(state => state.timer.timer.intention);
  const breakGoal = useAppSelector(state => state.break.breakGoal);
  const showBreakLibrary = useAppSelector(state => state.page.showBreakLibrary);
  const selectedBreak = useAppSelector(state => state.break.selectedBreak);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(setMounted(true));

    function handleStorage(event: StorageEvent) {
      if (event.key === 'conciously_currentPage' && event.newValue !== null) {
        dispatch(setCurrentPage(event.newValue as PageType));
      }
      if (event.key === 'conciously_activeMenu' && event.newValue !== null) {
        dispatch(setActiveMenu(event.newValue));
      }
      if (event.key === 'conciously_timer_elapsedTime' && event.newValue !== null) {
        dispatch(setElapsedTime(+event.newValue));
      }
      if (event.key === 'conciously_timer_status' && event.newValue !== null) {
        dispatch(setStatus(event.newValue as 'running' | 'paused' | 'stopped'));
      }
      if (event.key === 'conciously_timer_lastUpdatedAt') {
        dispatch(setLastUpdatedAt(event.newValue ? +event.newValue : undefined));
      }
      if (event.key === 'conciously_timer_intention' && event.newValue !== null) {
        dispatch(setIntention(event.newValue));
      }
      if (event.key === 'conciously_breakGoal' && event.newValue !== null) {
        dispatch(setBreakGoal(parseInt(event.newValue)));
      }
      if (event.key === 'conciously_showBreakLibrary' && event.newValue !== null) {
        dispatch(setShowBreakLibrary(event.newValue === 'true'));
      }
      if (event.key === 'conciously_selectedBreak' && event.newValue !== null) {
        try {
          dispatch(setSelectedBreak(JSON.parse(event.newValue)));
        } catch (e) {
          console.error('Error parsing selectedBreak from storage event:', e);
        }
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('conciously_currentPage', currentPage.toString());
    }
  }, [currentPage, mounted]);

  useEffect(() => {
    if (mounted) {
      if (activeMenu !== null) {
        localStorage.setItem('conciously_activeMenu', activeMenu);
      } else {
        localStorage.removeItem('conciously_activeMenu');
      }
    }
  }, [activeMenu, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('conciously_timer_elapsedTime', elapsedTime.toString());
    }
  }, [elapsedTime, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('conciously_timer_status', status);
    }
  }, [status, mounted]);

  useEffect(() => {
    if (mounted) {
      if (lastUpdatedAt !== undefined) {
        localStorage.setItem('conciously_timer_lastUpdatedAt', lastUpdatedAt.toString());
      } else {
        localStorage.removeItem('conciously_timer_lastUpdatedAt');
      }
    }
  }, [lastUpdatedAt, mounted]);

  useEffect(() => {
    if (mounted) {
      if (intention) {
        localStorage.setItem('conciously_timer_intention', intention.toString());
      } else {
        localStorage.removeItem('conciously_timer_intention');
      }
    }
  }, [intention, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('conciously_breakGoal', breakGoal.toString());
    }
  }, [breakGoal, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('conciously_showBreakLibrary', showBreakLibrary.toString());
    }
  }, [showBreakLibrary, mounted]);

  useEffect(() => {
    if (mounted) {
      if (selectedBreak) {
        localStorage.setItem('conciously_selectedBreak', JSON.stringify(selectedBreak));
      } else {
        localStorage.removeItem('conciously_selectedBreak');
      }
    }
  }, [selectedBreak, mounted]);
}
