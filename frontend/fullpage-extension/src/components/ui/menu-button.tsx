import React, { forwardRef } from 'react';
import { Button } from './button';
import { useLightDarkMode } from '../../context/light-dark-context';

interface MenuButtonProps {
  onClick: () => void;
  icon: React.ReactNode;
  tooltip: string;
  isActive?: boolean;
  showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom';
  className?: string;
  children?: React.ReactNode;
}

const MenuButton = forwardRef<HTMLButtonElement, MenuButtonProps>(({
  onClick,
  icon,
  tooltip,
  isActive = false,
  showTooltip = true,
  tooltipPosition = 'top',
  className = '',
  children
}, ref) => {
  const { menuButtonColor, menuButtonHoverColor, menuButtonBorder } = useLightDarkMode();

  const tooltipClasses = tooltipPosition === 'top' 
    ? 'absolute top-full left-1/2 transform -translate-x-1/2 mt-2'
    : 'absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2';

  return (
    <div className="relative group">
      <Button
        ref={ref}
        onClick={onClick}
        style={{
          backgroundColor: menuButtonColor,
          color: 'white',
          borderColor: menuButtonBorder,
          border: `1px solid ${menuButtonBorder}`
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = menuButtonHoverColor;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = menuButtonColor;
        }}
        className={`rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 ${className}`}
      >
        {icon}
        {children}
      </Button>
      {showTooltip && !isActive && (
        <div className={`${tooltipClasses} px-2 py-1 bg-black/70 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50`}>
          {tooltip}
        </div>
      )}
    </div>
  );
});

MenuButton.displayName = 'MenuButton';

export default MenuButton; 