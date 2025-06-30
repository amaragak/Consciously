import React from 'react';
import { Trash2 } from 'lucide-react';

interface Tab {
  id?: number;
  title?: string;
  url?: string;
  favIconUrl?: string;
}

interface StashedTab {
  tabId: string;
  title: string;
  url: string;
  favicon?: string;
}

interface TabStashPanelProps {
  passiveStashing: boolean;
  activeTabs: Tab[];
  stashedTabs: StashedTab[];
  onTogglePassiveStashing: (checked: boolean) => void;
  onStashTabs: () => void;
  onStashSingleTab: (tab: Tab) => void;
  onRestoreTab: (tabData: { tabId: string; url: string }) => void;
  onDeleteStashedTab: (tabId: string) => void;
}

const TabStashPanel: React.FC<TabStashPanelProps> = ({
  passiveStashing,
  activeTabs,
  stashedTabs,
  onTogglePassiveStashing,
  onStashTabs,
  onStashSingleTab,
  onRestoreTab,
  onDeleteStashedTab
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-700">Tab Management</h2>
        <div className="flex items-center space-x-3">
          <label className="flex items-center space-x-2 text-sm">
            <input 
              type="checkbox" 
              checked={passiveStashing}
              onChange={(e) => onTogglePassiveStashing(e.target.checked)}
              className="rounded-md"
            />
            <span className="text-xs">Auto-stash</span>
          </label>
          <button 
            onClick={onStashTabs}
            className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-3 py-1 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 text-sm"
          >
            Stash Tabs
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-3 border border-slate-200 rounded-2xl shadow-md">
          <h3 className="font-semibold text-slate-700 mb-2 text-sm">Active Tabs ({activeTabs.length})</h3>
          <div className="space-y-1 max-h-44 overflow-y-auto custom-scrollbar">
            {activeTabs.map((tab, index) => (
              <div key={tab.id || index} className="flex items-center justify-between p-2 bg-slate-50 rounded-xl">
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  {tab.favIconUrl && (
                    <img 
                      src={tab.favIconUrl} 
                      alt="" 
                      className="w-4 h-4 flex-shrink-0 rounded"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  )}
                  <span className="text-xs text-slate-600 truncate" title={tab.title}>
                    {tab.title || 'Untitled'}
                  </span>
                </div>
                <button 
                  onClick={() => onStashSingleTab(tab)}
                  className="text-indigo-600 hover:text-indigo-800 text-xs flex-shrink-0 ml-2 px-2 py-1 rounded-lg hover:bg-indigo-50"
                  title="Stash this tab"
                >
                  Stash
                </button>
              </div>
            ))}
            {activeTabs.length === 0 && (
              <p className="text-slate-400 text-xs text-center py-4">No active tabs</p>
            )}
          </div>
        </div>

        <div className="bg-white p-3 border border-slate-200 rounded-2xl shadow-md">
          <h3 className="font-semibold text-slate-700 mb-2 text-sm">Stashed ({stashedTabs.length})</h3>
          <div className="space-y-1 max-h-44 overflow-y-auto custom-scrollbar">
            {stashedTabs.map((tab, index) => (
              <div key={tab.tabId} className="flex items-center justify-between p-2 bg-indigo-50 rounded-xl">
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  {tab.favicon && (
                    <img 
                      src={tab.favicon} 
                      alt="" 
                      className="w-4 h-4 flex-shrink-0 rounded"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  )}
                  <span className="text-xs text-slate-600 truncate" title={tab.title}>
                    {tab.title}
                  </span>
                </div>
                <div className="flex space-x-1 flex-shrink-0">
                  <button 
                    onClick={() => onRestoreTab({ tabId: tab.tabId, url: tab.url })}
                    className="text-indigo-600 hover:text-indigo-800 text-xs px-2 py-1 rounded-lg hover:bg-indigo-100"
                    title="Restore tab"
                  >
                    Open
                  </button>
                  <button 
                    onClick={() => onDeleteStashedTab(tab.tabId)}
                    className="text-red-600 hover:text-red-800 p-1 rounded-lg hover:bg-red-50"
                    aria-label="Delete stashed tab"
                    title="Delete"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
            ))}
            {stashedTabs.length === 0 && (
              <p className="text-slate-400 text-xs text-center py-4">No stashed tabs</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TabStashPanel; 