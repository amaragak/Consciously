import React, { useRef, useEffect, useState } from 'react';
import { X, Maximize2, Minimize2 } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';

interface FloatingWidgetWindowProps {
  children: React.ReactNode;
  title: string;
  isOpen: boolean;
  onClose: () => void;
  onExpand?: () => void;
  triggerRef?: React.RefObject<HTMLElement>;
  className?: string;
  expandable?: boolean;
  isExpanded?: boolean;
}

export default function FloatingWidgetWindow({ 
  children, 
  title, 
  isOpen, 
  onClose, 
  onExpand,
  triggerRef,
  className = '',
  expandable = true,
  isExpanded = false
}: FloatingWidgetWindowProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const { light, cardColor, textColor, textSecondaryColor, borderColor } = useLightDarkMode();

  useEffect(() => {
    if (isOpen && triggerRef?.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      
      // Calculate window dimensions based on expanded state
      const windowWidth = isExpanded ? 600 : 320;
      const windowHeight = isExpanded ? Math.min(window.innerHeight * 0.8, 800) : 400;
      
      // Position below the trigger element
      let x = triggerRect.left + (triggerRect.width / 2) - (windowWidth / 2);
      let y = triggerRect.bottom + 8;
      
      // Ensure window stays within viewport
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Adjust horizontal position
      if (x < 8) x = 8;
      if (x + windowWidth > viewportWidth - 8) {
        x = viewportWidth - windowWidth - 8;
      }
      
      // Adjust vertical position if too close to bottom
      if (y + windowHeight > viewportHeight - 8) {
        y = triggerRect.top - windowHeight - 8;
        // If still doesn't fit, position at bottom of viewport
        if (y < 8) {
          y = viewportHeight - windowHeight - 8;
        }
      }
      
      setPosition({ x, y });
    }
  }, [isOpen, triggerRef, isExpanded]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (windowRef.current && !windowRef.current.contains(event.target as Node) &&
          triggerRef?.current && !triggerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose, triggerRef]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={windowRef}
      className={`fixed z-50 rounded-lg shadow-2xl border ${className}`}
      style={{
        left: position.x,
        top: position.y,
        minWidth: isExpanded ? '400px' : '280px',
        maxWidth: isExpanded ? '600px' : '320px',
        maxHeight: isExpanded ? '80vh' : '400px',
        backgroundColor: cardColor,
        borderColor: borderColor
      }}
    >
      {/* Header */}
      <div 
        className="flex items-center justify-between p-3 border-b rounded-t-lg"
        style={{ 
          borderColor: borderColor,
          backgroundColor: light ? '#f8fafc' : '#374151'
        }}
      >
        <h3 
          className="text-sm font-semibold"
          style={{ color: textColor }}
        >
          {title}
        </h3>
        <div className="flex items-center gap-1">
          {expandable && onExpand && (
            <button
              onClick={onExpand}
              className={`p-1 rounded transition-colors ${light ? 'hover:bg-gray-200' : 'hover:bg-gray-600'}`}
              style={{ color: textSecondaryColor }}
              title={isExpanded ? "Minimize" : "Expand"}
            >
              {isExpanded ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            onClick={onClose}
            className={`p-1 rounded transition-colors ${light ? 'hover:bg-gray-200' : 'hover:bg-gray-600'}`}
            style={{ color: textSecondaryColor }}
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div 
        className="overflow-y-auto" 
        style={{ 
          maxHeight: isExpanded ? 'calc(80vh - 50px)' : '350px',
          backgroundColor: cardColor
        }}
      >
        {children}
      </div>
    </div>
  );
} 