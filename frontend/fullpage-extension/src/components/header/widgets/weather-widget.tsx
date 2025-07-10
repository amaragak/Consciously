import { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, CloudSnow, CloudLightning, Eye, Wind, Droplets, Thermometer, AlertTriangle, X } from 'lucide-react';
import WeatherService, { WeatherData } from '../../../services/WeatherService';
import { useLightDarkMode } from '../../../context/light-dark-context';

interface WeatherWidgetProps {
  onClose?: () => void;
}

export default function WeatherWidget({ onClose }: WeatherWidgetProps) {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const weatherService = WeatherService.getInstance();
  const { light, textColor, textSecondaryColor, subCardColor, cardColor } = useLightDarkMode();

  useEffect(() => {
    fetchWeatherData();
    // Update every 30 minutes
    const interval = setInterval(fetchWeatherData, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await weatherService.getWeatherData();
      setWeatherData(data);
    } catch (err) {
      setError('Unable to fetch weather data');
      console.error('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'sunny':
      case 'clear':
        return <Sun className="w-5 h-5 text-yellow-500" />;
      case 'partly cloudy':
      case 'clouds':
        return <Cloud className="w-5 h-5 text-gray-400" />;
      case 'cloudy':
        return <Cloud className="w-5 h-5 text-gray-500" />;
      case 'rainy':
      case 'rain':
        return <CloudRain className="w-5 h-5 text-blue-500" />;
      case 'snowy':
      case 'snow':
        return <CloudSnow className="w-5 h-5 text-blue-300" />;
      case 'stormy':
      case 'thunderstorm':
        return <CloudLightning className="w-5 h-5 text-purple-500" />;
      default:
        return <Sun className="w-5 h-5 text-yellow-500" />;
    }
  };

  if (loading) {
    return (
      <div className="weather-widget">
        <div className="widget-header">
          <div className="bg-white p-2 rounded-full shadow-inner">
            <div className="w-5 h-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-500"></div>
          </div>
          <span className="text-xs mt-2 text-center px-1 font-medium leading-snug">
            Weather
          </span>
        </div>
      </div>
    );
  }

  if (error || !weatherData) {
    return (
      <div className="weather-widget">
        <div className="widget-header">
          <div className="bg-white p-2 rounded-full shadow-inner">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <span className="text-xs mt-2 text-center px-1 font-medium leading-snug">
            Weather
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Header with close button */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-xl font-bold" style={{ color: textColor }}>Weather</h2>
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
        {getWeatherIcon(weatherData.current.condition)}
        <span className="font-bold text-lg" style={{ color: textColor }}>{weatherData.current.temperature}°C</span>
        <span className="text-sm" style={{ color: textSecondaryColor }}>{weatherData.current.condition}</span>
        <span className="text-sm" style={{ color: textSecondaryColor }}>{weatherData.location}</span>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-blue-500" />
          <span style={{ color: textColor }}>{weatherData.current.humidity}%</span>
        </div>
        <div className="flex items-center gap-2">
          <Wind className="w-4 h-4 text-gray-500" />
          <span style={{ color: textColor }}>{weatherData.current.windSpeed} km/h</span>
        </div>
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-gray-500" />
          <span style={{ color: textColor }}>{weatherData.current.visibility} km</span>
        </div>
        <div className="flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-orange-500" />
          <span style={{ color: textColor }}>Feels {weatherData.current.feelsLike}°C</span>
        </div>
      </div>
      {/* Alerts */}
      {weatherData.alerts.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold mb-2" style={{ color: textColor }}>Weather Alerts</h4>
          {weatherData.alerts.map((alert, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg mb-2 ${
                alert.severity === 'high' ? 'bg-red-100 border-l-4 border-red-500' :
                alert.severity === 'medium' ? 'bg-yellow-100 border-l-4 border-yellow-500' :
                'bg-blue-100 border-l-4 border-blue-500'
              }`}
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className={`w-4 h-4 mt-0.5 ${
                  alert.severity === 'high' ? 'text-red-500' :
                  alert.severity === 'medium' ? 'text-yellow-500' :
                  'text-blue-500'
                }`} />
                <div>
                  <div className="font-medium text-sm">{alert.type}</div>
                  <div className="text-sm text-gray-600">{alert.message}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* 7-Day Forecast */}
      <div>
        <h4 className="font-semibold mb-2" style={{ color: textColor }}>7-Day Forecast</h4>
        <div className="grid grid-cols-2 gap-2">
          {weatherData.forecast.slice(0,4).map((day, idx) => (
            <div key={idx} className="rounded-lg p-2 flex flex-col items-center text-center text-xs" style={{ backgroundColor: cardColor }}>
              <div className="font-semibold" style={{ color: textColor }}>{day.date}</div>
              <div>{getWeatherIcon(day.condition)}</div>
              <div className="mt-1" style={{ color: textSecondaryColor }}>High {day.high}°C</div>
              <div style={{ color: textSecondaryColor }}>Low {day.low}°C</div>
              <div className="mt-1" style={{ color: textSecondaryColor }}>{day.condition}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 