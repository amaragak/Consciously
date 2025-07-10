import React, { forwardRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setActiveMenu } from '../../store/slices/pageSlice';
import MenuButton from './menu-button';

interface MenuButtonWithPopupProps {
  id: string;
  icon: React.ReactNode;
  tooltip: string;
  showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom';
  className?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

const MenuButtonWithPopup = forwardRef<HTMLButtonElement, MenuButtonWithPopupProps>(({
  id,
  icon,
  tooltip,
  showTooltip = true,
  tooltipPosition = 'top',
  className = '',
  children,
  style
}, ref) => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(state => state.page.activeMenu === id);

  const handleClick = () => {
    if (isOpen) {
      dispatch(setActiveMenu(null));
    } else {
      dispatch(setActiveMenu(id));
    }
  };

  return (
    <MenuButton
      ref={ref}
      onClick={handleClick}
      icon={icon}
      tooltip={tooltip}
      isActive={isOpen}
      showTooltip={showTooltip}
      tooltipPosition={tooltipPosition}
      className={className}
      style={style}
    >
      {children}
    </MenuButton>
  );
});

MenuButtonWithPopup.displayName = 'MenuButtonWithPopup';

export default MenuButtonWithPopup; 