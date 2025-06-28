// Web-compatible storage utility to replace Chrome storage APIs

export const webStorage = {
  // Get item from localStorage
  get: (key: string): Promise<any> => {
    return new Promise((resolve) => {
      try {
        const value = localStorage.getItem(key);
        resolve(value ? JSON.parse(value) : null);
      } catch (error) {
        console.error('Error reading from localStorage:', error);
        resolve(null);
      }
    });
  },

  // Set item in localStorage
  set: (key: string, value: any): Promise<void> => {
    return new Promise((resolve) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        resolve();
      } catch (error) {
        console.error('Error writing to localStorage:', error);
        resolve();
      }
    });
  },

  // Remove item from localStorage
  remove: (key: string): Promise<void> => {
    return new Promise((resolve) => {
      try {
        localStorage.removeItem(key);
        resolve();
      } catch (error) {
        console.error('Error removing from localStorage:', error);
        resolve();
      }
    });
  },

  // Get multiple items
  getMultiple: (keys: string[]): Promise<Record<string, any>> => {
    return new Promise((resolve) => {
      try {
        const result: Record<string, any> = {};
        keys.forEach(key => {
          const value = localStorage.getItem(key);
          result[key] = value ? JSON.parse(value) : null;
        });
        resolve(result);
      } catch (error) {
        console.error('Error reading multiple items from localStorage:', error);
        resolve({});
      }
    });
  },

  // Set multiple items
  setMultiple: (items: Record<string, any>): Promise<void> => {
    return new Promise((resolve) => {
      try {
        Object.entries(items).forEach(([key, value]) => {
          localStorage.setItem(key, JSON.stringify(value));
        });
        resolve();
      } catch (error) {
        console.error('Error writing multiple items to localStorage:', error);
        resolve();
      }
    });
  }
};

// Check if running in browser environment
export const isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

// Fallback for non-browser environments
export const getStorage = () => {
  if (isBrowser) {
    return webStorage;
  }
  
  // Return mock storage for non-browser environments
  return {
    get: () => Promise.resolve(null),
    set: () => Promise.resolve(),
    remove: () => Promise.resolve(),
    getMultiple: () => Promise.resolve({}),
    setMultiple: () => Promise.resolve()
  };
}; 