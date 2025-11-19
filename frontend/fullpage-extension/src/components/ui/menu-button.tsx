import React, { forwardRef, useRef } from 'react';
import { Button } from './button';
import { useLightDarkMode } from '../../context/light-dark-context';

interface MenuButtonProps {
  onClick: () => void;
  onDoubleClick?: () => void;
  icon: React.ReactNode;
  tooltip: string;
  isActive?: boolean;
  showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom';
  className?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

const MenuButton = forwardRef<HTMLButtonElement, MenuButtonProps>(({
  onClick,
  onDoubleClick,
  icon,
  tooltip,
  isActive = false,
  showTooltip = true,
  tooltipPosition = 'top',
  className = '',
  children,
  style
}, ref) => {
  const { menuButtonColor, menuButtonHoverColor, menuButtonBorder, selectedMenuButtonColor, menuButtonSelectedBorder } = useLightDarkMode();

  const tooltipClasses = tooltipPosition === 'top' 
    ? 'absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2'
    : 'absolute top-full left-1/2 transform -translate-x-1/2 mt-2';
  
  return (
    <div className="relative group">
      <Button
        ref={ref}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onDoubleClick={onDoubleClick}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
        style={{
          backgroundColor: isActive ? selectedMenuButtonColor : (style?.backgroundColor || menuButtonColor),
          color: 'white',
          borderColor: isActive ? menuButtonSelectedBorder : menuButtonBorder,
          border: `1px solid ${isActive ? menuButtonSelectedBorder : menuButtonBorder}`,
          cursor: 'pointer',
          position: 'relative',
          zIndex: 1000,
          ...style
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = isActive ? selectedMenuButtonColor : (style?.backgroundColor || menuButtonHoverColor);
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = isActive ? selectedMenuButtonColor : (style?.backgroundColor || menuButtonColor);
        }}
        className={`rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 ${className}`}
      >
        <div style={{ pointerEvents: 'none', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </div>
        {children}
      </Button>
      {showTooltip && !isActive && (
        <div className={`${tooltipClasses} px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none`}>
          {tooltip}
        </div>
      )}
    </div>
  );
});

MenuButton.displayName = 'MenuButton';

export default MenuButton; 