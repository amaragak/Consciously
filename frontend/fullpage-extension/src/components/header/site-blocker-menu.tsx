import React, { useState, useEffect } from 'react';
import { Pencil, Trash, Plus, X, Shield } from 'lucide-react';
import { useSiteBlocker } from '../../hooks/useSiteBlocker';
import { useLightDarkMode } from '../../context/light-dark-context';
import { useAppSelector } from '../../store/hooks';

export default function SiteBlockerMenu() {
  const siteBlocker = useSiteBlocker();
  const [activeTab, setActiveTab] = useState('blocker');
  const [newSite, setNewSite] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const { textColor, subCardColor, cardColor } = useLightDarkMode();
  const isOpen = useAppSelector(state => state.page.activeMenu === 'site-blocker');

  // Apply blocking rules to existing tabs when menu opens
  useEffect(() => {
    if (isOpen) {
      console.log('Site Blocker menu opened - applying rules to existing tabs');
      
      // Notify all existing tabs about current blocking rules
      if (typeof chrome !== 'undefined' && (chrome as any).tabs) {
        (chrome as any).tabs.query({}, (tabs: any[]) => {
          tabs.forEach((tab: any) => {
            if (tab.id && tab.url && !tab.url.startsWith('chrome://')) {
              (chrome as any).tabs.sendMessage(tab.id, {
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

  const content = (
    <>
      {/* Tab Navigation */}
      <div className="flex w-full mb-5">
        <button 
          onClick={() => setActiveTab('blocker')} 
          className={`flex-1 text-base font-semibold pb-2 relative whitespace-nowrap ${
            activeTab === 'blocker' 
              ? 'border-b-2' 
              : ''
          }`}
          style={{
            color: activeTab === 'blocker' ? textColor : '#9ca3af',
            borderColor: activeTab === 'blocker' ? textColor : 'transparent'
          }}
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
          className={`flex-1 text-base font-semibold pb-2 relative whitespace-nowrap ${
            activeTab === 'enabler' 
              ? 'border-b-2' 
              : ''
          }`}
          style={{
            color: activeTab === 'enabler' ? textColor : '#9ca3af',
            borderColor: activeTab === 'enabler' ? textColor : 'transparent'
          }}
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
            <span className="text-sm font-medium" style={{ color: textColor }}>Block Mode</span>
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
            <h3 className="text-xs font-semibold tracking-wider uppercase" style={{ color: textColor }}>BLOCKED GROUPS</h3>
            <Plus className="w-3.5 h-3.5 cursor-pointer" style={{ color: textColor }} />
          </div>

          {/* Groups List */}
          <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto scrollbar-hide">
            {Object.entries(siteBlocker.siteGroups).map(([groupName, group]) => (
              <div 
                key={groupName} 
                className="p-3 border rounded-2xl shadow-sm transition-all duration-200"
                style={{
                  backgroundColor: cardColor,
                  borderColor: '#e5e7eb'
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-sm" style={{ color: textColor }}>
                    {groupName}
                  </h3>
                  <button
                    onClick={() => siteBlocker.toggleSiteGroup(groupName)}
                    className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                      group.enabled 
                        ? 'bg-red-600' 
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
                    <div 
                      key={index} 
                      className="flex items-center justify-between text-xs rounded-lg px-2 py-1"
                      style={{ backgroundColor: subCardColor }}
                    >
                      <span className="truncate text-xs" style={{ color: textColor }}>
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
                    <div 
                      className="text-xs px-2 py-1 rounded-lg"
                      style={{ 
                        backgroundColor: subCardColor,
                        color: textColor 
                      }}
                    >
                      +{group.sites.length - 3} more
                    </div>
                  )}
                </div>
                
                <input 
                  type="text"
                  placeholder="Add site..."
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const target = e.target as HTMLInputElement;
                      if (target.value.trim()) {
                        siteBlocker.addSiteToGroup(groupName, target.value.trim());
                        target.value = '';
                      }
                    }
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'enabler' && (
        <div>
          {/* Mode Toggle */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-medium" style={{ color: textColor }}>Enable Mode</span>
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

          {/* Enabled Sites */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-semibold tracking-wider uppercase" style={{ color: textColor }}>ENABLED SITES</h3>
              {!showAddInput && (
                <button
                  onClick={() => setShowAddInput(true)}
                  className="text-xs font-medium"
                  style={{ color: textColor }}
                >
                  Add Site
                </button>
              )}
            </div>

            {showAddInput && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value)}
                  placeholder="Enter site URL..."
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addSiteToWhitelist();
                    }
                  }}
                />
                <button
                  onClick={addSiteToWhitelist}
                  className="px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddInput(false);
                    setNewSite('');
                  }}
                  className="px-3 py-2 bg-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}

            <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-hide">
              {siteBlocker.enabledSites.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">No enabled sites</p>
              ) : (
                siteBlocker.enabledSites.map((site, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                    <span className="text-sm text-green-700 truncate">{site}</span>
                    <button
                      onClick={() => removeSiteFromWhitelist(index)}
                      className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0"
                      aria-label={`Remove ${site} from enabled sites`}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );

  return content;
}
