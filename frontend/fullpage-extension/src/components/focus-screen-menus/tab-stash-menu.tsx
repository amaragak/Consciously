import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Settings, ArrowLeft, Trash2 } from 'lucide-react';
import { useTabStash } from '../../hooks/useTabStash';

interface TabStashMenuProps {
  isOpen: boolean
  onClose: () => void
}

export default function TabStashMenu({ isOpen, onClose }: TabStashMenuProps) {
  const tabStash = useTabStash();
  const [showHistory, setShowHistory] = useState(false);

  // Refresh tabs every time the menu opens
  useEffect(() => {
    if (isOpen) {
      console.log('Tab Stash menu opened - refreshing tabs');
      tabStash.loadActiveTabs(); // Refresh active tabs
      tabStash.loadStashedTabs(); // Refresh stashed tabs
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Function to get favicon URL from website URL
  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=16`;
    } catch {
      return `https://www.google.com/s2/favicons?domain=example.com&sz=16`;
    }
  };

  // History Component (simplified for now)
  if (showHistory) {
    return (
      <div className="fixed top-20 left-6 w-80 bg-white rounded-3xl shadow-2xl p-5 z-40 mx-auto font-sans">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowHistory(false)}
              className="p-1 rounded-md hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">History</h1>
          </div>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
          </button>
        </div>

        <div className="text-center text-gray-500 py-8">
          <p>History feature coming soon!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-20 left-6 w-80 bg-white rounded-3xl shadow-2xl p-5 z-40 mx-auto font-sans">
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-gray-900">Tab Stash</h1>
          <button 
            onClick={() => setShowHistory(true)}
            className="p-1 rounded-md hover:bg-gray-100 transition-colors"
            title="View History"
          >
            <Settings className="w-4 h-4 text-gray-600" />
          </button>
        </div>
        <button type="button" onClick={onClose}>
          <X className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-blue-50 p-3 rounded-xl text-center">
          <div className="text-lg font-bold text-blue-600">{tabStash.activeTabs.length}</div>
          <div className="text-xs text-blue-500">Active Tabs</div>
        </div>
        <div className="bg-green-50 p-3 rounded-xl text-center">
          <div className="text-lg font-bold text-green-600">{tabStash.tabStashData.length}</div>
          <div className="text-xs text-green-500">Stashed Tabs</div>
        </div>
      </div>

      {/* Stash All Button */}
      <div className="mb-5">
        <button 
          onClick={tabStash.stashTabs}
          disabled={tabStash.activeTabs.length === 0}
          className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:from-gray-300 disabled:to-gray-400 text-white py-2 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 font-medium"
        >
          Stash All Tabs ({tabStash.activeTabs.length})
        </button>
      </div>

      {/* Active Tabs Section */}
      <div className="mb-5">
        <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">Active Tabs</h3>
        <div className="max-h-40 overflow-y-auto space-y-2" style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e1 #f1f5f9'
        }}>
          {tabStash.activeTabs.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No active tabs</p>
          ) : (
            tabStash.activeTabs.map((tab, index) => (
              <div key={tab.id || index} className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  <img 
                    src={tab.favIconUrl || getFaviconUrl(tab.url || '')} 
                    alt="" 
                    className="w-4 h-4 flex-shrink-0 rounded"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                  <span className="text-xs text-gray-600 truncate" title={tab.title}>
                    {tab.title || 'Untitled'}
                  </span>
                </div>
                <button 
                  onClick={() => tabStash.stashSingleTab(tab)}
                  className="text-indigo-600 hover:text-indigo-800 text-xs flex-shrink-0 ml-2 px-2 py-1 rounded-lg hover:bg-indigo-50 transition-colors"
                  title="Stash this tab"
                >
                  Stash
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Stashed Tabs Section */}
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">Stashed Tabs</h3>
        <div className="max-h-40 overflow-y-auto space-y-2" style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e1 #f1f5f9'
        }}>
          {tabStash.tabStashData.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No stashed tabs</p>
          ) : (
            tabStash.tabStashData.map((tab, index) => (
              <div key={tab.tabId} className="flex items-center justify-between p-2 bg-indigo-50 rounded-xl">
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  <img 
                    src={tab.favicon || getFaviconUrl(tab.url)} 
                    alt="" 
                    className="w-4 h-4 flex-shrink-0 rounded"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                  <span className="text-xs text-gray-600 truncate" title={tab.title}>
                    {tab.title}
                  </span>
                </div>
                <div className="flex space-x-1 flex-shrink-0">
                  <button 
                    onClick={() => tabStash.restoreTab({ tabId: tab.tabId, url: tab.url })}
                    className="text-indigo-600 hover:text-indigo-800 text-xs px-2 py-1 rounded-lg hover:bg-indigo-100 transition-colors"
                    title="Restore tab"
                  >
                    Open
                  </button>
                  <button 
                    onClick={() => tabStash.deleteStashedTab(tab.tabId)}
                    className="text-red-600 hover:text-red-800 p-1 rounded-lg hover:bg-red-50 transition-colors"
                    aria-label="Delete stashed tab"
                    title="Delete"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
