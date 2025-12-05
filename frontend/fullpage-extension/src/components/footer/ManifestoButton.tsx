import React, { useRef } from 'react';
import MenuButtonWithPopup from '../ui/menu-button-with-popup';
import { MessageCircle } from 'lucide-react';
import ChatOverlay from './chat/ChatOverlay';

const ChatButton = () => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      <MenuButtonWithPopup
        id="chat"
        ref={ref}
        icon={<MessageCircle className="w-6 h-6" />}
        tooltip="Chat"
        tooltipPosition="top"
        className="p-4"
      />
      <ChatOverlay buttonRef={ref} />
    </>
  );
}

ChatButton.displayName = 'ChatButton';

export default ChatButton;

