import React, { useState, useEffect } from 'react';
import { Pencil, Trash, Plus, X, Shield } from 'lucide-react';
import { useSiteBlocker } from '../../hooks/useSiteBlocker';

interface SiteBlockerMenuProps {
  isOpen: boolean
  onClose: () => void
}

export default function SiteBlockerMenu({ isOpen, onClose }: SiteBlockerMenuProps) {
  const siteBlocker = useSiteBlocker();
  const [activeTab, setActiveTab] = useState('blocker');
  const [newSite, setNewSite] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  // Apply blocking rules to existing tabs when menu opens
  useEffect(() => {
    if (isOpen) {
      console.log('Site Blocker menu opened - applying rules to existing tabs');
      
      // Notify all existing tabs about current blocking rules
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({}, (tabs) => {
          tabs.forEach(tab => {
            if (tab.id && tab.url && !tab.url.startsWith('chrome://')) {
              chrome.tabs.sendMessage(tab.id, {
                action: 'updateBlockingRules',
                siteGroups: siteBlocker.siteGroups,
                blockerMode: siteBlocker.blockerMode,
                enabledSites: siteBlocker.enabledSites
              }).catch(() => {
                // Ignore errors for tabs that don't have content script
              });
            }
          });
        });
      }
    }
  }, [isOpen, siteBlocker.siteGroups, siteBlocker.blockerMode, siteBlocker.enabledSites]);

  if (!isOpen) return null;

  const addSiteToWhitelist = () => {
    if (newSite.trim()) {
      siteBlocker.addEnabledSite(newSite.trim());
      setNewSite('');
      setShowAddInput(false);
    }
  };

  const removeSiteFromWhitelist = (index: number) => {
    siteBlocker.removeEnabledSite(index);
  };

  const handleActivationToggle = () => {
    if (activeTab === 'blocker') {
      siteBlocker.handleBlockerModeChange(siteBlocker.blockerMode === 'blocker' ? 'blocker' : 'blocker');
    } else if (activeTab === 'enabler') {
      siteBlocker.handleBlockerModeChange('enabler');
    }
  };

  return (
    <div className="fixed top-20 left-6 w-80 bg-white rounded-3xl shadow-2xl p-5 z-40 mx-auto">
      <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-gray-700" />
          <h1 className="text-xl font-bold text-gray-900">Site Control</h1>
        </div>
        <X className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" onClick={onClose} />
      </div>

      {/* Tab Navigation */}
      <div className="flex w-full mb-5">
        <button 
          onClick={() => setActiveTab('blocker')} 
          className={`flex-1 text-base font-semibold pb-2 relative ${
            activeTab === 'blocker' 
              ? 'text-gray-900 border-b-2 border-gray-900' 
              : 'text-gray-400'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            Site Blocker
            {siteBlocker.blockerMode === 'blocker' && (
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            )}
          </div>
        </button>
        <button 
          onClick={() => setActiveTab('enabler')} 
          className={`flex-1 text-base font-semibold pb-2 relative ${
            activeTab === 'enabler' 
              ? 'text-gray-900 border-b-2 border-gray-900' 
              : 'text-gray-400'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            Site Enabler
            {siteBlocker.blockerMode === 'enabler' && (
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            )}
          </div>
        </button>
      </div>

      {activeTab === 'blocker' && (
        <div>
          {/* Mode Toggle */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-medium text-gray-700">Block Mode</span>
            <button
              onClick={() => siteBlocker.handleBlockerModeChange('blocker')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                siteBlocker.blockerMode === 'blocker'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {siteBlocker.blockerMode === 'blocker' ? 'Active' : 'Inactive'}
            </button>
          </div>

          {/* Blocked Groups Header */}
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-semibold text-gray-500 tracking-wider uppercase">BLOCKED GROUPS</h3>
            <Plus className="w-3.5 h-3.5 text-gray-400 cursor-pointer hover:text-gray-600" />
          </div>

          {/* Groups List */}
          <div className="space-y-3 max-h-60 overflow-y-auto scrollbar-hide">
            {Object.entries(siteBlocker.siteGroups).map(([groupName, group]) => (
              <div key={groupName} className={`p-3 border rounded-2xl shadow-sm transition-all duration-200 ${
                group.enabled 
                  ? 'border-indigo-300 bg-indigo-50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className={`font-medium text-sm ${
                    group.enabled ? 'text-indigo-800' : 'text-slate-700'
                  }`}>
                    {groupName}
                  </h3>
                  <button
                    onClick={() => siteBlocker.toggleSiteGroup(groupName)}
                    className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                      group.enabled 
                        ? 'bg-indigo-600' 
                        : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        group.enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
                
                <div className="space-y-1 mb-2">
                  {group.sites.slice(0, 3).map((site: string, index: number) => (
                    <div key={index} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-2 py-1">
                      <span className={`truncate text-xs ${
                        group.enabled ? 'text-indigo-700' : 'text-slate-600'
                      }`}>
                        {site}
                      </span>
                      <button 
                        onClick={() => siteBlocker.removeSiteFromGroup(groupName, group.sites.indexOf(site))}
                        className="text-red-500 hover:text-red-700 ml-1 flex-shrink-0 p-0.5 rounded hover:bg-red-100"
                        aria-label={`Remove ${site} from ${groupName} group`}
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                  
                  {group.sites.length > 3 && (
                    <div className={`text-xs px-2 py-1 rounded-lg ${
                      group.enabled ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      +{group.sites.length - 3} more
                    </div>
                  )}
                </div>
                
                <input 
                  type="text"
                  placeholder="Add site..."
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value) {
                      siteBlocker.addSiteToGroup(groupName, e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
                
                {group.enabled && (
                  <div className="mt-1 flex items-center space-x-1">
                    <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-indigo-700 font-medium">ACTIVE</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'enabler' && (
        <div>
          {/* Mode Toggle */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-medium text-gray-700">Allow-Only Mode</span>
            <button
              onClick={() => siteBlocker.handleBlockerModeChange('enabler')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                siteBlocker.blockerMode === 'enabler'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {siteBlocker.blockerMode === 'enabler' ? 'Active' : 'Inactive'}
            </button>
          </div>

          {/* Allowed Sites */}
          <div className="mb-3">
            <h3 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-3">ALLOWED SITES</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-hide">
              {siteBlocker.enabledSites.map((site, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                  <span className="text-sm text-green-800">{site}</span>
                  <button
                    onClick={() => removeSiteFromWhitelist(index)}
                    className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-100"
                  >
                    <Trash size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Add Site Input */}
          <div className="mt-4">
            {showAddInput ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value)}
                  placeholder="Enter site domain..."
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && addSiteToWhitelist()}
                  autoFocus
                />
                <button
                  onClick={addSiteToWhitelist}
                  className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                >
                  Add
                </button>
                <button
                  onClick={() => setShowAddInput(false)}
                  className="px-3 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 text-sm"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddInput(true)}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors"
              >
                + Add Allowed Site
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
