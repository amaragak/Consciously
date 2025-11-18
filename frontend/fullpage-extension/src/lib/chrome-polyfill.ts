/**
 * Chrome Extension API Polyfill for Development
 * Provides mock implementations of Chrome APIs when running in browser (non-extension) mode
 */

// Check if we're in a browser environment (not extension)
// We need polyfill if:
// 1. We're in a browser (window exists)
// 2. AND (chrome doesn't exist OR chrome.runtime doesn't exist OR chrome.runtime.id doesn't exist)
const isBrowser = typeof window !== 'undefined';
const needsPolyfill = isBrowser && (
  typeof (window as any).chrome === 'undefined' || 
  !(window as any).chrome.runtime || 
  !(window as any).chrome.runtime.id
);

// Mock storage using localStorage
const mockStorage = {
  local: {
    _data: {} as Record<string, any>,
    _listeners: [] as Array<(changes: { [key: string]: chrome.storage.StorageChange }) => void>,
    
    get(keys?: string | string[] | object | null, callback?: (items: { [key: string]: any }) => void) {
      const result: { [key: string]: any } = {};
      
      // Load from localStorage
      try {
        const stored = localStorage.getItem('chrome_storage_local');
        if (stored) {
          this._data = JSON.parse(stored);
        }
      } catch (e) {
        console.warn('Failed to load from localStorage', e);
      }
      
      if (!keys) {
        // Return all
        Object.assign(result, this._data);
      } else if (typeof keys === 'string') {
        // Single key
        result[keys] = this._data[keys];
      } else if (Array.isArray(keys)) {
        // Multiple keys
        keys.forEach(key => {
          result[key] = this._data[key];
        });
      } else if (typeof keys === 'object') {
        // Object with default values
        Object.keys(keys).forEach(key => {
          result[key] = this._data[key] !== undefined ? this._data[key] : (keys as any)[key];
        });
      }
      
      if (callback) {
        callback(result);
      }
      return Promise.resolve(result);
    },
    
    set(items: object, callback?: () => void) {
      Object.assign(this._data, items);
      
      // Save to localStorage
      try {
        localStorage.setItem('chrome_storage_local', JSON.stringify(this._data));
      } catch (e) {
        console.warn('Failed to save to localStorage', e);
      }
      
      // Notify listeners
      const changes: { [key: string]: chrome.storage.StorageChange } = {};
      Object.keys(items).forEach(key => {
        changes[key] = {
          oldValue: this._data[key],
          newValue: (items as any)[key]
        };
      });
      
      this._listeners.forEach(listener => {
        try {
          listener(changes);
        } catch (e) {
          console.error('Error in storage listener', e);
        }
      });
      
      if (callback) {
        callback();
      }
      return Promise.resolve();
    },
    
    remove(keys: string | string[], callback?: () => void) {
      const keysArray = Array.isArray(keys) ? keys : [keys];
      keysArray.forEach(key => {
        delete this._data[key];
      });
      
      // Save to localStorage
      try {
        localStorage.setItem('chrome_storage_local', JSON.stringify(this._data));
      } catch (e) {
        console.warn('Failed to save to localStorage', e);
      }
      
      if (callback) {
        callback();
      }
      return Promise.resolve();
    },
    
    clear(callback?: () => void) {
      this._data = {};
      try {
        localStorage.removeItem('chrome_storage_local');
      } catch (e) {
        console.warn('Failed to clear localStorage', e);
      }
      
      if (callback) {
        callback();
      }
      return Promise.resolve();
    }
  },
  
  sync: {
    _data: {} as Record<string, any>,
    _listeners: [] as Array<(changes: { [key: string]: chrome.storage.StorageChange }) => void>,
    
    get(keys?: string | string[] | object | null, callback?: (items: { [key: string]: any }) => void) {
      const result: { [key: string]: any } = {};
      
      // Load from localStorage
      try {
        const stored = localStorage.getItem('chrome_storage_sync');
        if (stored) {
          this._data = JSON.parse(stored);
        }
      } catch (e) {
        console.warn('Failed to load from localStorage', e);
      }
      
      if (!keys) {
        Object.assign(result, this._data);
      } else if (typeof keys === 'string') {
        result[keys] = this._data[keys];
      } else if (Array.isArray(keys)) {
        keys.forEach(key => {
          result[key] = this._data[key];
        });
      } else if (typeof keys === 'object') {
        Object.keys(keys).forEach(key => {
          result[key] = this._data[key] !== undefined ? this._data[key] : (keys as any)[key];
        });
      }
      
      if (callback) {
        callback(result);
      }
      return Promise.resolve(result);
    },
    
    set(items: object, callback?: () => void) {
      Object.assign(this._data, items);
      
      try {
        localStorage.setItem('chrome_storage_sync', JSON.stringify(this._data));
      } catch (e) {
        console.warn('Failed to save to localStorage', e);
      }
      
      const changes: { [key: string]: chrome.storage.StorageChange } = {};
      Object.keys(items).forEach(key => {
        changes[key] = {
          oldValue: this._data[key],
          newValue: (items as any)[key]
        };
      });
      
      this._listeners.forEach(listener => {
        try {
          listener(changes);
        } catch (e) {
          console.error('Error in storage listener', e);
        }
      });
      
      if (callback) {
        callback();
      }
      return Promise.resolve();
    },
    
    remove(keys: string | string[], callback?: () => void) {
      const keysArray = Array.isArray(keys) ? keys : [keys];
      keysArray.forEach(key => {
        delete this._data[key];
      });
      
      try {
        localStorage.setItem('chrome_storage_sync', JSON.stringify(this._data));
      } catch (e) {
        console.warn('Failed to save to localStorage', e);
      }
      
      if (callback) {
        callback();
      }
      return Promise.resolve();
    },
    
    clear(callback?: () => void) {
      this._data = {};
      try {
        localStorage.removeItem('chrome_storage_sync');
      } catch (e) {
        console.warn('Failed to clear localStorage', e);
      }
      
      if (callback) {
        callback();
      }
      return Promise.resolve();
    }
  },
  
  onChanged: {
    _listeners: [] as Array<(changes: { [key: string]: chrome.storage.StorageChange }) => void>,
    
    addListener(callback: (changes: { [key: string]: chrome.storage.StorageChange }) => void) {
      mockStorage.local._listeners.push(callback);
      mockStorage.sync._listeners.push(callback);
      this._listeners.push(callback);
    },
    
    removeListener(callback: (changes: { [key: string]: chrome.storage.StorageChange }) => void) {
      const index = this._listeners.indexOf(callback);
      if (index > -1) {
        this._listeners.splice(index, 1);
        mockStorage.local._listeners.splice(index, 1);
        mockStorage.sync._listeners.splice(index, 1);
      }
    }
  }
};

// Mock runtime
const mockRuntime = {
  id: 'dev-mode-extension-id',
  _messageListeners: [] as Array<(message: any, sender: any, sendResponse: any) => void | boolean>,
  
  getURL(path: string): string {
    return path;
  },
  
  sendMessage(message: any): Promise<any> {
    return new Promise((resolve) => {
      // Try to find a listener that handles this message
      let handled = false;
      
      for (const listener of this._messageListeners) {
        try {
          const result = listener(message, { id: this.id }, (response: any) => {
            if (!handled) {
              handled = true;
              resolve(response || { success: false, error: 'No response' });
            }
          });
          
          if (result === true) {
            // Listener will call sendResponse asynchronously
            handled = true;
            // Give it a moment, then resolve with default
            setTimeout(() => {
              if (!handled) {
                resolve({ success: false, error: 'No response from listener' });
              }
            }, 100);
            return;
          }
        } catch (e) {
          console.error('Error in message listener', e);
        }
      }
      
      // Default response if no listener handles it
      if (!handled) {
        resolve({ success: false, error: 'No listener for message type: ' + (message?.type || message?.action) });
      }
    });
  },
  
  onMessage: {
    addListener(callback: (message: any, sender: any, sendResponse: any) => void | boolean) {
      mockRuntime._messageListeners.push(callback);
    },
    
    removeListener(callback: (message: any, sender: any, sendResponse: any) => void | boolean) {
      const index = mockRuntime._messageListeners.indexOf(callback);
      if (index > -1) {
        mockRuntime._messageListeners.splice(index, 1);
      }
    }
  },
  
  onInstalled: {
    addListener(callback: (details: any) => void) {
      // Mock: call immediately with install reason
      setTimeout(() => {
        callback({ reason: 'install' });
      }, 100);
    },
    removeListener(callback: (details: any) => void) {
      // No-op
    }
  },
  
  onConnect: {
    addListener(callback: (port: any) => void) {
      // No-op for dev mode
    },
    removeListener(callback: (port: any) => void) {
      // No-op
    }
  },
  
  lastError: undefined
};

// Mock tabs API
const mockTabs = {
  query(queryInfo: any, callback: (tabs: any[]) => void) {
    // Return empty array in dev mode
    if (callback) {
      callback([]);
    }
    return Promise.resolve([]);
  },
  
  remove(tabIds: number | number[]) {
    return Promise.resolve();
  }
};

// Initialize polyfill if needed
if (needsPolyfill) {
  console.log('🔧 Development mode: Initializing Chrome API polyfill');
  
  // Create chrome object if it doesn't exist
  if (typeof (window as any).chrome === 'undefined') {
    (window as any).chrome = {} as any;
  }
  
  // Fill in missing APIs (always override in dev mode to ensure polyfill works)
  (window as any).chrome.storage = mockStorage;
  (window as any).chrome.runtime = mockRuntime;
  (window as any).chrome.tabs = mockTabs;
  
  // Ensure runtime.id is set
  if ((window as any).chrome.runtime) {
    (window as any).chrome.runtime.id = 'dev-mode-extension-id';
  }
  
  // Make chrome available globally
  (globalThis as any).chrome = (window as any).chrome;
}

export { isBrowser };

