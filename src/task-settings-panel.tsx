import React, { useState } from 'react';
import { Plus, List, Calendar, Settings, CheckCircle, X } from 'lucide-react';

const TaskSettingsPanel = () => {
  const [activeView, setActiveView] = useState('settings');
  const [stayOpen, setStayOpen] = useState(true);
  const [topTaskCenter, setTopTaskCenter] = useState(true);
  const [labels, setLabels] = useState([
    { id: 1, name: 'creative', color: 'bg-purple-100' },
    { id: 2, name: 'break', color: 'bg-teal-100' },
    { id: 3, name: 'growth', color: 'bg-blue-100' }
  ]);
  const [statusFields, setStatusFields] = useState([
    { id: 1, name: 'To do', color: 'bg-yellow-50' },
    { id: 2, name: 'In Progress', color: 'bg-yellow-100' },
    { id: 3, name: 'Waiting', color: 'bg-orange-100' }
  ]);
  const [showLabelPopover, setShowLabelPopover] = useState(false);
  const [showStatusPopover, setShowStatusPopover] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [newStatusName, setNewStatusName] = useState('');
  const [selectedLabelColor, setSelectedLabelColor] = useState('bg-purple-100');
  const [selectedStatusColor, setSelectedStatusColor] = useState('bg-gray-100');

  const colorOptions = [
    'bg-purple-100',
    'bg-teal-100',
    'bg-blue-100',
    'bg-pink-100',
    'bg-yellow-100',
    'bg-green-100',
    'bg-orange-100',
    'bg-indigo-100'
  ];

  const addLabel = () => {
    if (newLabelName.trim()) {
      setLabels([...labels, {
        id: Date.now(),
        name: newLabelName,
        color: selectedLabelColor
      }]);
      setNewLabelName('');
      setShowLabelPopover(false);
    }
  };

  const addStatus = () => {
    if (newStatusName.trim()) {
      setStatusFields([...statusFields, {
        id: Date.now(),
        name: newStatusName,
        color: selectedStatusColor
      }]);
      setNewStatusName('');
      setShowStatusPopover(false);
    }
  };

  const removeLabel = (id) => {
    setLabels(labels.filter(label => label.id !== id));
  };

  const removeStatus = (id) => {
    setStatusFields(statusFields.filter(status => status.id !== id));
  };

  return (
    <div className="flex h-[500px] w-[400px] bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Vertical Navigation */}
      <div className="w-16 bg-gray-50 flex flex-col items-center py-6 gap-5">
        <button
          onClick={() => setActiveView('tasks')}
          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
            activeView === 'tasks' ? 'text-teal-600' : 'text-teal-600'
          }`}
        >
          <List className="w-6 h-6" />
        </button>
        
        <button
          onClick={() => setActiveView('daily')}
          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
            activeView === 'daily' ? 'bg-teal-600 text-white' : 'text-teal-600'
          }`}
        >
          <CheckCircle className="w-6 h-6" />
        </button>
        
        <div className="flex-1" />
        
        <button
          onClick={() => setActiveView('settings')}
          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
            activeView === 'settings' ? 'bg-teal-600 text-white' : 'text-teal-600'
          }`}
        >
          <Settings className="w-6 h-6" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto px-6 py-6">
          {activeView === 'settings' && (
            <>
              {/* Header */}
              <h2 className="text-2xl font-medium text-gray-900 mb-8">Task Settings</h2>

              {/* Global Toggles */}
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => setStayOpen(!stayOpen)}
                    className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                      stayOpen ? 'bg-teal-500' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
                        stayOpen ? 'translate-x-6' : 'translate-x-1.5'
                      }`}
                    />
                  </button>
                  <div>
                    <p className="text-base font-medium text-gray-900">Stay Open</p>
                    <p className="text-sm text-gray-600">Keep task panel open across tabs</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <button
                    onClick={() => setTopTaskCenter(!topTaskCenter)}
                    className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                      topTaskCenter ? 'bg-teal-500' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
                        topTaskCenter ? 'translate-x-6' : 'translate-x-1.5'
                      }`}
                    />
                  </button>
                  <div>
                    <p className="text-base font-medium text-gray-900">Top Task in Center</p>
                    <p className="text-sm text-gray-600">Pin your first task to the center</p>
                  </div>
                </div>
              </div>

              {/* Labels Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Labels</h3>
                  <div className="relative">
                    <button
                      onClick={() => setShowLabelPopover(!showLabelPopover)}
                      className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-base">Add Label</span>
                    </button>
                    
                    {/* Label Popover */}
                    {showLabelPopover && (
                      <div className="absolute right-0 top-8 w-56 bg-white rounded-lg shadow-xl p-4 z-10 border border-gray-100">
                        <input
                          type="text"
                          placeholder="Label name"
                          value={newLabelName}
                          onChange={(e) => setNewLabelName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
                        />
                        <div className="grid grid-cols-4 gap-2 mb-3">
                          {colorOptions.map((color) => (
                            <button
                              key={color}
                              onClick={() => setSelectedLabelColor(color)}
                              className={`w-full h-7 rounded-md ${color} ${
                                selectedLabelColor === color ? 'ring-2 ring-teal-500 ring-offset-2' : ''
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={addLabel}
                            className="flex-1 bg-teal-500 text-white px-3 py-2 rounded-md text-sm hover:bg-teal-600 transition-colors"
                          >
                            Add
                          </button>
                          <button
                            onClick={() => setShowLabelPopover(false)}
                            className="flex-1 bg-gray-100 text-gray-600 px-3 py-2 rounded-md text-sm hover:bg-gray-200 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {labels.map((label) => (
                    <span
                      key={label.id}
                      className={`group relative px-4 py-1.5 rounded-full text-base font-medium ${label.color} text-gray-700 transition-all hover:scale-105`}
                    >
                      {label.name}
                      <button
                        onClick={() => removeLabel(label.id)}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full items-center justify-center hidden group-hover:flex"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                
                <p className="text-sm text-gray-600">
                  Organize tasks by theme – like #creative
                </p>
              </div>

              {/* Priority Labels */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Priority Labels</h3>
                <div className="flex gap-3">
                  <span className="flex items-center gap-2 text-base font-medium text-red-600">
                    <span>!</span>
                    High
                  </span>
                  <span className="flex items-center gap-2 text-base font-medium text-yellow-600">
                    <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>
                    Medium
                  </span>
                  <span className="flex items-center gap-2 text-base font-medium text-green-600">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
                    Low
                  </span>
                </div>
              </div>

              {/* Status Fields */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Status Fields</h3>
                  <div className="relative">
                    <button
                      onClick={() => setShowStatusPopover(!showStatusPopover)}
                      className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-base">Add Status</span>
                    </button>
                    
                    {/* Status Popover */}
                    {showStatusPopover && (
                      <div className="absolute right-0 top-8 w-56 bg-white rounded-lg shadow-xl p-4 z-10 border border-gray-100">
                        <input
                          type="text"
                          placeholder="Status name"
                          value={newStatusName}
                          onChange={(e) => setNewStatusName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
                        />
                        <div className="grid grid-cols-4 gap-2 mb-3">
                          {colorOptions.map((color) => (
                            <button
                              key={color}
                              onClick={() => setSelectedStatusColor(color)}
                              className={`w-full h-7 rounded-md ${color} ${
                                selectedStatusColor === color ? 'ring-2 ring-teal-500 ring-offset-2' : ''
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={addStatus}
                            className="flex-1 bg-teal-500 text-white px-3 py-2 rounded-md text-sm hover:bg-teal-600 transition-colors"
                          >
                            Add
                          </button>
                          <button
                            onClick={() => setShowStatusPopover(false)}
                            className="flex-1 bg-gray-100 text-gray-600 px-3 py-2 rounded-md text-sm hover:bg-gray-200 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {statusFields.map((status) => (
                    <span
                      key={status.id}
                      className={`group relative px-4 py-1.5 ${status.color} text-gray-700 rounded-full text-base font-medium transition-all hover:scale-105`}
                    >
                      {status.name}
                      <button
                        onClick={() => removeStatus(status.id)}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full items-center justify-center hidden group-hover:flex"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeView === 'tasks' && (
            <div className="text-center py-12">
              <List className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-base">Tasks view coming soon</p>
            </div>
          )}

          {activeView === 'daily' && (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-base">Daily log coming soon</p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        /* Custom scrollbar styles */
        div::-webkit-scrollbar {
          width: 6px;
        }
        
        div::-webkit-scrollbar-track {
          background: #F3F4F6;
          border-radius: 3px;
        }
        
        div::-webkit-scrollbar-thumb {
          background: #D1D5DB;
          border-radius: 3px;
        }
        
        div::-webkit-scrollbar-thumb:hover {
          background: #9CA3AF;
        }
      `}</style>
    </div>
  );
};

export default TaskSettingsPanel;
