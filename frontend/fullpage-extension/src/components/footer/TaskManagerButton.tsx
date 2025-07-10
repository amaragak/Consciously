import React, { forwardRef, useState } from 'react';
import MenuButton from '../ui/menu-button';
import TaskManager from './task-panel/task-manager';

const TaskManagerButton = forwardRef<HTMLButtonElement>((props, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);
  
  return (
    <>
      <MenuButton
        ref={ref}
        onClick={handleOpen}
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            />
          </svg>
        }
        tooltip="Task Manager"
        isActive={isOpen}
        tooltipPosition="top"
        className="p-4"
      />
      <TaskManager
        isOpen={isOpen}
        onClose={handleClose}
        buttonRef={ref as React.RefObject<HTMLElement>}
      />
    </>
  );
});

TaskManagerButton.displayName = 'TaskManagerButton';

export default TaskManagerButton; 