import React from 'react';
import { Menu } from '../ui/menu';
import TabStashMenu from './tab-stash-menu';

interface TabStashPopupProps {
  buttonRef?: React.RefObject<HTMLElement>;
}

export default function TabStashPopup({
  buttonRef,
}: TabStashPopupProps) {
  return (
    <Menu
      id="tab-stash"
      title="Tab Stash"
      content={<TabStashMenu />}
      position="top-left"
      buttonRef={buttonRef}
      fixedWidth={true}
    />
  );
} 