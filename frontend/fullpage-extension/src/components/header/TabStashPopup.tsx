import React from 'react';
import { Menu } from '../ui/menu';
import TabStashMenu from './tab-stash-menu';

interface TabStashPopupProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLElement>;
}

const TabStashPopup: React.FC<TabStashPopupProps> = ({ isOpen, onClose, buttonRef }) => (
  <Menu
    isOpen={isOpen}
    onClose={onClose}
    title="Tab Stash"
    content={<TabStashMenu isOpen={isOpen} onClose={onClose} />}
    buttonRef={buttonRef}
  />
);

export default TabStashPopup; 