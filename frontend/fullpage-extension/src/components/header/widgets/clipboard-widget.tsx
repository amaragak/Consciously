import { useState, useEffect } from 'react';
import { ClipboardList, Copy, Trash2, X } from 'lucide-react';
import ClipboardService, { ClipboardItem } from '../../../services/ClipboardService';
import { useLightDarkMode } from '../../../context/light-dark-context';

interface ClipboardWidgetProps {
  onClose?: () => void;
}

export default function ClipboardWidget({ onClose }: ClipboardWidgetProps) {
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>([]);
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);
  const clipboardService = ClipboardService.getInstance();
  const { textColor, textSecondaryColor, light, cardColor, subCardColor } = useLightDarkMode();

  useEffect(() => {
    setClipboardItems(clipboardService.getClipboardItems());
    const unsubscribe = clipboardService.subscribe((items) => {
      setClipboardItems(items);
    });
    return unsubscribe;
  }, [clipboardService]);

  const handleCopyItem = async (item: ClipboardItem) => {
    try {
      await clipboardService.copyToClipboard(item.text);
      setCopiedItemId(item.id);
      setTimeout(() => setCopiedItemId(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const handleDeleteItem = (id: string) => {
    clipboardService.removeItem(id);
  };

  const handleClearAll = () => {
    clipboardService.clearHistory();
  };

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="p-4">
      {/* Header with close button */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-xl font-bold" style={{ color: textColor }}>Clipboard</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" style={{ color: textColor }} />
          </button>
        )}
      </div>
      {/* Clear all button with reduced spacing */}
      {clipboardItems.length > 0 && (
        <div className="flex justify-end mb-3">
          <button
            onClick={handleClearAll}
            className={`flex items-center gap-1 px-3 py-1 text-xs rounded-lg transition-colors ${light ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-red-900/30 text-red-400 hover:bg-red-900/50'}`}
          >
            <Trash2 className="w-3 h-3" />
            Clear All
          </button>
        </div>
      )}
      {/* All Items */}
      {clipboardItems.length === 0 ? (
        <div className="text-center py-8">
          <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
          <p style={{ color: textSecondaryColor }}>No clipboard items yet</p>
          <p className="text-xs mt-1" style={{ color: textSecondaryColor }}>Copy some text to see it here</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-60 overflow-y-auto scrollbar-hide">
          {clipboardItems.map((item) => (
            <div key={item.id} className="p-3 border rounded-2xl shadow-sm transition-all duration-200" style={{ backgroundColor: cardColor, borderColor: '#e5e7eb' }}>
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-sm break-words" style={{ color: textColor }}>
                    {item.text}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: textSecondaryColor }}>
                    <span>{clipboardService.getFormattedTime(item.timestamp)}</span>
                    {item.source && (
                      <>
                        <span>•</span>
                        <span className="truncate max-w-32">{item.source}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleCopyItem(item)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      copiedItemId === item.id
                        ? (light ? 'bg-green-100 text-green-600' : 'bg-green-900/30 text-green-400')
                        : (light ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' : 'bg-blue-900/30 text-blue-400 hover:bg-blue-900/50')
                    }`}
                    title="Copy to clipboard"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className={`p-1.5 rounded-lg transition-colors ${light ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-red-900/30 text-red-400 hover:bg-red-900/50'}`}
                    title="Delete item"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 