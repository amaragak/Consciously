import React from 'react';
import { Menu } from '../ui/menu';
import WidgetDashboard from './widgets/widget-dashboard';

interface WidgetsPopupProps {
  buttonRef?: React.RefObject<HTMLElement>;
  widgetPanelTitle?: string;
}

export default function WidgetsPopup({
  buttonRef,
  widgetPanelTitle = "Widgets"
}: WidgetsPopupProps) {
  return (
    <Menu
      id="widgets"
      title={widgetPanelTitle}
      content={<WidgetDashboard />}
      position="top-left"
      buttonRef={buttonRef}
      customWidth="640px"
    />
  );
} 