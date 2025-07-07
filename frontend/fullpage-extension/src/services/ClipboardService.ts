interface ClipboardItem {
  id: string;
  text: string;
  timestamp: number;
  source?: string;
}

class ClipboardService {
  private static instance: ClipboardService;
  private clipboardItems: ClipboardItem[] = [];
  private maxItems = 10;
  private lastClipboardText = '';
  private listeners: Array<(items: ClipboardItem[]) => void> = [];

  private constructor() {
    this.loadFromStorage();
    this.startMonitoring();
  }

  public static getInstance(): ClipboardService {
    if (!ClipboardService.instance) {
      ClipboardService.instance = new ClipboardService();
    }
    return ClipboardService.instance;
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem('clipboardHistory');
      if (stored) {
        this.clipboardItems = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading clipboard history:', error);
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem('clipboardHistory', JSON.stringify(this.clipboardItems));
    } catch (error) {
      console.error('Error saving clipboard history:', error);
    }
  }

  private startMonitoring(): void {
    // Check clipboard every 2 seconds
    setInterval(() => {
      this.checkClipboard();
    }, 2000);

    // Also check when window gains focus
    window.addEventListener('focus', () => {
      this.checkClipboard();
    });

    // Listen for copy events on the page
    document.addEventListener('copy', () => {
      setTimeout(() => {
        this.checkClipboard();
      }, 100);
    });
  }

  private async checkClipboard(): Promise<void> {
    try {
      // Check if clipboard API is available
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        return;
      }

      const text = await navigator.clipboard.readText();
      
      // Only add if text is different from last recorded and not empty
      if (text && text !== this.lastClipboardText && text.trim().length > 0) {
        this.addClipboardItem(text);
        this.lastClipboardText = text;
      }
    } catch (error) {
      // Clipboard access might be denied, that's okay
      console.debug('Clipboard access denied or unavailable');
    }
  }

  private addClipboardItem(text: string): void {
    const newItem: ClipboardItem = {
      id: Date.now().toString(),
      text: text.trim(),
      timestamp: Date.now(),
      source: document.title || window.location.hostname
    };

    // Remove duplicates
    this.clipboardItems = this.clipboardItems.filter(item => item.text !== newItem.text);
    
    // Add to beginning
    this.clipboardItems.unshift(newItem);
    
    // Keep only last 10 items
    if (this.clipboardItems.length > this.maxItems) {
      this.clipboardItems = this.clipboardItems.slice(0, this.maxItems);
    }

    this.saveToStorage();
    this.notifyListeners();
  }

  public getClipboardItems(): ClipboardItem[] {
    return [...this.clipboardItems];
  }

  public copyToClipboard(text: string): Promise<void> {
    return navigator.clipboard.writeText(text).then(() => {
      this.lastClipboardText = text;
    });
  }

  public clearHistory(): void {
    this.clipboardItems = [];
    this.saveToStorage();
    this.notifyListeners();
  }

  public removeItem(id: string): void {
    this.clipboardItems = this.clipboardItems.filter(item => item.id !== id);
    this.saveToStorage();
    this.notifyListeners();
  }

  public subscribe(listener: (items: ClipboardItem[]) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener([...this.clipboardItems]);
      } catch (error) {
        console.error('Error notifying clipboard listener:', error);
      }
    });
  }

  public getFormattedTime(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diff / 86400000);
      return `${days}d ago`;
    }
  }
}

export default ClipboardService;
export type { ClipboardItem }; 