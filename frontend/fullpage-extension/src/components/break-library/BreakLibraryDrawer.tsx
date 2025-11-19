import React, { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setShowBreakLibrary } from '@/store/slices/pageSlice';
import BreakLibraryDrawerContent from './BreakLibraryDrawerContent';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';

export default function BreakLibraryDrawer() {
  const showBreakLibrary = useAppSelector(state => state.page.showBreakLibrary);
  const dispatch = useAppDispatch();
  const { cardColor, borderColor, textColor } = useLightDarkMode();
  const [shouldRenderContent, setShouldRenderContent] = React.useState(showBreakLibrary);
  const [isAnimatingIn, setIsAnimatingIn] = React.useState(false);

  const handleToggle = () => {
    dispatch(setShowBreakLibrary(!showBreakLibrary));
  };

  // Handle content mounting/unmounting with animation delay
  React.useEffect(() => {
    if (showBreakLibrary) {
      // Mount content immediately when opening, then trigger slide-in animation
      setShouldRenderContent(true);
      // Use requestAnimationFrame to ensure content is mounted before animating
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimatingIn(true);
        });
      });
    } else {
      // Start slide-out animation
      setIsAnimatingIn(false);
      // Unmount content after animation completes (300ms)
      const timer = setTimeout(() => {
        setShouldRenderContent(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [showBreakLibrary]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (showBreakLibrary) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showBreakLibrary]);

  return (
    <>
      {/* Drawer Panel - Single background container */}
      <div
        className="fixed left-0 top-1/2 -translate-y-1/2 backdrop-blur-md rounded-r-2xl z-50 transition-all duration-300 ease-in-out flex"
        style={{
          width: showBreakLibrary ? '420px' : '20px',
          maxWidth: showBreakLibrary ? 'calc(85vw + 20px)' : '20px',
          height: '80vh',
          maxHeight: '600px',
          backgroundColor: cardColor,
          borderColor: borderColor,
          borderWidth: '1px',
          borderLeftWidth: '0',
          boxShadow: showBreakLibrary ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : 'none',
          overflow: 'hidden',
        }}
      >
        {/* First Column - Content (slides in) */}
        {shouldRenderContent && (
          <div
            className="h-full transition-transform duration-300 ease-in-out overflow-y-auto"
            style={{
              width: '400px',
              maxWidth: '85vw',
              transform: isAnimatingIn && showBreakLibrary ? 'translateX(0)' : 'translateX(-100%)',
              flexShrink: 0,
            }}
          >
            <BreakLibraryDrawerContent onToggle={handleToggle} showBreakLibrary={showBreakLibrary} />
          </div>
        )}

        {/* Second Column - Chevron (always visible) */}
        <div
          className="relative group flex items-center justify-center absolute right-0 top-0 bottom-0 cursor-pointer"
          onClick={handleToggle}
          style={{
            width: '20px',
            height: '100%',
            zIndex: 10,
          }}
          aria-label={showBreakLibrary ? 'Close break library' : 'Open break library'}
        >
          {showBreakLibrary ? <ChevronLeft size={16} style={{ color: textColor }} /> : <ChevronRight size={16} style={{ color: textColor }} />}
          {/* Tooltip - only show when closed */}
          {!showBreakLibrary && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-20">
              Break Library
            </div>
          )}
        </div>
      </div>
    </>
  );
}

