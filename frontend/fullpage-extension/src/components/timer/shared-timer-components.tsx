import React from 'react';

interface TimerNumberProps {
  timeLeft: number;
  formatTime: (seconds: number) => string;
}

export const TimerNumber: React.FC<TimerNumberProps> = ({ timeLeft, formatTime }) => {
  const formatted = formatTime(timeLeft);
  const [mins, secs] = formatted.split(':');
  
  return (
    <div 
      className="relative font-bold tabular-nums text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] w-full flex justify-center items-center text-[5rem]" 
      style={{ height: '1em' }}
    >
      {/* Colon always centered */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[3rem] mx-0 justify-center flex-shrink-0 mt-[-4px]">:</div>
      {/* Minutes aligned right of center */}
      <div className="absolute right-1/2 top-1/2 -translate-y-1/2 flex justify-end" style={{ paddingRight: '0.1em', minWidth: '1.5em' }}>
        {mins}
      </div>
      {/* Seconds aligned left of center */}
      <div className="absolute left-1/2 top-1/2 -translate-y-1/2 flex justify-start" style={{ paddingLeft: '0.1em', minWidth: '1.5em' }}>
        {secs}
      </div>
    </div>
  );
};

interface IntentionTextProps {
  intention: string | null;
  currentPage: 'focus' | 'break';
  onIntentionChange?: (value: string) => void;
}

interface IntentionLineProps {
  value: string;
  index: number;
  isFocused: boolean;
  onValueChange: (index: number, value: string) => void;
  onFocus: (index: number) => void;
  onBlur: () => void;
  onCheckboxClick: (index: number) => void;
  isChecked: boolean;
  onInputRef?: (index: number, ref: HTMLInputElement | null) => void;
  autoFocus?: boolean;
  onClear: (index: number) => void;
  totalLines: number;
  onEnterKey?: (index: number) => void;
  intentions: string[];
}

const IntentionLine: React.FC<IntentionLineProps> = ({
  value,
  index,
  isFocused,
  onValueChange,
  onFocus,
  onBlur,
  onCheckboxClick,
  isChecked,
  onInputRef,
  autoFocus,
  onClear,
  totalLines,
  onEnterKey,
  intentions
}) => {
  const [textWidth, setTextWidth] = React.useState(0);
  const [inputWidth, setInputWidth] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const lineInputRef = React.useRef<HTMLInputElement>(null);
  const inputContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (onInputRef && lineInputRef.current) {
      onInputRef(index, lineInputRef.current);
    }
    return () => {
      if (onInputRef) {
        onInputRef(index, null);
      }
    };
  }, [index, onInputRef]);

  // Measure text width and input container width
  React.useEffect(() => {
    if (measureRef.current && lineInputRef.current && inputContainerRef.current) {
      requestAnimationFrame(() => {
        if (measureRef.current && lineInputRef.current && inputContainerRef.current) {
          const inputStyles = window.getComputedStyle(lineInputRef.current);
          measureRef.current.style.fontFamily = inputStyles.fontFamily;
          measureRef.current.style.fontSize = inputStyles.fontSize;
          measureRef.current.style.fontWeight = inputStyles.fontWeight;
          measureRef.current.style.letterSpacing = inputStyles.letterSpacing;
          measureRef.current.style.textTransform = inputStyles.textTransform;
          
          // Measure text width
          const textWidthValue = value && value.trim() !== '' ? measureRef.current.offsetWidth : 0;
          
          // Measure available width in input container (accounting for padding)
          const containerRect = inputContainerRef.current.getBoundingClientRect();
          const inputRect = lineInputRef.current.getBoundingClientRect();
          const availableWidth = inputRect.width; // This is the actual input width
          
          setTextWidth(textWidthValue);
          setInputWidth(availableWidth);
        }
      });
    }
  }, [value, isChecked]);

  React.useEffect(() => {
    if (autoFocus && lineInputRef.current) {
      lineInputRef.current.focus();
    }
  }, [autoFocus]);

  const handleCheckboxClick = () => {
    const hasText = value && value.trim() !== '';
    if (!isChecked && !hasText) {
      return;
    }
    onCheckboxClick(index);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isChecked && onEnterKey) {
      e.preventDefault();
      onEnterKey(index);
    }
  };

  const hasText = value && value.trim() !== '';
  const showClearButton = hasText || isHovered;

  return (
    <div 
      className={`relative inline-flex items-center border rounded-lg px-3 py-1.5 min-w-[600px] max-w-[600px] transition-all ${
        isFocused 
          ? 'border-white/50 outline-none ring-1 ring-white/20' 
          : 'border-white/35 outline-none'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Checkbox */}
      <div className="relative mr-3 z-10">
        <input
          type="checkbox"
          id={`intention-checkbox-${index}`}
          className="sr-only"
          checked={isChecked}
          onChange={() => {}}
        />
        <label
          htmlFor={`intention-checkbox-${index}`}
          className="w-5 h-5 border-2 border-white/60 bg-white/10 rounded cursor-pointer flex items-center justify-center transition-all hover:border-white/80 relative z-10"
          style={{
            borderColor: isChecked ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.6)',
            backgroundColor: isChecked ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)',
            cursor: (value && value.trim() !== '') ? 'pointer' : 'not-allowed',
            opacity: (value && value.trim() !== '') ? 1 : 0.5
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleCheckboxClick();
          }}
        >
          {isChecked && (
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </label>
      </div>
      {/* Text input */}
      <div ref={inputContainerRef} className="flex-1 relative">
        <span
          ref={measureRef}
          className="absolute invisible text-2xl text-white/90 whitespace-pre"
          style={{
            top: 0,
            left: 0,
            position: 'absolute',
            visibility: 'hidden',
            whiteSpace: 'pre',
            padding: 0,
            margin: 0,
            fontFamily: 'inherit',
            fontSize: 'inherit',
            fontWeight: 'inherit',
            letterSpacing: 'inherit',
            lineHeight: 'inherit'
          }}
        >
          {value || ''}
        </span>
        <input
          ref={lineInputRef}
          type="text"
          value={value || ''}
          onChange={(e) => onValueChange(index, e.target.value)}
          onFocus={() => onFocus(index)}
          onBlur={onBlur}
          onKeyDown={handleKeyDown}
          placeholder={index === 0 ? "I will focus on..." : ""}
          disabled={isChecked}
          className={`text-2xl text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] bg-transparent border-none outline-none text-left placeholder:text-white/75 placeholder:drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] relative z-0 w-full cursor-text ${
            isChecked ? 'opacity-70' : ''
          }`}
          style={{
            caretColor: isChecked ? 'transparent' : 'white',
            paddingRight: (value && value.trim() !== '') ? '2rem' : '0'
          }}
        />
        {isChecked && textWidth > 0 && (
          <div 
            className="absolute top-1/2 left-0 h-0.5 bg-white/90 origin-left strikethrough-line"
            style={{
              width: `${Math.min(textWidth, inputWidth)}px`
            }}
          />
        )}
        {/* Clear button - appears when there's text or when hovering */}
        {showClearButton && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClear(index);
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] flex-shrink-0 z-10"
            aria-label={totalLines > 1 ? "Remove this intention" : "Clear intention"}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export const IntentionText: React.FC<IntentionTextProps> = ({ intention, currentPage, onIntentionChange }) => {
  const [intentions, setIntentions] = React.useState<string[]>(() => {
    if (!intention || intention.trim() === '') {
      return [''];
    }
    // Split by newlines for initial state
    const split = intention.split('\n').filter(line => line.trim() !== '');
    return split.length > 0 ? split : [''];
  });
  const [checkedStates, setCheckedStates] = React.useState<boolean[]>([]);
  const [focusedIndex, setFocusedIndex] = React.useState<number | null>(null);
  const [shouldFocusNewLine, setShouldFocusNewLine] = React.useState<number | null>(null);
  const inputRefsMap = React.useRef<Map<number, HTMLInputElement>>(new Map());

  React.useEffect(() => {
    if (currentPage === 'focus') {
      const firstInput = inputRefsMap.current.get(0);
      if (firstInput && intentions.length > 0 && intentions[0] === '') {
        firstInput.focus();
        setFocusedIndex(0);
      }
    }
  }, [currentPage]);

  // Focus new line when added
  React.useEffect(() => {
    if (shouldFocusNewLine !== null) {
      const newInput = inputRefsMap.current.get(shouldFocusNewLine);
      if (newInput) {
        newInput.focus();
        setFocusedIndex(shouldFocusNewLine);
        setShouldFocusNewLine(null);
      }
    }
  }, [shouldFocusNewLine, intentions.length]);

  // Sync with external intention prop
  React.useEffect(() => {
    if (intention !== null) {
      // Split by newlines to create multiple intention lines
      const splitIntentions = intention.split('\n');
      
      // Filter out empty lines, but keep at least one line
      const finalIntentions = splitIntentions.filter(line => line.trim() !== '');
      
      // If all lines are empty or no lines, use a single empty line
      if (finalIntentions.length === 0) {
        setIntentions(['']);
        setCheckedStates([false]);
        return;
      }
      
      // Check if current intentions match the new split intentions
      const currentText = intentions.join('\n');
      const newText = finalIntentions.join('\n');
      
      // Only update if they're different
      // Match by content, not just by length, to properly handle deletions
      if (currentText !== newText) {
        // Try to preserve checked states by matching content
        const newCheckedStates = finalIntentions.map((newLine, newIdx) => {
          // Find the index of this line in the old intentions array
          const oldIdx = intentions.findIndex((oldLine, idx) => 
            oldLine === newLine && idx >= newIdx
          );
          // If found and within bounds, preserve the checked state
          if (oldIdx !== -1 && oldIdx < checkedStates.length) {
            return checkedStates[oldIdx];
          }
          return false;
        });
        
        setIntentions(finalIntentions);
        setCheckedStates(newCheckedStates);
      }
    } else {
      // If intention is null, reset to single empty line
      if (intentions.length !== 1 || intentions[0] !== '') {
        setIntentions(['']);
        setCheckedStates([false]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intention]); // Only depend on intention, not intentions to avoid loops

  const handleValueChange = (index: number, value: string) => {
    const newIntentions = [...intentions];
    newIntentions[index] = value;
    setIntentions(newIntentions);
    
    // Update parent with all lines joined by newlines
    onIntentionChange?.(newIntentions.join('\n') || '');
  };

  const handleCheckboxClick = (index: number) => {
    const newCheckedStates = [...checkedStates];
    newCheckedStates[index] = !newCheckedStates[index];
    setCheckedStates(newCheckedStates);
  };

  const handleAddLine = () => {
    const newIndex = intentions.length;
    setIntentions([...intentions, '']);
    setCheckedStates([...checkedStates, false]);
    setShouldFocusNewLine(newIndex);
  };

  const handleEnterKey = (index: number) => {
    // Find the first empty row after the current index
    const emptyIndex = intentions.findIndex((int, i) => i > index && (!int || int.trim() === ''));
    
    if (emptyIndex !== -1) {
      // Focus the first empty row
      const emptyInput = inputRefsMap.current.get(emptyIndex);
      if (emptyInput) {
        emptyInput.focus();
        setFocusedIndex(emptyIndex);
      }
    } else {
      // No empty row found, add a new one
      handleAddLine();
    }
  };

  const handleClear = (index: number) => {
    if (intentions.length > 1) {
      // Multiple rows: delete the row entirely
      const newIntentions = intentions.filter((_, i) => i !== index);
      const newCheckedStates = checkedStates.filter((_, i) => i !== index);
      
      // Update local state first
      setIntentions(newIntentions);
      setCheckedStates(newCheckedStates);
      
      // Update parent with all lines joined by newlines (only non-empty lines)
      const nonEmptyIntentions = newIntentions.filter(int => int && int.trim() !== '');
      onIntentionChange?.(nonEmptyIntentions.length > 0 ? nonEmptyIntentions.join('\n') : '');
      
      // Focus the previous line or next line if available
      const focusIndex = Math.min(index, newIntentions.length - 1);
      if (focusIndex >= 0 && inputRefsMap.current.get(focusIndex)) {
        inputRefsMap.current.get(focusIndex)?.focus();
        setFocusedIndex(focusIndex);
      }
    } else {
      // Single row: just clear the text
      handleValueChange(index, '');
    }
  };

  const hasAnyText = intentions.some(int => int && int.trim() !== '');

  if (currentPage === 'focus') {
    // Calculate height for exactly 3 lines:
    // Each line: ~48px (text-2xl line-height ~36px + py-1.5 padding ~12px)
    // Gap between lines: 8px (gap-2)
    // 3 lines: 48px * 3 + 8px * 2 (gaps) = 144px + 16px = 160px
    const maxHeightFor3Lines = 160; // pixels
    // Calculate spacer height to ensure content always exceeds container
    // Each line is ~48px, gap is 8px
    const lineHeight = 48;
    const gapHeight = 8;
    const currentContentHeight = intentions.length * lineHeight + (intentions.length > 0 ? (intentions.length - 1) * gapHeight : 0);
    const spacerHeight = Math.max(1, maxHeightFor3Lines - currentContentHeight + 1);
    const shouldUseScroll = intentions.length > 3;
    
    const renderIntentionLines = () => (
      <>
        {intentions.map((intentionValue, index) => (
          <div key={index} className="relative inline-flex items-center justify-center" style={{ overflow: 'visible' }}>
            <IntentionLine
              value={intentionValue}
              index={index}
              isFocused={focusedIndex === index}
              onValueChange={handleValueChange}
              onFocus={setFocusedIndex}
              onBlur={() => setFocusedIndex(null)}
              onCheckboxClick={handleCheckboxClick}
              isChecked={checkedStates[index] || false}
              onInputRef={(idx, ref) => {
                if (ref) {
                  inputRefsMap.current.set(idx, ref);
                } else {
                  inputRefsMap.current.delete(idx);
                }
              }}
              autoFocus={shouldFocusNewLine === index}
              onClear={handleClear}
              totalLines={intentions.length}
              onEnterKey={handleEnterKey}
              intentions={intentions}
            />
          </div>
        ))}
        {shouldUseScroll && (
          <div style={{ height: `${spacerHeight}px`, minHeight: `${spacerHeight}px`, width: '100%', visibility: 'hidden', pointerEvents: 'none' }} aria-hidden="true" />
        )}
      </>
    );
    
    return (
      <div className="relative inline-flex flex-col items-center justify-center">
        {shouldUseScroll ? (
          /* Scrollable container for intention lines - only when more than 3 */
          <div 
            className="flex flex-col items-center gap-2 overflow-y-scroll overflow-x-visible intention-scroll-container"
            style={{ 
              maxHeight: `${maxHeightFor3Lines}px`,
              minHeight: `${maxHeightFor3Lines}px`,
              paddingRight: '8px'
            }}
          >
            {renderIntentionLines()}
          </div>
        ) : (
          /* Direct rendering when 3 or fewer lines */
          <div className="flex flex-col items-center gap-2">
            {renderIntentionLines()}
          </div>
        )}
        
        {/* Plus button - always rendered, positioned below the inputs */}
        <button
          onClick={handleAddLine}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] mt-3 flex-shrink-0"
          aria-label="Add another intention"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
        
        <style>{`
          @keyframes strikethrough {
            from {
              transform: translateY(-50%) scaleX(0);
            }
            to {
              transform: translateY(-50%) scaleX(1);
            }
          }
          .strikethrough-line {
            animation: strikethrough 0.15s ease-out forwards;
          }
          /* Custom scrollbar for webkit browsers - always visible */
          .intention-scroll-container {
            overflow-y: scroll !important;
          }
          .intention-scroll-container::-webkit-scrollbar {
            width: 6px;
            -webkit-appearance: none;
            display: block !important;
          }
          .intention-scroll-container::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.1);
            display: block !important;
            -webkit-box-shadow: inset 0 0 6px rgba(255, 255, 255, 0.1);
          }
          .intention-scroll-container::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.3);
            border-radius: 3px;
            display: block !important;
          }
          .intention-scroll-container::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.5);
          }
          /* Firefox scrollbar - always visible */
          .intention-scroll-container {
            scrollbar-width: thin;
            scrollbar-color: rgba(255, 255, 255, 0.3) rgba(255, 255, 255, 0.1);
            overflow-y: scroll !important;
          }
        `}</style>
      </div>
    );
  }
  return null;
};

