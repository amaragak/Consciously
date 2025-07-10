import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLightDarkMode } from '../../context/light-dark-context';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setActiveMenu } from '@/store/slices/pageSlice';

interface MenuProps {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  position?: 'top-left' | 'bottom-left' | 'top-right' | 'bottom-right';
  buttonRef?: React.RefObject<HTMLElement>;
  fixedHeight?: boolean;
  fixedWidth?: boolean;
  customWidth?: string;
  headerControls?: React.ReactNode;
}

export function Menu({
  id,
  title,
  content,
  className = '',
  position = 'top-left',
  buttonRef,
  fixedHeight = false,
  fixedWidth = false,
  customWidth,
  headerControls
}: MenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const mouseDownTargetRef = useRef<EventTarget | null>(null);
  const [menuDimensions, setMenuDimensions] = useState({ width: 0, height: 0 });
  const [readyToShow, setReadyToShow] = useState(false);
  const isOpen = useAppSelector(state => state.page.activeMenu === id);
  const { textColor, cardColor, borderColor, scrollBarColor } = useLightDarkMode();
  const dispatch = useAppDispatch();
  const onClose = () => dispatch(setActiveMenu(null));

  // Setup mouse event handlers for outside click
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
        !buttonRef?.current?.contains(mouseDownTargetRef.current as Node) &&
        !buttonRef?.current?.contains(event.target as Node)
      ) {
        onClose();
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
  }, [isOpen, onClose, buttonRef]);

  // Reset show state on close
  useEffect(() => {
    if (!isOpen) {
      setReadyToShow(false);
    }
  }, [isOpen]);

  // Measure the real menu after paint
  useLayoutEffect(() => {
    if (isOpen && menuRef.current) {
      const timer = setTimeout(() => {
        const rect = menuRef.current!.getBoundingClientRect();
        setMenuDimensions({ width: rect.width, height: rect.height });
        setReadyToShow(true);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Calculate menu position based on button + measured height
  const getPositionStyle = (): React.CSSProperties => {
    if (!buttonRef?.current) {
      return {
        top: '5rem',
        left: '1.5rem'
      };
    }

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const offset = 8;

    switch (position) {
      case 'top-left':
        return {
          position: 'fixed',
          top: buttonRect.bottom + offset,
          left: buttonRect.left
        };
      case 'bottom-left':
        return {
          position: 'fixed',
          top: buttonRect.top - menuDimensions.height - offset,
          left: buttonRect.left
        };
      case 'top-right':
        return {
          position: 'fixed',
          top: buttonRect.bottom + offset,
          right: window.innerWidth - buttonRect.right
        };
      case 'bottom-right':
        return {
          position: 'fixed',
          top: buttonRect.top - menuDimensions.height - offset,
          right: window.innerWidth - buttonRect.right
        };
      default:
        return {
          position: 'fixed',
          top: buttonRect.bottom + offset,
          left: buttonRect.left
        };
    }
  };

  return (
    <div
      ref={menuRef}
      className={`z-50 transition-opacity duration-150 ${readyToShow ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} ${className}`}
      style={getPositionStyle()}
    >
      <div
        className={`rounded-2xl p-4 shadow-2xl border backdrop-blur-md ${
          fixedWidth ? 'w-80' : 'max-w-md w-full'
        }`}
        style={{
          backgroundColor: cardColor,
          borderColor: borderColor,
          ...(fixedHeight ? { height: '400px' } : {}),
          ...(customWidth ? { width: customWidth } : {})
        }}
      >
        {/* Title */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: textColor }}>
            {title}
          </h2>
          {headerControls && <div className="flex items-center">{headerControls}</div>}
        </div>

        {/* Content */}
        <div
          className="overflow-y-auto overflow-x-hidden"
          style={{
            ...(fixedHeight ? { height: 'calc(400px - 60px)' } : {}),
            scrollbarWidth: 'thin',
            scrollbarColor: scrollBarColor
          }}
        >
          {content}
        </div>
      </div>
    </div>
  );
}
