import React, { useRef, useEffect, useState } from 'react';
import TaskCalendar from './claude-calendar';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setActiveMenu } from '@/store/slices/pageSlice';

const CalendarButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const mouseDownTargetRef = useRef<EventTarget | null>(null);
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(state => state.page.activeMenu === 'calendar');
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (isOpen && ref.current) {
      const buttonRect = ref.current.getBoundingClientRect();
      const offset = 8;
      setPosition({
        top: buttonRect.bottom + offset,
        right: window.innerWidth - buttonRect.right,
      });
    } else {
      setPosition(null);
    }
  }, [isOpen]);

  // Handle outside clicks (same pattern as Menu component)
  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      mouseDownTargetRef.current = event.target;
    }

    function handleMouseUp(event: MouseEvent) {
      if (
        mouseDownTargetRef.current &&
        popupRef.current &&
        !popupRef.current.contains(mouseDownTargetRef.current as Node) &&
        !popupRef.current.contains(event.target as Node) &&
        ref.current &&
        !ref.current.contains(mouseDownTargetRef.current as Node) &&
        !ref.current.contains(event.target as Node)
      ) {
        dispatch(setActiveMenu(null));
      }
      mouseDownTargetRef.current = null;
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousedown', handleMouseDown);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isOpen, dispatch]);

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="calendar"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        }
        tooltip="Calendar"
        tooltipPosition="bottom"
        className="p-4"
      />
      {isOpen && position && (
        <div
          ref={popupRef}
          style={{
            position: 'fixed',
            top: `${position.top}px`,
            right: `${position.right}px`,
            zIndex: 1000,
          }}
        >
          <TaskCalendar />
        </div>
      )}
    </>
  );
};

CalendarButton.displayName = 'CalendarButton';

export default CalendarButton; 