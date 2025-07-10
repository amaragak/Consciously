import React from 'react';
import { Menu } from '../ui/menu';
import SiteBlockerMenu from './site-blocker-menu';

interface SiteBlockerPopupProps {
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function SiteBlockerPopup({
  buttonRef,
}: SiteBlockerPopupProps) {
  return (
    <Menu
      id="site-blocker"
      title="Site Blocker"
      content={<SiteBlockerMenu />}
      position="top-left"
      buttonRef={buttonRef}
      fixedWidth={true}
    />
  );
} 