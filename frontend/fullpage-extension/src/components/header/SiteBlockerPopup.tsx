import React from 'react';
import { Menu } from '../ui/menu';
import SiteBlockerMenu from './site-blocker-menu';

interface SiteBlockerMenuPopupProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLElement>;
}

const SiteBlockerMenuPopup: React.FC<SiteBlockerMenuPopupProps> = ({ isOpen, onClose, buttonRef }) => (
  <Menu
    isOpen={isOpen}
    onClose={onClose}
    title="Site Control"
    content={<SiteBlockerMenu isOpen={isOpen} onClose={onClose} />}
    buttonRef={buttonRef}
    customWidth="384px"
  />
);

export default SiteBlockerMenuPopup; 