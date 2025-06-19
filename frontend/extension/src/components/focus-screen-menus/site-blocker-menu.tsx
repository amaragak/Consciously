import React, { useState } from 'react';
import { Pencil, Trash, Plus, X, Shield } from 'lucide-react';

interface SiteBlockerMenuProps {
  isOpen: boolean
  onClose: () => void
  blockedGroups?: any[]
  onToggleBlockedGroup?: (id: string) => void
  showAddGroupPopup?: boolean
  onShowAddGroupPopup?: (show: boolean) => void
  newGroupName?: string
  onSetNewGroupName?: (name: string) => void
  newGroupUrls?: string[]
  onAddUrlField?: () => void
  onUpdateUrlField?: (index: number, value: string) => void
  onRemoveUrlField?: (index: number) => void
  onSaveBlockedGroup?: () => void
}

const siteGroups = [
  {
    name: 'Social Media',
    active: true,
    sites: [
      'facebook.com',
      'instagram.com',
      'twitter.com',
      'x.com',
      'tiktok.com',
      'linkedin.com',
      'reddit.com',
      'snapchat.com',
      'pinterest.com',
      'threads.net'
    ]
  },
  {
    name: 'Video Streaming',
    active: false,
    sites: [
      'youtube.com', 'netflix.com', 'primevideo.com', 'hulu.com', 'disneyplus.com', 'hotstar.com', 'vimeo.com', 'dailymotion.com'
    ]
  },
  {
    name: 'News',
    active: false,
    sites: [
      'cnn.com', 'bbc.com', 'nytimes.com', 'theguardian.com', 'washingtonpost.com', 'buzzfeed.com', 'medium.com', 'politico.com', 'vice.com'
    ]
  },
  {
    name: 'Shopping',
    active: false,
    sites: [
      'amazon.com', 'ebay.com', 'aliexpress.com', 'flipkart.com', 'etsy.com', 'shein.com', 'walmart.com', 'target.com'
    ]
  },
  {
    name: 'Forums & Chat',
    active: false,
    sites: [
      'discord.com', 'quora.com', 'stackoverflow.com', 'telegram.org', 'slack.com', 'reddit.com'
    ]
  }
];

export default function SiteBlockerMenu({ isOpen, onClose }: SiteBlockerMenuProps) {
  const [activeTab, setActiveTab] = useState('blocker');
  const [whitelist, setWhitelist] = useState(['mail.com']);
  const [editGroup, setEditGroup] = useState<typeof siteGroups[0] | null>(null);
  const [groups, setGroups] = useState(siteGroups);
  const [newSite, setNewSite] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const [isActivated, setIsActivated] = useState(true);
  const [activeMode, setActiveMode] = useState('blocker'); // 'blocker' or 'enabler'

  if (!isOpen) return null;

  const toggleGroup = (index: number) => {
    const newGroups = [...groups];
    newGroups[index].active = !newGroups[index].active;
    setGroups(newGroups);
  };

  const addSiteToWhitelist = () => {
    if (newSite.trim()) {
      setWhitelist([...whitelist, newSite.trim()]);
      setNewSite('');
      setShowAddInput(false);
    }
  };

  const removeSiteFromWhitelist = (index: number) => {
    setWhitelist(whitelist.filter((_, i) => i !== index));
  };

  const handleActivationToggle = () => {
    if (activeTab === 'blocker') {
      if (activeMode === 'blocker' && isActivated) {
        // Turn off site blocker
        setIsActivated(false);
      } else {
        // Turn on site blocker
        setIsActivated(true);
        setActiveMode('blocker');
      }
    } else if (activeTab === 'enabler') {
      if (activeMode === 'enabler' && isActivated) {
        // Turn off site enabler
        setIsActivated(false);
      } else {
        // Turn on site enabler
        setIsActivated(true);
        setActiveMode('enabler');
      }
    }
  };

  return (
    <div className="fixed top-20 left-6 w-80 bg-white rounded-3xl shadow-2xl p-5 z-40 mx-auto font-['Poppins',sans-serif]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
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
          <h1 className="text-xl font-bold text-gray-900">Site Blocker</h1>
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
            {isActivated && activeMode === 'blocker' && (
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
            {isActivated && activeMode === 'enabler' && (
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            )}
          </div>
        </button>
      </div>

      {activeTab === 'blocker' && !editGroup && (
        <div>
          {/* Blocked Groups Header */}
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-semibold text-gray-500 tracking-wider uppercase">BLOCKED GROUPS</h3>
            <Plus className="w-3.5 h-3.5 text-gray-400 cursor-pointer hover:text-gray-600" />
          </div>

          {/* Groups List */}
          <div className="space-y-3">
            {groups.map((group, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">{group.name}</span>
                <div className="flex items-center gap-2">
                  {/* Toggle Switch */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={group.active} 
                      onChange={() => toggleGroup(i)}
                      className="sr-only peer" 
                    />
                    <div className={`w-10 h-5 rounded-full peer transition-colors ${
                      group.active ? 'bg-blue-500' : 'bg-gray-300'
                    }`}></div>
                    <div className={`absolute w-4 h-4 bg-white rounded-full left-0.5 top-0.5 transition-transform ${
                      group.active ? 'translate-x-5' : ''
                    }`}></div>
                  </label>
                  {/* Edit Button */}
                  <button 
                    onClick={() => setEditGroup(group)} 
                    className="bg-gray-100 p-1 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    <Pencil className="w-3 h-3 text-gray-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'blocker' && editGroup && (
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-bold text-gray-900">Edit {editGroup.name}</h3>
            <X className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" onClick={() => setEditGroup(null)} />
          </div>
          <div className="space-y-2">
            {/* Scrollable container for sites */}
            <div className="max-h-40 overflow-y-auto scrollbar-hide space-y-2">
              {editGroup.sites.map((site, idx) => (
                <div key={idx} className="flex items-center justify-between bg-gray-50 px-2.5 py-1.5 rounded-md hover:bg-gray-100 transition-colors">
                  <span className="text-xs text-gray-800">{site}</span>
                  <Trash className="w-3 h-3 text-gray-400 cursor-pointer hover:text-red-500 transition-colors" />
                </div>
              ))}
            </div>
            <button className="flex items-center gap-2 text-xs text-blue-500 mt-2 hover:text-blue-600 transition-colors">
              <Plus className="w-3 h-3" />
              Add a site
            </button>
          </div>
        </div>
      )}

      {activeTab === 'enabler' && (
        <div>
          <div className="space-y-2">
            {whitelist.map((site, idx) => (
              <div key={idx} className="flex justify-between items-center bg-gray-50 px-2.5 py-1.5 rounded-md hover:bg-gray-100 transition-colors">
                <span className="text-xs font-medium text-gray-800">{site}</span>
                <Trash 
                  className="w-3 h-3 text-gray-400 cursor-pointer hover:text-red-500 transition-colors" 
                  onClick={() => removeSiteFromWhitelist(idx)}
                />
              </div>
            ))}
            
            {/* Add site input or button */}
            {showAddInput ? (
              <div className="flex gap-1.5 mt-2">
                <input
                  type="text"
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value)}
                  placeholder="Enter site URL"
                  className="flex-1 px-2 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && addSiteToWhitelist()}
                  autoFocus
                />
                <button
                  onClick={addSiteToWhitelist}
                  className="px-2 py-1.5 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddInput(false);
                    setNewSite('');
                  }}
                  className="px-2 py-1.5 bg-gray-300 text-gray-700 text-xs rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button 
                className="flex items-center gap-2 text-xs text-blue-500 mt-2 hover:text-blue-600 transition-colors"
                onClick={() => setShowAddInput(true)}
              >
                <Plus className="w-3 h-3" />
                Add a site
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Activate Toggle */}
      <div className="mt-5 pt-3 border-t border-gray-200 flex justify-between items-center">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-900">
            {activeTab === 'blocker' 
              ? (isActivated && activeMode === 'blocker' ? 'Site Blocker Active' : 'Site Blocker Inactive')
              : (isActivated && activeMode === 'enabler' ? 'Site Enabler Active' : 'Site Enabler Inactive')
            }
          </span>
          <span className="text-xs text-gray-500">
            {activeTab === 'blocker' ? 'Block selected sites' : 'Allow only listed sites'}
          </span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input 
            type="checkbox" 
            checked={isActivated && activeMode === activeTab}
            onChange={handleActivationToggle}
            className="sr-only peer" 
          />
          <div className={`w-10 h-5 rounded-full peer transition-colors ${
            isActivated && activeMode === activeTab ? 'bg-blue-500' : 'bg-gray-300'
          }`}></div>
          <div className={`absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
            isActivated && activeMode === activeTab ? 'translate-x-5' : ''
          }`}></div>
        </label>
      </div>
    </div>
  );
}
