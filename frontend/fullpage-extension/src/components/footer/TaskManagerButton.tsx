import React, { forwardRef, useRef } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import TaskManager from './task-panel/task-manager';

const TaskManagerButton = () => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      <MenuButtonWithPopup
        ref={ref}
        id="task-manager"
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
        tooltipPosition="top"
        className="p-4"
      />
      <TaskManager buttonRef={ref}/>
    </>
  );
}

TaskManagerButton.displayName = 'TaskManagerButton';

export default TaskManagerButton; 