import React, { useState } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';

interface SiteGroup {
  sites: string[];
  enabled: boolean;
}

interface SiteGroups {
  [key: string]: SiteGroup;
}

type BlockerMode = 'blocker' | 'enabler';

interface SiteBlockerPanelProps {
  blockerMode: BlockerMode;
  siteGroups: SiteGroups;
  enabledSites: string[];
  onBlockerModeChange: (mode: BlockerMode) => void;
  onToggleSiteGroup: (groupName: string) => void;
  onAddSiteToGroup: (groupName: string, site: string) => void;
  onRemoveSiteFromGroup: (groupName: string, siteIndex: number) => void;
  onAddCustomGroup: (groupName: string) => void;
  onAddEnabledSite: (site: string) => void;
  onRemoveEnabledSite: (index: number) => void;
}

const SiteBlockerPanel: React.FC<SiteBlockerPanelProps> = ({
  blockerMode,
  siteGroups,
  enabledSites,
  onBlockerModeChange,
  onToggleSiteGroup,
  onAddSiteToGroup,
  onRemoveSiteFromGroup,
  onAddCustomGroup,
  onAddEnabledSite,
  onRemoveEnabledSite
}) => {
  const [showAddGroup, setShowAddGroup] = useState<boolean>(false);
  const [newGroupName, setNewGroupName] = useState<string>('');
  const [newSite, setNewSite] = useState<string>('');

  const handleAddCustomGroup = () => {
    if (newGroupName && !siteGroups[newGroupName]) {
      onAddCustomGroup(newGroupName);
      setNewGroupName('');
      setShowAddGroup(false);
    }
  };

  const handleAddEnabledSite = () => {
    if (newSite) {
      onAddEnabledSite(newSite);
      setNewSite('');
    }
  };

  return (
    <div className="space-y-3 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-700">Site Control</h2>
        <div className="flex space-x-1 bg-slate-100 rounded-xl p-1">
          <button 
            onClick={() => onBlockerModeChange('blocker')}
            className={`px-2 py-1 text-xs font-medium rounded-lg transition-all ${
              blockerMode === 'blocker' 
                ? 'bg-red-700 text-white shadow-md' 
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Block Sites
          </button>
          <button 
            onClick={() => onBlockerModeChange('enabler')}
            className={`px-2 py-1 text-xs font-medium rounded-lg transition-all ${
              blockerMode === 'enabler' 
                ? 'bg-green-700 text-white shadow-md' 
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Allow Only
          </button>
        </div>
      </div>

      {blockerMode === 'blocker' ? (
        <div className="flex-1 flex flex-col">
          <div className="flex-1 mb-3">
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
              {Object.entries(siteGroups).map(([groupName, group]: [string, SiteGroup]) => {
                const visibleSites = group.sites.slice(0, 2);
                const remainingSites = group.sites.length - 2;
                
                return (
                  <div key={groupName} className={`bg-white p-2 border rounded-2xl shadow-sm transition-all duration-200 ${
                    group.enabled 
                      ? 'border-indigo-300 bg-indigo-50' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className={`font-medium text-xs ${
                        group.enabled ? 'text-indigo-800' : 'text-slate-700'
                      }`}>
                        {groupName}
                      </h3>
                      <button
                        onClick={() => onToggleSiteGroup(groupName)}
                        className={`relative inline-flex h-3 w-6 items-center rounded-full transition-colors ${
                          group.enabled 
                            ? 'bg-indigo-600' 
                            : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-2 w-2 transform rounded-full bg-white transition-transform ${
                            group.enabled ? 'translate-x-3' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                    
                    <div className="space-y-1 mb-1">
                      {visibleSites.map((site: string, index: number) => (
                        <div key={index} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-1 py-0.5">
                          <span className={`truncate text-xs ${
                            group.enabled ? 'text-indigo-700' : 'text-slate-600'
                          }`}>
                            {site}
                          </span>
                          <button 
                            onClick={() => onRemoveSiteFromGroup(groupName, group.sites.indexOf(site))}
                            className="text-red-500 hover:text-red-700 ml-1 flex-shrink-0 p-0.5 rounded hover:bg-red-100"
                            aria-label={`Remove ${site} from ${groupName} group`}
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                      
                      {remainingSites > 0 && (
                        <div className={`text-xs px-1 py-0.5 rounded-lg ${
                          group.enabled ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          +{remainingSites} more
                        </div>
                      )}
                    </div>
                    
                    <input 
                      type="text"
                      placeholder="Add..."
                      className="w-full px-1 py-0.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && e.currentTarget.value) {
                          onAddSiteToGroup(groupName, e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                    
                    {group.enabled && (
                      <div className="mt-0.5 flex items-center space-x-1">
                        <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>
                        <span className="text-xs text-indigo-700 font-medium">ACTIVE</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {showAddGroup && (
            <div className="bg-slate-50 p-3 border border-slate-200 rounded-2xl mb-2">
              <div className="flex items-center space-x-2">
                <input 
                  type="text"
                  placeholder="New group name"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="flex-1 px-2 py-1 text-sm border border-slate-300 rounded-lg"
                />
                <button 
                  onClick={handleAddCustomGroup}
                  className="bg-indigo-600 text-white px-3 py-1 hover:bg-indigo-700 text-sm rounded-lg"
                >
                  Add
                </button>
                <button 
                  onClick={() => setShowAddGroup(false)}
                  className="text-slate-500 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200"
                  aria-label="Cancel adding group"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          <button 
            onClick={() => setShowAddGroup(true)}
            className="w-full bg-slate-100 border-2 border-dashed border-slate-300 rounded-2xl p-2 text-slate-600 hover:bg-slate-200 hover:border-slate-400 transition-colors text-sm mt-auto"
          >
            <Plus size={16} className="mx-auto mb-1" />
            Add Custom Group
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <input 
              type="text"
              placeholder="Add allowed site"
              value={newSite}
              onChange={(e) => setNewSite(e.target.value)}
              className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
            />
            <button 
              onClick={handleAddEnabledSite}
              className="bg-indigo-600 text-white px-2 py-1 rounded-lg hover:bg-indigo-700 transition-colors text-xs"
              aria-label="Add allowed site"
            >
              <Plus size={12} />
            </button>
          </div>

          <div className="bg-white p-2 border border-slate-200 rounded-2xl shadow-sm flex-1 overflow-hidden">
            <h3 className="font-medium text-slate-700 mb-1 text-xs">Allowed Sites ({enabledSites.length})</h3>
            <div className="space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
              {enabledSites.map((site: string, index: number) => (
                <div key={index} className="flex items-center justify-between p-1 bg-indigo-50 rounded-lg">
                  <span className="text-xs text-slate-600">{site}</span>
                  <button 
                    onClick={() => onRemoveEnabledSite(index)}
                    className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-100"
                    aria-label={`Remove ${site} from allowed sites`}
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SiteBlockerPanel; 