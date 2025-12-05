import { useRef, useEffect, useState } from 'react';
import { X, Send } from 'lucide-react';
import { useLightDarkMode } from '@/context/light-dark-context';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { setActiveMenu } from '../../../store/slices/pageSlice';
import Chat from './Chat';

interface ChatOverlayProps {
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function ChatOverlay({ buttonRef }: ChatOverlayProps) {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(state => state.page.activeMenu === 'chat');
  const menuRef = useRef<HTMLDivElement>(null);
  const mouseDownTargetRef = useRef<EventTarget | null>(null);
  const { cardColor, textColor, borderColor, scrollBarColor } = useLightDarkMode();

  const handleClose = () => {
    dispatch(setActiveMenu(null));
  };

  // Click outside to close functionality
  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      mouseDownTargetRef.current = event.target;
    }

    function handleMouseUp(event: MouseEvent) {
      if (
        mouseDownTargetRef.current &&
        menuRef.current &&
        !menuRef.current.contains(mouseDownTargetRef.current as Node) &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef?.current &&
        !buttonRef.current.contains(mouseDownTargetRef.current as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        handleClose();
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
  }, [isOpen, buttonRef]);

  if (!isOpen) return null;

  // Calculate position relative to button
  const getPositionStyle = () => {
    if (!buttonRef?.current) {
      // Fallback to fixed positioning
      return {
        position: 'fixed' as const,
        bottom: '5rem',
        right: '1.5rem',
      };
    }

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const offset = 8; // Gap between button and menu

    return {
      position: 'fixed' as const,
      bottom: window.innerHeight - buttonRect.top + offset,
      right: window.innerWidth - buttonRect.right,
    };
  };

  return (
    <div ref={menuRef} className="z-50" style={getPositionStyle()}>
      <div
        className="rounded-2xl shadow-2xl border backdrop-blur-md w-[800px] h-[600px] flex flex-col overflow-hidden"
        style={{
          backgroundColor: cardColor,
          borderColor: borderColor,
        }}
      >
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: borderColor }}>
          <h2 className="text-xl font-bold" style={{ color: textColor }}>
            Chat
          </h2>
          <button
            onClick={handleClose}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Content */}
        <div className="flex-1 flex overflow-hidden" style={{ scrollbarWidth: 'thin', scrollbarColor: scrollBarColor }}>
          <Chat />
        </div>
      </div>
    </div>
  );
}

