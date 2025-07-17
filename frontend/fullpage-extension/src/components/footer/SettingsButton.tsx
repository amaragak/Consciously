import React, { useRef, useState } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import NewSettingsMenu from './new-settings-menu';
import { Menu } from '../ui/menu';
import { Palette, Eye, Clock, Target, LucideIcon } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';

const SettingsButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const [activeMenu, setActiveMenu] = useState<'customization' | 'components' | 'time' | 'goals'>('customization');
  const { textColor } = useLightDarkMode();

  // Create the subMenuButtons
  const menuItems = [
    { id: 'customization', icon: Palette, label: 'Customization' },
    { id: 'components', icon: Eye, label: 'Components' },
    { id: 'time', icon: Clock, label: 'Time' },
    { id: 'goals', icon: Target, label: 'Goals' }
  ];

  const MenuButton = ({ id, icon: Icon, label, isActive, onClick }: {
    id: string;
    icon: LucideIcon;
    label: string;
    isActive: boolean;
    onClick: (id: string) => void;
  }) => (
    <div className="relative group">
      <button
        onClick={() => onClick(id)}
        className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
          isActive 
            ? 'bg-teal-500 text-white' 
            : 'hover:bg-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        <Icon size={14} style={{ color: textColor }} />
      </button>
      
      {/* Tooltip */}
      <div className="absolute left-10 top-1/2 -translate-y-1/2 bg-slate-800 dark:bg-slate-700 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
        {label}
        <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 bg-slate-800 dark:bg-slate-700 rotate-45"></div>
      </div>
    </div>
  );

  const subMenuButtons = menuItems.map(item => (
    <MenuButton
      key={item.id}
      id={item.id}
      icon={item.icon}
      label={item.label}
      isActive={activeMenu === item.id}
      onClick={(id) => setActiveMenu(id as 'customization' | 'components' | 'time' | 'goals')}
    />
  ));

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="settings"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        }
        tooltip="Settings"
        tooltipPosition="top"
        className="p-4"
      />
      {/* <NewSettingsMenu buttonRef={ref} /> */}
      <Menu
        id="settings"
        title="Settings"
        content={
          <NewSettingsMenu activeMenu={activeMenu} />
        }
        position="bottom-left"
        buttonRef={ref}
        // fixedHeight={true}
        customWidth="480px"
        customHeight="420px"
        subMenuButtons={subMenuButtons}
      />
    </>
  );
};

export default SettingsButton; 