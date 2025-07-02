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
} 