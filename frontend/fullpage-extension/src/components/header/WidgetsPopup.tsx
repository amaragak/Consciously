import React from 'react';
import { Menu } from '../ui/menu';
import WidgetDashboard from './widgets/widget-dashboard';

interface WidgetsPopupProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLElement>;
  widgetPanelTitle: string;
}

const WidgetsPopup: React.FC<WidgetsPopupProps> = ({ isOpen, onClose, buttonRef, widgetPanelTitle }) => (
  <Menu
    isOpen={isOpen}
    onClose={onClose}
    title={widgetPanelTitle}
    content={<WidgetDashboard onClose={onClose} />}
    buttonRef={buttonRef}
    customWidth="640px"
  />
);

export default WidgetsPopup; 