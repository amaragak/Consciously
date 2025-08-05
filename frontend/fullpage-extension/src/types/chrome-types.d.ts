declare namespace chrome {
  namespace storage {
    interface StorageChange {
      oldValue?: any;
      newValue?: any;
    }

    interface StorageArea {
      get(keys?: string | string[] | object | null, callback?: (items: { [key: string]: any }) => void): void;
      set(items: object, callback?: () => void): void;
      remove(keys: string | string[], callback?: () => void): void;
      clear(callback?: () => void): void;
    }

    const sync: StorageArea;
    const local: StorageArea;
    const onChanged: {
      addListener(callback: (changes: { [key: string]: StorageChange }) => void): void;
      removeListener(callback: (changes: { [key: string]: StorageChange }) => void): void;
    };
  }

  namespace runtime {
    function getURL(path: string): string;
    function sendMessage(message: any): Promise<any>;
    function sendMessage(message: any, callback: (response: any) => void): void;
    
    const onMessage: {
      addListener(callback: (message: any, sender: any, sendResponse: any) => void | boolean): void;
      removeListener(callback: (message: any, sender: any, sendResponse: any) => void | boolean): void;
    };
    
    const onInstalled: {
      addListener(callback: (details: any) => void): void;
      removeListener(callback: (details: any) => void): void;
    };
    
    const onConnect: {
      addListener(callback: (port: any) => void): void;
      removeListener(callback: (port: any) => void): void;
    };
    
    const lastError: {
      message: string;
    } | undefined;
  }

  namespace offscreen {
    function createDocument(options: {
      url: string;
      reasons: string[];
      justification: string;
    }): Promise<void>;
    
    function closeDocument(): Promise<void>;
    
    function hasDocument(): Promise<boolean>;
    
    const Reason: {
      AUDIO_PLAYBACK: string;
    };
  }
} 