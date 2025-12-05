import React from 'react';
import { ParsedResponse } from '@/services/ClaudeService';
import { useAppDispatch } from '@/store/hooks';
import { setIntention, setTotalDuration, resetTimerState } from '@/store/slices/timerSlice';
import { setCurrentPage } from '@/store/slices/pageSlice';
import { useLightDarkMode } from '@/context/light-dark-context';
import { Play } from 'lucide-react';

interface SessionCardsProps {
  sessions: ParsedResponse['sessions'];
  onSessionStart?: (sessionIndex: number) => void;
}

export const SessionCards: React.FC<SessionCardsProps> = ({ sessions, onSessionStart }) => {
  const dispatch = useAppDispatch();
  const { cardColor, textColor, borderColor, subCardColor } = useLightDarkMode();
  const [activeSessionIndex, setActiveSessionIndex] = React.useState<number | null>(null);

  const handleStartSession = (session: ParsedResponse['sessions'][0], index: number) => {
    // Format subtasks as intention text (one per line)
    // Each subtask should be on its own line
    const subtasksText = session.subtasks.join('\n');
    
    // Set intention with subtasks
    dispatch(setIntention(subtasksText));
    
    // Set timer duration (convert minutes to seconds)
    dispatch(setTotalDuration(session.duration * 60));
    
    // Reset timer state (but keep status as 'stopped' - don't auto-start)
    dispatch(resetTimerState({
      totalDuration: session.duration * 60,
      elapsedTime: 0,
      intention: subtasksText,
      status: 'stopped', // Explicitly set to stopped, don't start timer
    }));
    
    // Navigate to focus page
    dispatch(setCurrentPage('focus'));
    
    // Set active session
    setActiveSessionIndex(index);
    
    // Call optional callback
    onSessionStart?.(index);
  };

  if (!sessions || sessions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 mt-4">
      {sessions.map((session, index) => (
        <div
          key={index}
          className="rounded-lg p-4 transition-all"
          style={{
            backgroundColor: activeSessionIndex === index ? cardColor : subCardColor,
            borderColor: borderColor,
            border: '1px solid',
            opacity: activeSessionIndex === index ? 1 : 0.9,
          }}
        >
          {/* Session Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-semibold text-lg" style={{ color: textColor }}>
                Session {index + 1}: {session.title}
              </h3>
              <span className="text-sm opacity-75" style={{ color: textColor }}>
                {session.duration} min
              </span>
            </div>
            <button
              onClick={() => handleStartSession(session, index)}
              className="px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              style={{
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                color: 'white',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.8)';
              }}
            >
              <Play className="w-4 h-4" />
              Start Session
            </button>
          </div>

          {/* Subtasks List */}
          <ul className="space-y-1.5">
            {session.subtasks.map((subtask, subtaskIndex) => (
              <li
                key={subtaskIndex}
                className="text-sm flex items-start gap-2"
                style={{ color: textColor, opacity: 0.9 }}
              >
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: textColor, opacity: 0.6 }} />
                <span>{subtask}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

