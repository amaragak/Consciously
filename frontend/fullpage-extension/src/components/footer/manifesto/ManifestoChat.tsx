import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { ClaudeService, ClaudeMessage, ParsedResponse } from '@/services/ClaudeService';
import { useLightDarkMode } from '@/context/light-dark-context';
import { SessionCards } from './SessionCards';

interface MessageWithParsed extends ClaudeMessage {
  parsed?: ParsedResponse;
}

const STORAGE_KEY = 'chat-history';

// Helper functions for storage (Chrome storage in extension, localStorage in dev)
const saveMessages = async (messages: MessageWithParsed[]) => {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      // Chrome extension mode
      await chrome.storage.local.set({ [STORAGE_KEY]: JSON.stringify(messages) });
    } else {
      // Dev/localhost mode - use localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  } catch (error) {
    console.error('Error saving chat history:', error);
  }
};

const loadMessages = async (): Promise<MessageWithParsed[]> => {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      // Chrome extension mode
      return new Promise((resolve) => {
        chrome.storage.local.get([STORAGE_KEY], (result) => {
          if (result[STORAGE_KEY]) {
            try {
              const parsed = JSON.parse(result[STORAGE_KEY]);
              resolve(parsed);
            } catch (parseError) {
              console.error('Error parsing chat history:', parseError);
              resolve([]);
            }
          } else {
            resolve([]);
          }
        });
      });
    } else {
      // Dev/localhost mode - use localStorage
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (parseError) {
          console.error('Error parsing localStorage chat history:', parseError);
          return [];
        }
      }
      return [];
    }
  } catch (error) {
    console.error('Error loading chat history:', error);
    return [];
  }
};

export default function ManifestoChat() {
  const [messages, setMessages] = useState<MessageWithParsed[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { textColor, subCardColor, borderColor } = useLightDarkMode();

  // Load chat history on mount
  useEffect(() => {
    const loadHistory = async () => {
      setIsLoadingHistory(true);
      const savedMessages = await loadMessages();
      
      if (savedMessages.length > 0) {
        setMessages(savedMessages);
      } else {
        // Initialize with greeting message if no history exists
        const greetingMessage: MessageWithParsed = {
          role: 'assistant',
          content: 'Hey, what would you like to achieve today?',
        };
        setMessages([greetingMessage]);
        await saveMessages([greetingMessage]);
      }
      
      setIsLoadingHistory(false);
    };
    
    loadHistory();
  }, []);

  // Save messages whenever they change (but not during initial load)
  useEffect(() => {
    if (!isLoadingHistory && messages.length > 0) {
      saveMessages(messages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ClaudeMessage = {
      role: 'user',
      content: input.trim(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await ClaudeService.sendMessage(newMessages);
      
      if (response.error) {
        setMessages([
          ...newMessages,
          {
            role: 'assistant',
            content: `Error: ${response.error}`,
          },
        ]);
      } else {
        const assistantMessage: MessageWithParsed = {
          role: 'assistant',
          content: response.content,
        };
        
        // Include parsed response if available
        if (response.parsed) {
          assistantMessage.parsed = response.parsed;
        }
        
        setMessages([
          ...newMessages,
          assistantMessage,
        ]);
      }
    } catch (error) {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (isLoadingHistory) {
    return (
      <div className="flex flex-col h-full w-full items-center justify-center">
        <p className="text-sm opacity-75" style={{ color: textColor }}>Loading chat history...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.role === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
              style={
                message.role === 'assistant'
                  ? {
                      backgroundColor: subCardColor,
                      color: textColor,
                      borderColor: borderColor,
                      border: '1px solid',
                    }
                  : {}
              }
            >
              {/* Show redirect message differently */}
              {message.parsed?.type === 'redirect' ? (
                <div>
                  <p className="text-sm whitespace-pre-wrap opacity-75 italic">
                    {message.parsed.message}
                  </p>
                </div>
              ) : (
                <>
                  {/* Show message content, excluding JSON if parsed */}
                  {message.parsed?.type === 'sessions' ? (
                    <>
                      {message.parsed.message && (
                        <p className="text-sm whitespace-pre-wrap mb-3">{message.parsed.message}</p>
                      )}
                      {/* Show session cards if parsed sessions exist */}
                      {message.parsed.sessions && message.parsed.sessions.length > 0 && (
                        <SessionCards sessions={message.parsed.sessions} />
                      )}
                    </>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div
              className="max-w-[80%] rounded-lg px-4 py-2"
              style={{
                backgroundColor: subCardColor,
                color: textColor,
                borderColor: borderColor,
                border: '1px solid',
              }}
            >
              <p className="text-sm">Thinking...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t p-4" style={{ borderColor: borderColor }}>
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 rounded-lg px-4 py-2 resize-none"
            style={{
              backgroundColor: subCardColor,
              color: textColor,
              borderColor: borderColor,
              border: '1px solid',
            }}
            rows={2}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

