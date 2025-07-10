import { useState, useEffect } from 'react';
import { Wifi, WifiOff, Signal, Globe, Zap, Activity, X } from 'lucide-react';
import { useLightDarkMode } from '../../../context/light-dark-context';

interface NetworkInfo {
  isOnline: boolean;
  connectionType: string;
  effectiveType: string;
  downlink: number;
  rtt: number;
  strength: number; // 0-100
  saveData: boolean;
  ipAddress?: string;
  downloadSpeed?: number;
  uploadSpeed?: number;
  type: string;
}

interface SpeedTestResult {
  download: number;
  upload: number;
  ping: number;
  timestamp: number;
}

interface NetworkWidgetProps {
  onClose?: () => void;
}

export default function NetworkWidget({ onClose }: NetworkWidgetProps) {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
    isOnline: navigator.onLine,
    connectionType: 'unknown',
    effectiveType: 'unknown',
    downlink: 0,
    rtt: 0,
    strength: 0,
    saveData: false,
    type: 'unknown'
  });
  const [speedTestResults, setSpeedTestResults] = useState<SpeedTestResult[]>([]);
  const [isRunningSpeedTest, setIsRunningSpeedTest] = useState(false);
  const [realTimeSpeed, setRealTimeSpeed] = useState({ download: 0, ping: 0 });
  const { light, textColor, textSecondaryColor, cardColor } = useLightDarkMode();

  useEffect(() => {
    updateNetworkInfo();
    
    const handleOnline = () => updateNetworkInfo();
    const handleOffline = () => updateNetworkInfo();
    const handleConnectionChange = () => updateNetworkInfo();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    const connection = (navigator as any).connection;
    if (connection) {
      connection.addEventListener('change', handleConnectionChange);
    }

    // Update every 10 seconds
    const interval = setInterval(updateNetworkInfo, 10000);

    // Get IP address
    fetchIPAddress();

    // Monitor real-time speed every 30 seconds
    const speedInterval = setInterval(monitorRealTimeSpeed, 30000);
    monitorRealTimeSpeed(); // Initial call

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connection) {
        connection.removeEventListener('change', handleConnectionChange);
      }
      clearInterval(interval);
      clearInterval(speedInterval);
    };
  }, []);

  const updateNetworkInfo = () => {
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    let strength = 0;
    let connectionType = 'unknown';
    let effectiveType = 'unknown';
    let downlink = 0;
    let rtt = 0;
    let saveData = false;
    let type = 'unknown';

    if (connection) {
      connectionType = connection.type || 'unknown';
      effectiveType = connection.effectiveType || 'unknown';
      downlink = connection.downlink || 0;
      rtt = connection.rtt || 0;
      saveData = connection.saveData || false;
      type = connection.type || 'unknown';
      
      // Calculate strength based on effective type and downlink
      if (effectiveType === '4g' && downlink > 10) strength = 100;
      else if (effectiveType === '4g' && downlink > 5) strength = 80;
      else if (effectiveType === '4g' && downlink > 2) strength = 60;
      else if (effectiveType === '3g' && downlink > 1) strength = 50;
      else if (effectiveType === '2g' || downlink > 0.5) strength = 30;
      else if (navigator.onLine) strength = 20;
      else strength = 0;
    } else {
      // Fallback: just check if online
      strength = navigator.onLine ? 70 : 0;
    }

    setNetworkInfo({
      isOnline: navigator.onLine,
      connectionType,
      effectiveType,
      downlink,
      rtt,
      strength,
      saveData,
      type,
      ipAddress: networkInfo.ipAddress // Keep existing IP
    });
  };

  const fetchIPAddress = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      setNetworkInfo(prev => ({ ...prev, ipAddress: data.ip }));
    } catch (error) {
      console.error('Failed to fetch IP address:', error);
    }
  };

  const monitorRealTimeSpeed = async () => {
    try {
      // Quick lightweight speed test for real-time monitoring
      const start = performance.now();
      
      // Fetch a small file to measure speed
      const response = await fetch(`https://httpbin.org/bytes/262144?${Math.random()}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      if (response.ok) {
        await response.arrayBuffer();
        const duration = (performance.now() - start) / 1000; // seconds
        const sizeInMB = 0.25; // 256KB file
        const speedMbps = (sizeInMB * 8) / duration; // Convert to Mbps
        
        // Simple ping test
        const pingStart = performance.now();
        await fetch('https://www.google.com/favicon.ico', { 
          mode: 'no-cors', 
          cache: 'no-cache',
          method: 'HEAD'
        });
        const ping = Math.round(performance.now() - pingStart);
        
        setRealTimeSpeed({
          download: Math.round(speedMbps * 10) / 10,
          ping: ping
        });
      } else {
        // Fallback to connection API data
        setRealTimeSpeed({
          download: networkInfo.downlink || 0,
          ping: networkInfo.rtt || 0
        });
      }
    } catch (error) {
      console.error('Real-time speed monitoring failed:', error);
      // Use connection API data as fallback
      setRealTimeSpeed({
        download: networkInfo.downlink || 0,
        ping: networkInfo.rtt || 0
      });
    }
  };

  const runSpeedTest = async () => {
    setIsRunningSpeedTest(true);
    
    try {
      // More accurate speed test using multiple approaches
      const testResults = [];
      
      // Test 1: Download speed using multiple small files
      for (let i = 0; i < 3; i++) {
        const start = performance.now();
        const response = await fetch(`https://httpbin.org/bytes/1048576?${Math.random()}`, {
          cache: 'no-cache',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });
        
        if (response.ok) {
          await response.arrayBuffer();
          const duration = (performance.now() - start) / 1000; // seconds
          const sizeInMB = 1; // 1MB file
          const speedMbps = (sizeInMB * 8) / duration; // Convert to Mbps
          testResults.push(speedMbps);
        }
      }
      
      // Calculate average download speed
      const avgDownloadSpeed = testResults.length > 0 
        ? testResults.reduce((a, b) => a + b, 0) / testResults.length
        : networkInfo.downlink || 10; // Fallback to connection API or default
      
      // Ping test using multiple endpoints
      const pingTests = [];
      const pingEndpoints = [
        'https://www.google.com/favicon.ico',
        'https://httpbin.org/status/200',
        'https://www.cloudflare.com/favicon.ico'
      ];
      
      for (const endpoint of pingEndpoints) {
        try {
          const pingStart = performance.now();
          const response = await fetch(endpoint, { 
            mode: 'no-cors', 
            cache: 'no-cache',
            method: 'HEAD'
          });
          const pingTime = performance.now() - pingStart;
          pingTests.push(pingTime);
        } catch (error) {
          // Skip failed ping tests
        }
      }
      
      const avgPing = pingTests.length > 0 
        ? Math.round(pingTests.reduce((a, b) => a + b, 0) / pingTests.length)
        : networkInfo.rtt || 50; // Fallback to connection API or default
      
      // Estimate upload speed (typically 80% of download for most connections)
      const uploadSpeed = avgDownloadSpeed * 0.8;
      
      const result: SpeedTestResult = {
        download: Math.round(avgDownloadSpeed * 10) / 10,
        upload: Math.round(uploadSpeed * 10) / 10,
        ping: avgPing,
        timestamp: Date.now()
      };
      
      setSpeedTestResults(prev => [result, ...prev.slice(0, 4)]); // Keep last 5 results
    } catch (error) {
      console.error('Speed test failed:', error);
      
      // Fallback: Use connection API data if available
      if (networkInfo.downlink > 0) {
        const result: SpeedTestResult = {
          download: Math.round(networkInfo.downlink * 10) / 10,
          upload: Math.round(networkInfo.downlink * 0.8 * 10) / 10,
          ping: networkInfo.rtt || 50,
          timestamp: Date.now()
        };
        setSpeedTestResults(prev => [result, ...prev.slice(0, 4)]);
      }
    } finally {
      setIsRunningSpeedTest(false);
    }
  };

  const getSignalIcon = () => {
    if (!networkInfo.isOnline) return <WifiOff className="w-5 h-5 text-red-500" />;
    
    if (networkInfo.strength >= 80) return <Wifi className="w-5 h-5 text-green-500" />;
    if (networkInfo.strength >= 60) return <Signal className="w-5 h-5 text-yellow-500" />;
    if (networkInfo.strength >= 40) return <Signal className="w-5 h-5 text-orange-500" />;
    return <Signal className="w-5 h-5 text-red-500" />;
  };

  const getConnectionQuality = () => {
    if (!networkInfo.isOnline) return 'Offline';
    if (networkInfo.strength >= 80) return 'Excellent';
    if (networkInfo.strength >= 60) return 'Good';
    if (networkInfo.strength >= 40) return 'Fair';
    return 'Poor';
  };

  const getConnectionTypeDisplay = () => {
    if (networkInfo.connectionType === 'wifi') return 'Wi-Fi';
    if (networkInfo.connectionType === 'cellular') return 'Cellular';
    if (networkInfo.connectionType === 'ethernet') return 'Ethernet';
    return networkInfo.effectiveType.toUpperCase() || 'Unknown';
  };

  // Always render the full card
  return (
    <div className="p-4">
      {/* Header with close button */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-xl font-bold" style={{ color: textColor }}>Network</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" style={{ color: textColor }} />
          </button>
        )}
      </div>
      {/* Status row with reduced spacing */}
      <div className="mb-3 flex items-center gap-2">
        {networkInfo.isOnline ? <Wifi className="w-6 h-6 text-green-500" /> : <WifiOff className="w-6 h-6 text-red-500" />}
        <span className="font-bold text-lg" style={{ color: textColor }}>{networkInfo.isOnline ? 'Online' : 'Offline'}</span>
        <span className="text-sm" style={{ color: textSecondaryColor }}>{networkInfo.ipAddress || 'Fetching IP...'}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm mb-2">
        <div style={{ color: textColor }}>Type: {networkInfo.connectionType}</div>
        <div style={{ color: textColor }}>Effective: {networkInfo.effectiveType}</div>
        <div style={{ color: textColor }}>Downlink: {networkInfo.downlink} Mbps</div>
        <div style={{ color: textColor }}>RTT: {networkInfo.rtt} ms</div>
        <div style={{ color: textColor }}>Save Data: {networkInfo.saveData ? 'Yes' : 'No'}</div>
        <div style={{ color: textColor }}>Strength: {networkInfo.strength}%</div>
      </div>
      <div className="mb-2" style={{ color: textColor }}>Real-time Speed: {realTimeSpeed.download} Mbps, Ping: {realTimeSpeed.ping} ms</div>
      {/* Add more details as needed */}
    </div>
  );
} 