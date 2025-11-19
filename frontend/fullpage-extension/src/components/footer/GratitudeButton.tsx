import React, { useRef, useState } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import NewSettingsMenu from './new-settings-menu';
import { Menu } from '../ui/menu';
import { Palette, Eye, Clock, Target, LucideIcon, Calendar } from 'lucide-react';
import { useLightDarkMode } from '../../context/light-dark-context';
import GratitudeJournal from './gratitude-journal';

const GratitudeButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const [activeTab, setActiveTab] = useState<'today' | 'past'>('today');
  const { textColor } = useLightDarkMode();

  // Create the subMenuButtons
  const menuItems = [
    { id: 'today', icon: Clock, label: 'Today' },
    { id: 'past', icon: Calendar, label: 'Past' }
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
        style={{ cursor: 'pointer' }}
      >
        <span style={{ pointerEvents: 'none' }}>
          <Icon size={14} style={{ color: textColor }} />
        </span>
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
      isActive={activeTab === item.id}
      onClick={(id) => setActiveTab(id as 'today' | 'past')}
    />
  ));

  // // Create the subMenuButtons
  // const menuItems = [
  //   { id: 'customization', icon: Palette, label: 'Customization' },
  //   { id: 'components', icon: Eye, label: 'Components' },
  //   { id: 'time', icon: Clock, label: 'Time' },
  //   { id: 'goals', icon: Target, label: 'Goals' }
  // ];

  // const MenuButton = ({ id, icon: Icon, label, isActive, onClick }: {
  //   id: string;
  //   icon: LucideIcon;
  //   label: string;
  //   isActive: boolean;
  //   onClick: (id: string) => void;
  // }) => (
  //   <div className="relative group">
  //     <button
  //       onClick={() => onClick(id)}
  //       className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
  //         isActive 
  //           ? 'bg-teal-500 text-white' 
  //           : 'hover:bg-slate-100 dark:hover:bg-slate-700'
  //       }`}
  //     >
  //       <Icon size={14} style={{ color: textColor }} />
  //     </button>
      
  //     {/* Tooltip */}
  //     <div className="absolute left-10 top-1/2 -translate-y-1/2 bg-slate-800 dark:bg-slate-700 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
  //       {label}
  //       <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 bg-slate-800 dark:bg-slate-700 rotate-45"></div>
  //     </div>
  //   </div>
  // );

  // const subMenuButtons = menuItems.map(item => (
  //   <MenuButton
  //     key={item.id}
  //     id={item.id}
  //     icon={item.icon}
  //     label={item.label}
  //     isActive={activeMenu === item.id}
  //     onClick={(id) => setActiveMenu(id as 'customization' | 'components' | 'time' | 'goals')}
  //   />
  // ));

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="gratitude"
        icon={
          <img 
            src="/yoga.svg" 
            alt="Yoga" 
            className="w-4 h-4"
            style={{ filter: 'brightness(0) saturate(100%) invert(1)' }}
          />
        }
        tooltip="Gratitude Journal"
        tooltipPosition="top"
        className="p-4"
      />
      {/* <NewSettingsMenu buttonRef={ref} /> */}
      <Menu
        id="gratitude"
        title="Gratitude Journal"
        content={
          <GratitudeJournal activeTab={activeTab} onTabChange={setActiveTab} />
        }
        position="bottom-right"
        buttonRef={ref}
        // fixedHeight={true}
        customWidth="480px"
        customHeight="420px"
        subMenuButtons={subMenuButtons}
      />
    </>
  );
};

export default GratitudeButton;
